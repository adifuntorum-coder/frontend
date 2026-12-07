"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, ShoppingBag, UserRound } from "lucide-react";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { apiClient } from "@/lib/api";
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
          <Link href="/login" className="text-neutral-400 transition hover:text-white">Login</Link>
          <Link href="/register" aria-current="page" className="font-semibold text-yellow-400">Register</Link>
        </nav>
        <Link href="/login" className="order-2 rounded-full border border-white/15 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-yellow-400/50 hover:text-yellow-300 sm:order-3">Sign in</Link>
      </div>
    </header>
  );
}

const inputStyle = "h-12 rounded-xl border-neutral-800 bg-neutral-900 px-4 text-white placeholder:text-neutral-500 focus-visible:border-yellow-400 focus-visible:ring-yellow-400/30";

export default function RegisterPage() {
  const router = useRouter();
  const { isChecking } = useAuthGuard({ requireAuth: false });
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isChecking) return null;

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await apiClient("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });

      router.push(CONFIG.ROUTES.LOGIN);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "We couldn’t create your account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <GuestNav />
      <main className="relative isolate px-5 py-12 sm:px-8 sm:py-16">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_0%,rgba(250,204,21,0.1),transparent_38%)]" />
        <div className="mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="pt-3 lg:sticky lg:top-10">
            <span className="grid size-14 place-items-center rounded-2xl border border-yellow-400/25 bg-yellow-400/10 text-yellow-300"><UserRound aria-hidden="true" className="size-6" /></span>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-yellow-400">Make room for good finds</p>
            <h1 className="mt-3 max-w-lg text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">A better way to shop the everyday.</h1>
            <p className="mt-5 max-w-md text-sm leading-7 text-neutral-400">Create your BILIKA sign-in first. After you log in, we’ll ask for your customer contact and delivery details.</p>
            <ul className="mt-8 space-y-3 text-sm text-neutral-300">
              <li className="flex items-center gap-3"><Check aria-hidden="true" className="size-4 text-yellow-400" /> Track your shopping activity</li>
              <li className="flex items-center gap-3"><Check aria-hidden="true" className="size-4 text-yellow-400" /> Keep delivery details close</li>
              <li className="flex items-center gap-3"><Check aria-hidden="true" className="size-4 text-yellow-400" /> Discover fresh curated picks</li>
            </ul>
          </div>

          <Card className="overflow-hidden rounded-3xl border border-white/10 bg-neutral-950 text-white shadow-2xl shadow-black/50">
            <CardHeader className="space-y-2 p-6 sm:p-8">
              <CardTitle id="register-title" className="text-3xl font-semibold tracking-tight">Create your account</CardTitle>
              <CardDescription className="text-sm leading-6 text-neutral-400">Choose a username and password. Your customer profile comes after sign-in.</CardDescription>
            </CardHeader>
            <form onSubmit={handleRegister} aria-labelledby="register-title">
              <CardContent className="space-y-5 px-6 sm:px-8">
                {error && <div role="alert" aria-live="assertive" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-200">{error}</div>}
                <div className="space-y-2">
                  <Label htmlFor="username" className="text-sm font-medium text-neutral-200">Username</Label>
                  <Input id="username" name="username" type="text" autoComplete="username" spellCheck={false} maxLength={100} placeholder="Choose a username" className={inputStyle} value={username} onChange={(event) => setUsername(event.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-medium text-neutral-200">Password</Label>
                  <Input id="password" name="password" type="password" autoComplete="new-password" maxLength={255} placeholder="Choose a password" className={inputStyle} value={password} onChange={(event) => setPassword(event.target.value)} required />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-5 px-6 pb-7 pt-6 sm:px-8 sm:pb-8">
                <Button type="submit" disabled={loading} className="h-12 w-full rounded-xl bg-yellow-400 text-sm font-semibold text-black hover:bg-yellow-500 disabled:bg-yellow-400/60">
                  {loading ? "Creating your account…" : <>Create account <ArrowRight aria-hidden="true" className="ml-2 size-4" /></>}
                </Button>
                <p className="text-center text-sm text-neutral-400">
                  Already have an account?{" "}
                  <Link href={CONFIG.ROUTES.LOGIN} className="font-semibold text-yellow-300 underline-offset-4 hover:underline">Sign in</Link>
                </p>
              </CardFooter>
            </form>
          </Card>
        </div>
      </main>
    </div>
  );
}
