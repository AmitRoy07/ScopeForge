import Link from "next/link";
import { ArrowRight } from "lucide-react";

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
import { loginAction } from "@/server/actions/auth.actions";

type LoginPageProps = {
  searchParams: Promise<{
    error?: string;
    verified?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;

  return (
    <Card className="w-full max-w-md border-0 shadow-xl shadow-black/8">
      <CardHeader className="space-y-3">
        <Link className="text-sm font-medium text-muted-foreground hover:text-foreground" href="/">
          ScopeForge
        </Link>
        <CardTitle className="text-2xl">Welcome back</CardTitle>
        <CardDescription>Continue to your agency estimate dashboard.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {params.verified ? (
          <Alert>
            <AlertDescription>Your email is verified. You can log in now.</AlertDescription>
          </Alert>
        ) : null}
        {params.error ? (
          <Alert variant="destructive">
            <AlertDescription>{params.error}</AlertDescription>
          </Alert>
        ) : null}
        <form action={loginAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              defaultValue="demo@scopeforge.test"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              defaultValue="DemoPass123!"
              required
            />
          </div>
          <Button className="w-full" type="submit">
            Log in
            <ArrowRight className="size-4" />
          </Button>
        </form>
        <div className="rounded-lg border bg-muted/50 p-3 text-sm">
          <p className="font-medium">Demo login</p>
          <p className="mt-1 text-muted-foreground">
            Email: <span className="font-medium text-foreground">demo@scopeforge.test</span>
          </p>
          <p className="text-muted-foreground">
            Password: <span className="font-medium text-foreground">DemoPass123!</span>
          </p>
        </div>
        <p className="text-center text-sm text-muted-foreground">
          New here?{" "}
          <Link className="font-medium text-foreground underline-offset-4 hover:underline" href="/signup">
            Create an account
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
