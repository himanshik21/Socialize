"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { toast } from "sonner";
import AuthShell from "@/components/auth/AuthShell";
import GoogleButton from "@/components/auth/GoogleButton";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import IconButton from "@/components/ui/IconButton";
import { authApi } from "@/services/auth";
import { useAuth } from "@/hooks/useAuth";

export default function LoginPage() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setErrors((er) => ({ ...er, [k]: "" })); };

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email";
    if (!form.password) next.password = "Enter your password";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      const { token } = await authApi.login({ email: form.email.trim(), password: form.password });
      signIn(token);
      toast.success("Welcome back");
      router.replace("/");
    } catch (err) {
      setErrors(err.fields || {});
      toast.error(err.message);
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to see what your people are up to."
      footer={<>Not a member? <Link href="/register" className="font-extrabold text-brand underline">Register now</Link></>}
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Input label="Email" type="email" autoComplete="email" icon={Mail} placeholder="you@example.com"
          value={form.email} onChange={set("email")} error={errors.email} autoFocus />
        <Input label="Password" type={show ? "text" : "password"} autoComplete="current-password" icon={Lock} placeholder="••••••••"
          value={form.password} onChange={set("password")} error={errors.password}
          right={<IconButton type="button" size="sm" label={show ? "Hide password" : "Show password"} onClick={() => setShow((s) => !s)}>
            {show ? <EyeOff size={17} /> : <Eye size={17} />}</IconButton>} />
        <Button type="submit" variant="dark" size="lg" block loading={loading} disabled={!/^\S+@\S+\.\S+$/.test(form.email) || !form.password} className="!rounded-2xl uppercase tracking-[.15em] disabled:!bg-line disabled:!text-muted disabled:!opacity-100">Confirm</Button>
      </form>

      <div className="my-6 flex items-center gap-4 text-sm text-muted">
        <span className="h-px flex-1 bg-line" />Or continue with<span className="h-px flex-1 bg-line" />
      </div>
      <div className="flex justify-center"><GoogleButton iconOnly /></div>
    </AuthShell>
  );
}
