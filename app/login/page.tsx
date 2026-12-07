"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, LockKeyhole, ShoppingBag, Sparkles } from "lucide-react";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { apiClient } from "@/lib/api";
import { setTokens } from "@/lib/auth";
import { CONFIG } from "@/lib/config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface LoginResponse {
  accessToken: string;
  refreshToken?: string;
}

function GuestNav() {
  return (
    <header className="border-b border-white/10 bg-black/90">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Link href="/" className="inline-flex items-center gap-3" aria-label="BILIKA home">
          <span className="grid size-10 place-items-center rounded-2xl bg-yellow-400 text-black"><ShoppingBag aria-hidden="true" className="size-5" /></span>
          <span className="text-xl font-bold tracking-[0.18em] text-yellow-400">BILIKA</span>
        </Link>
        <nav aria-label="Primary navigation" className="order-3 flex w-full flex-wrap items-center gap-5 text-sm sm:order-2 sm:w-auto">
          <Link href="/" className="text-neutral-400 transition hover:text-white">Home</Link>
          <Link href="/login" aria-current="page" className="font-semibold text-yellow-400">Login</Link>
          <Link href="/register" className="text-neutral-400 transition hover:text-white">Register</Link>
        </nav>
        <Link href="/register" className="order-2 rounded-full bg-yellow-400 px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-yellow-500 sm:order-3">Create account</Link>
      </div>
    </header>
  );
}

const inputStyle = "h-12 rounded-xl border-neutral-800 bg-neutral-900 px-4 text-white placeholder:text-neutral-500 focus-visible:border-yellow-400 focus-visible:ring-yellow-400/30";

export default function LoginPage() {
  const router = useRouter();
  const { isChecking } = useAuthGuard({ requireAuth: false });
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isChecking) return null;

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await apiClient<LoginResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ username: username.trim(), password }),
      });

      setTokens(data.accessToken, data.refreshToken);
      router.push(CONFIG.ROUTES.DASHBOARD);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "We couldn’t sign you in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <GuestNav />
      <main className="relative isolate grid min-h-[calc(100dvh-73px)] place-items-center overflow-hidden px-5 py-14 sm:px-8">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_20%,rgba(250,204,21,0.1),transparent_42%)]" />
        <div className="w-full max-w-md">
          <div className="mb-7 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-yellow-400/25 bg-yellow-400/10 text-yellow-300"><LockKeyhole aria-hidden="true" className="size-6" /></span>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-yellow-400">Welcome back</p>
          </div>

          <Card className="overflow-hidden rounded-3xl border border-white/10 bg-neutral-950 text-white shadow-2xl shadow-black/50">
            <CardHeader className="space-y-2 p-6 sm:p-8">
              <CardTitle id="login-title" className="text-3xl font-semibold tracking-tight">Sign in to BILIKA</CardTitle>
              <CardDescription className="text-sm leading-6 text-neutral-400">Pick up where you left off and keep your orders close.</CardDescription>
            </CardHeader>
            <form onSubmit={handleLogin} aria-labelledby="login-title">
              <CardContent className="space-y-5 px-6 sm:px-8">
                {error && <div role="alert" aria-live="assertive" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-200">{error}</div>}
                <div className="space-y-2">
                  <Label htmlFor="username" className="text-sm font-medium text-neutral-200">Username</Label>
                  <Input
                    id="username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    spellCheck={false}
                    placeholder="Enter your username"
                    maxLength={100}
                    className={inputStyle}
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <Label htmlFor="password" className="text-sm font-medium text-neutral-200">Password</Label>
                    <span className="text-xs text-neutral-500">Your account, your orders</span>
                  </div>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className={inputStyle}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                  />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-5 px-6 pb-7 pt-6 sm:px-8 sm:pb-8">
                <Button type="submit" disabled={loading} className="h-12 w-full rounded-xl bg-yellow-400 text-sm font-semibold text-black hover:bg-yellow-500 disabled:bg-yellow-400/60">
                  {loading ? "Signing you in…" : <>Continue to your account <ArrowRight aria-hidden="true" className="ml-2 size-4" /></>}
                </Button>
                <p className="text-center text-sm text-neutral-400">
                  New to BILIKA?{" "}
                  <Link href={CONFIG.ROUTES.REGISTER} className="font-semibold text-yellow-300 underline-offset-4 hover:underline">Create an account</Link>
                </p>
              </CardFooter>
            </form>
          </Card>

          <p role="status" className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-neutral-500">
            <Sparkles aria-hidden="true" className="size-3.5 text-yellow-400" />
            Your next good find is just around the corner.
          </p>
        </div>
      </main>
    </div>
  );
}
