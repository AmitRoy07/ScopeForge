import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const demoUser = {
  email: "demo@scopeforge.test",
  name: "Demo User",
  password: "DemoPass123!",
};

function workspaceSlugFromEmail(email: string) {
  const [localPart] = email.split("@");
  const slugBase = localPart
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  return `${slugBase || "workspace"}-demo`;
}

async function main() {
  const passwordHash = await bcrypt.hash(demoUser.password, 12);

  const user = await prisma.user.upsert({
    where: { email: demoUser.email },
    update: {
      name: demoUser.name,
      passwordHash,
      emailVerified: new Date(),
    },
    create: {
      email: demoUser.email,
      name: demoUser.name,
      passwordHash,
      emailVerified: new Date(),
    },
  });

  const existingMembership = await prisma.workspaceMember.findFirst({
    where: { userId: user.id },
  });

  if (!existingMembership) {
    await prisma.workspace.create({
      data: {
        name: "Demo Agency",
        slug: workspaceSlugFromEmail(demoUser.email),
        brandColor: "#171717",
        hourlyRate: 75,
        members: {
          create: {
            userId: user.id,
            role: "OWNER",
          },
        },
      },
    });
  }

  console.log("Demo user ready:");
  console.log(`Email: ${demoUser.email}`);
  console.log(`Password: ${demoUser.password}`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
