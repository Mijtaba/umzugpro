"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { LockKeyhole, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "@/lib/validations";
import type { z } from "zod";

export function LoginForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema)
  });

  async function submit(data: z.infer<typeof loginSchema>) {
    setLoading(true);
    setError("");
    const accessResponse = await fetch("/api/auth/login-status", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    const access = await accessResponse.json();
    if (access.status === "RATE_LIMITED") { setError(access.message); setLoading(false); return; }
    if (access.status === "PENDING_APPROVAL") { setError("Ihre Registrierung wurde empfangen. Ihr Unternehmen muss noch durch UmzugPro freigeschaltet werden."); setLoading(false); return; }
    if (access.status === "SUSPENDED") { setError("Ihr Unternehmen ist derzeit gesperrt. Bitte kontaktieren Sie den UmzugPro Support."); setLoading(false); return; }
    if (access.status === "REJECTED") { setError(access.reason ? `Ihre Registrierung wurde abgelehnt: ${access.reason}` : "Ihre Registrierung wurde abgelehnt. Bitte kontaktieren Sie den UmzugPro Support."); setLoading(false); return; }
    if (access.status === "INACTIVE") { setError("Ihr Benutzerkonto ist deaktiviert. Bitte wenden Sie sich an Ihre Unternehmensverwaltung."); setLoading(false); return; }
    const result = await signIn("credentials", {
      email: data.email,
      password: data.password,
      redirect: false
    });
    if (result?.error) {
      setError("E-Mail oder Passwort ist nicht korrekt.");
      setLoading(false);
      return;
    }
    router.push(access.status === "PLATFORM_ADMIN" ? "/platform-admin" : "/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-5">
      <div><label className="label">E-Mail-Adresse</label><input className="input" type="email" {...register("email")} />{errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}</div>
      <div><label className="label">Passwort</label><input className="input" type="password" {...register("password")} />{errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}</div>
      {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button className="btn-primary w-full" disabled={loading}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LockKeyhole className="h-4 w-4" />} Anmelden
      </button>
    </form>
  );
}
