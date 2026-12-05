"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AtSign, Check, Eye, EyeOff, Lock, Mail, User, X } from "lucide-react";
import { toast } from "sonner";
import AuthShell from "@/components/auth/AuthShell";
import GoogleButton from "@/components/auth/GoogleButton";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import IconButton from "@/components/ui/IconButton";
import Spinner from "@/components/ui/Spinner";
import { authApi } from "@/services/auth";
import { useAuth } from "@/hooks/useAuth";
import { useDebounce } from "@/hooks/useDebounce";
import { useConfig } from "@/services/config";

export default function RegisterPage() {
  const router = useRouter();
  const { signIn } = useAuth();
  const { limits } = useConfig();
  // Length rules come from the backend; the character set is fixed by the API.
  const validUsername = (v) => /^[a-z0-9_.]+$/.test(v) && (!limits || (v.length >= limits.username.min && v.length <= limits.username.max));
  const [form, setForm] = useState({ fullName: "", username: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [available, setAvailable] = useState(null); // null | "checking" | true | false

  const set = (k) => (e) => {
    const value = k === "username" ? e.target.value.toLowerCase().replace(/\s/g, "") : e.target.value;
    setForm((f) => ({ ...f, [k]: value }));
    setErrors((er) => ({ ...er, [k]: "" }));
  };

  // Live username availability
  const debounced = useDebounce(form.username, 400);
  useEffect(() => {
    if (!validUsername(debounced)) return setAvailable(null);
    let cancelled = false;
    setAvailable("checking");
    authApi.checkUsername(debounced)
      .then((r) => !cancelled && setAvailable(r.available))
      .catch(() => !cancelled && setAvailable(null));
    return () => { cancelled = true; };
  }, [debounced, limits]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (limits && form.fullName.trim().length < limits.fullName.min) next.fullName = "Tell us your name";
    if (!validUsername(form.username)) next.username = limits ? `${limits.username.min}–${limits.username.max} chars: letters, numbers, _ or .` : "Letters, numbers, _ or . only";
    else if (available === false) next.username = "That username is taken";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email";
    if (limits && form.password.length < limits.password.min) next.password = `At least ${limits.password.min} characters`;
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      const { token } = await authApi.register({ ...form, fullName: form.fullName.trim(), email: form.email.trim() });
      signIn(token);
      toast.success("Welcome to Socialize");
      router.replace("/");
    } catch (err) {
      setErrors(err.fields || {});
      toast.error(err.message);
      setLoading(false);
    }
  };

  const status = available === "checking" ? <Spinner size={16} className="text-muted" />
    : available === true ? <Check size={18} className="text-green-500" />
    : available === false ? <X size={18} className="text-danger" /> : null;

  return (
    <AuthShell
      title="Create account"
      subtitle="Join Socialize in under a minute."
      footer={<>Already a member? <Link href="/login" className="font-extrabold text-brand underline">Log in</Link></>}
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Input label="Full name" icon={User} autoComplete="name" placeholder="Himanshi Khandelwal"
          value={form.fullName} onChange={set("fullName")} error={errors.fullName} autoFocus />
        <Input label="Username" icon={AtSign} autoComplete="username" placeholder="himanshi" right={status}
          value={form.username} onChange={set("username")} error={errors.username}
          hint={available === true ? "Nice, it's yours!" : undefined} />
        <Input label="Email" type="email" icon={Mail} autoComplete="email" placeholder="you@example.com"
          value={form.email} onChange={set("email")} error={errors.email} />
        <Input label="Password" type={show ? "text" : "password"} icon={Lock} autoComplete="new-password" placeholder="Min. 6 characters"
          value={form.password} onChange={set("password")} error={errors.password}
          right={<IconButton type="button" size="sm" label={show ? "Hide password" : "Show password"} onClick={() => setShow((s) => !s)}>
            {show ? <EyeOff size={17} /> : <Eye size={17} />}</IconButton>} />
        <Button type="submit" variant="dark" size="lg" block loading={loading} disabled={!form.fullName.trim() || !form.username || !form.email || !form.password} className="!rounded-2xl uppercase tracking-[.15em] disabled:!bg-line disabled:!text-muted disabled:!opacity-100">Create account</Button>
      </form>

      <div className="my-6 flex items-center gap-4 text-sm text-muted">
        <span className="h-px flex-1 bg-line" />Or continue with<span className="h-px flex-1 bg-line" />
      </div>
      <div className="flex justify-center"><GoogleButton iconOnly label="Sign up with Google" /></div>
    </AuthShell>
  );
}
