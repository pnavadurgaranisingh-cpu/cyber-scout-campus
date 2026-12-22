import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Info, Loader2, LogIn, UserPlus } from "lucide-react";
import { useState, type FormEvent } from "react";

import { PageHeader } from "@/components/site/PageHeader";
import { FieldError } from "@/components/tools/form-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { login, logout, registerAccount, useCurrentUser } from "@/lib/store";

const TITLE = "Login | CampusCyber";
const DESCRIPTION = "Log in or sign up with your name, email and password.";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
type Errors = { name?: string; email?: string; password?: string; form?: string };

function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const signup = mode === "signup";

  const change = (key: keyof typeof values, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors({});
  };

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next: Errors = {};
    if (signup && values.name.trim().length < 2) next.name = "Enter your name (at least 2 characters).";
    if (!EMAIL.test(values.email.trim())) next.email = "Enter a valid email address, such as name@college.edu.";
    if (signup && values.password.length < 8) next.password = "Use at least 8 characters for your password.";
    if (!signup && values.password.length === 0) next.password = "Enter your password.";
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }
    setBusy(true);
    const result = signup ? await registerAccount(values) : await login(values);
    setBusy(false);
    if (!result.ok) {
      setErrors({ form: result.error });
      return;
    }
    void navigate({ to: "/dashboard" });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {signup ? (
        <div>
          <Label htmlFor={`${mode}-name`}>Student name</Label>
          <Input
            id={`${mode}-name`}
            className="mt-1.5"
            autoComplete="name"
            disabled={busy}
            value={values.name}
            onChange={(e) => change("name", e.target.value)}
          />
          <FieldError message={errors.name} />
        </div>
      ) : null}
      <div>
        <Label htmlFor={`${mode}-email`}>Email address</Label>
        <Input
          id={`${mode}-email`}
          type="email"
          className="mt-1.5"
          autoComplete="email"
          disabled={busy}
          value={values.email}
          onChange={(e) => change("email", e.target.value)}
        />
        <FieldError message={errors.email} />
      </div>
      <div>
        <Label htmlFor={`${mode}-password`}>Password</Label>
        <Input
          id={`${mode}-password`}
          type="password"
          className="mt-1.5"
          autoComplete={signup ? "new-password" : "current-password"}
          disabled={busy}
          value={values.password}
          onChange={(e) => change("password", e.target.value)}
        />
        <FieldError message={errors.password} />
      </div>
      <FieldError message={errors.form} />
      <Button type="submit" className="w-full" disabled={busy}>
        {busy ? <Loader2 className="animate-spin" /> : signup ? <UserPlus /> : <LogIn />}
        {signup ? "Sign Up" : "Login"}
      </Button>
    </form>
  );
}

function Page() {
  const user = useCurrentUser();
  return (
    <>
      <PageHeader eyebrow="Demo account" title={user ? "You are logged in" : "Login"} description={DESCRIPTION} />
      <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
        {user ? (
          <div className="rounded-2xl border border-border bg-card p-6 text-center shadow-card">
            <p className="text-lg font-semibold">{user.name}</p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Button asChild>
                <Link to="/dashboard">Go to dashboard</Link>
              </Button>
              <Button variant="secondary" onClick={() => logout()}>
                Log out
              </Button>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <Tabs defaultValue="login">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="signup">Sign Up</TabsTrigger>
              </TabsList>
              <TabsContent value="login" className="mt-5">
                <AuthForm mode="login" />
              </TabsContent>
              <TabsContent value="signup" className="mt-5">
                <AuthForm mode="signup" />
              </TabsContent>
            </Tabs>
          </div>
        )}
        <p className="mt-5 flex items-start gap-2 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm leading-relaxed">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
          <span>
            This is a demo account stored only in this browser. Do not reuse a password from a real account.
          </span>
        </p>
      </div>
    </>
  );
}
