import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { verifyEmailAction } from "@/server/actions/auth.actions";

type VerifyEmailPageProps = {
  searchParams: Promise<{
    email?: string;
    token?: string;
    error?: string;
  }>;
};

export default async function VerifyEmailPage({ searchParams }: VerifyEmailPageProps) {
  const params = await searchParams;

  return (
    <Card className="w-full max-w-md border-0 shadow-xl shadow-black/8">
      <CardHeader>
        <CardTitle className="text-2xl">Verify your email</CardTitle>
        <CardDescription>
          Check your inbox for a verification link. In local development, the token is
          prefilled when email sending is not configured.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {params.error ? (
          <Alert variant="destructive">
            <AlertDescription>{params.error}</AlertDescription>
          </Alert>
        ) : null}
        <form action={verifyEmailAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" defaultValue={params.email} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="token">Verification token</Label>
            <Input id="token" name="token" defaultValue={params.token} required />
          </div>
          <Button className="w-full" type="submit">
            Verify email
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
