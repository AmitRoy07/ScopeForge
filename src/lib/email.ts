import { Resend } from "resend";

export async function sendVerificationEmail(email: string, token: string) {
  if (!process.env.RESEND_API_KEY || !process.env.NEXT_PUBLIC_APP_URL) {
    return;
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const verifyUrl = new URL("/verify-email", process.env.NEXT_PUBLIC_APP_URL);
  verifyUrl.searchParams.set("email", email);
  verifyUrl.searchParams.set("token", token);

  await resend.emails.send({
    from: "ScopeForge <onboarding@resend.dev>",
    to: email,
    subject: "Verify your ScopeForge account",
    html: `<p>Welcome to ScopeForge.</p><p><a href="${verifyUrl.toString()}">Verify your email</a> to finish setting up your account.</p>`,
  });
}
