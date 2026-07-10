"use server";

import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { createHash, randomBytes } from "node:crypto";

import { signIn, signOut } from "@/auth";
import { db } from "@/lib/db";
import { sendVerificationEmail } from "@/lib/email";
import {
  loginSchema,
  signUpSchema,
  verifyEmailSchema,
} from "@/lib/validators/auth.schema";
import { workspaceNameFromUser, workspaceSlugFromEmail } from "@/lib/workspace";

function formDataToObject(formData: FormData, fields: readonly string[]) {
  return Object.fromEntries(fields.map((field) => [field, formData.get(field)]));
}

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function redirectWithError(path: string, error: string): never {
  const url = new URL(path, "https://scopeforge.local");
  url.searchParams.set("error", error);
  redirect(`${url.pathname}${url.search}`);
}

function isDatabaseUnavailableError(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientInitializationError ||
    (error instanceof Error && error.message.includes("Can't reach database server"))
  );
}

function isMissingDatabaseTableError(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2021";
}

function redirectForDatabaseError(path: string, error: unknown): never {
  if (isDatabaseUnavailableError(error)) {
    redirectWithError(
      path,
      "Database is not reachable. Start MySQL and run the Prisma migration.",
    );
  }

  if (isMissingDatabaseTableError(error)) {
    redirectWithError(
      path,
      "Database tables are missing. Run npm.cmd run prisma:migrate, then npm.cmd run db:seed.",
    );
  }

  throw error;
}

export async function signUpAction(formData: FormData) {
  const parsed = signUpSchema.safeParse(
    formDataToObject(formData, ["name", "email", "password"]),
  );

  if (!parsed.success) {
    redirectWithError("/signup", parsed.error.issues[0]?.message ?? "Invalid signup.");
  }

  let existingUser: Awaited<ReturnType<typeof db.user.findUnique>>;

  try {
    existingUser = await db.user.findUnique({
      where: { email: parsed.data.email },
    });
  } catch (error) {
    redirectForDatabaseError("/signup", error);
  }

  if (existingUser) {
    redirectWithError("/signup", "An account already exists for that email.");
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const rawToken = randomBytes(32).toString("base64url");
  const tokenHash = hashToken(rawToken);
  const expires = new Date(Date.now() + 1000 * 60 * 60 * 24);

  try {
    await db.$transaction([
      db.user.create({
        data: {
          email: parsed.data.email,
          name: parsed.data.name,
          passwordHash,
          workspaces: {
            create: {
              role: "OWNER",
              workspace: {
                create: {
                  name: workspaceNameFromUser(parsed.data.name),
                  slug: workspaceSlugFromEmail(parsed.data.email),
                },
              },
            },
          },
        },
      }),
      db.emailVerificationToken.create({
        data: {
          email: parsed.data.email,
          tokenHash,
          expires,
        },
      }),
    ]);
  } catch (error) {
    redirectForDatabaseError("/signup", error);
  }

  await sendVerificationEmail(parsed.data.email, rawToken);

  const verifyUrl = new URL("/verify-email", "https://scopeforge.local");
  verifyUrl.searchParams.set("email", parsed.data.email);

  if (!process.env.RESEND_API_KEY) {
    verifyUrl.searchParams.set("token", rawToken);
  }

  redirect(`${verifyUrl.pathname}${verifyUrl.search}`);
}

export async function loginAction(formData: FormData) {
  const parsed = loginSchema.safeParse(formDataToObject(formData, ["email", "password"]));

  if (!parsed.success) {
    redirectWithError("/login", parsed.error.issues[0]?.message ?? "Invalid login.");
  }

  try {
    const user = await db.user.findUnique({
      where: { email: parsed.data.email },
    });

    if (!user) {
      redirectWithError("/login", "No account exists for that email.");
    }

    if (!user.passwordHash) {
      redirectWithError("/login", "This account does not have a password login.");
    }

    if (!user.emailVerified) {
      redirectWithError("/login", "This email is not verified yet.");
    }

    const passwordMatches = await bcrypt.compare(parsed.data.password, user.passwordHash);

    if (!passwordMatches) {
      redirectWithError("/login", "Password does not match this account.");
    }
  } catch (error) {
    redirectForDatabaseError("/login", error);
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      redirectWithError("/login", "Check your email, password, and verification status.");
    }

    throw error;
  }
}

export async function verifyEmailAction(formData: FormData) {
  const parsed = verifyEmailSchema.safeParse(
    formDataToObject(formData, ["email", "token"]),
  );

  if (!parsed.success) {
    redirectWithError("/verify-email", "The verification link is invalid.");
  }

  const tokenHash = hashToken(parsed.data.token);
  let verificationToken: Awaited<ReturnType<typeof db.emailVerificationToken.findFirst>>;

  try {
    verificationToken = await db.emailVerificationToken.findFirst({
      where: {
        email: parsed.data.email,
        tokenHash,
        expires: {
          gt: new Date(),
        },
      },
    });
  } catch (error) {
    redirectForDatabaseError("/verify-email", error);
  }

  if (!verificationToken) {
    redirectWithError("/verify-email", "The verification link expired or was already used.");
  }

  try {
    await db.$transaction([
      db.user.update({
        where: { email: parsed.data.email },
        data: { emailVerified: new Date() },
      }),
      db.emailVerificationToken.delete({
        where: { id: verificationToken.id },
      }),
    ]);
  } catch (error) {
    redirectForDatabaseError("/verify-email", error);
  }

  redirect("/login?verified=1");
}

export async function logoutAction() {
  await signOut({ redirectTo: "/login" });
}
