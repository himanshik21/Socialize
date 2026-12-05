"use client";
import { useEffect, useState } from "react";
import { Eye, EyeOff, Moon } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Input, { Textarea } from "@/components/ui/Input";
import ThemeToggle from "@/components/ui/ThemeToggle";
import IconButton from "@/components/ui/IconButton";
import { useAuth } from "@/hooks/useAuth";
import { useConfig } from "@/services/config";
import { useUpdateMe } from "@/services/users";

const Section = ({ title, text, children }) => (
  <section className="card p-5 sm:p-6">
    <h2 className="text-lg font-extrabold tracking-tight">{title}</h2>
    {text && <p className="mb-4 text-sm text-muted">{text}</p>}
    <div className={text ? "" : "mt-4"}>{children}</div>
  </section>
);

function ProfileForm({ user }) {
  const { limits } = useConfig();
  const toDate = (d) => (d ? new Date(d).toISOString().slice(0, 10) : "");
  const initial = { fullName: user.fullName || "", username: user.username || "", bio: user.bio || "", location: user.location || "", dob: toDate(user.dob) };
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const update = useUpdateMe("update");
  const dirty = JSON.stringify(form) !== JSON.stringify(initial);

  useEffect(() => setForm({ fullName: user.fullName || "", username: user.username || "", bio: user.bio || "", location: user.location || "", dob: toDate(user.dob) }), [user]);

  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setErrors((er) => ({ ...er, [k]: "" })); };

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (limits && form.fullName.trim().length < limits.fullName.min) next.fullName = "Name is too short";
    if (limits && !(form.username.length >= limits.username.min && form.username.length <= limits.username.max && /^[a-z0-9_.]+$/.test(form.username))) next.username = `${limits.username.min}–${limits.username.max} chars: lowercase letters, numbers, _ or .`;
    setErrors(next);
    if (Object.keys(next).length) return;
    update.mutate({ ...form, fullName: form.fullName.trim(), bio: form.bio.trim(), location: form.location.trim() }, {
      onError: (err) => setErrors(err.fields || {}),
    });
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Full name" value={form.fullName} onChange={set("fullName")} error={errors.fullName} />
        <Input label="Username" value={form.username} onChange={(e) => set("username")({ target: { value: e.target.value.toLowerCase().replace(/\s/g, "") } })} error={errors.username} />
      </div>
      <div>
        <Textarea label="Bio" rows={3} maxLength={limits?.bio} value={form.bio} onChange={set("bio")} error={errors.bio} placeholder="Tell people about yourself" />
        <p className="mt-1 text-right text-xs text-muted">{limits && `${form.bio.length}/${limits.bio}`}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Location" value={form.location} onChange={set("location")} error={errors.location} placeholder="Jaipur, India" />
        <Input label="Birthday" type="date" max={new Date().toISOString().slice(0, 10)} value={form.dob} onChange={set("dob")} error={errors.dob} />
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" disabled={!dirty} onClick={() => { setForm(initial); setErrors({}); }}>Reset</Button>
        <Button type="submit" disabled={!dirty} loading={update.isPending}>Save changes</Button>
      </div>
    </form>
  );
}

function PasswordForm() {
  const { limits } = useConfig();
  const [form, setForm] = useState({ currentPassword: "", newPassword: "" });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const change = useUpdateMe("password", { onDone: () => setForm({ currentPassword: "", newPassword: "" }) });

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.currentPassword) next.currentPassword = "Enter your current password";
    if (limits && form.newPassword.length < limits.password.min) next.newPassword = `At least ${limits.password.min} characters`;
    setErrors(next);
    if (Object.keys(next).length) return;
    change.mutate(form, { onError: (err) => setErrors(err.fields || {}) });
  };

  const eye = <IconButton type="button" size="sm" label={show ? "Hide passwords" : "Show passwords"} onClick={() => setShow((s) => !s)}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</IconButton>;
  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <Input label="Current password" type={show ? "text" : "password"} autoComplete="current-password" right={eye}
        value={form.currentPassword} onChange={(e) => { setForm((f) => ({ ...f, currentPassword: e.target.value })); setErrors({}); }} error={errors.currentPassword} />
      <Input label="New password" type={show ? "text" : "password"} autoComplete="new-password"
        value={form.newPassword} onChange={(e) => { setForm((f) => ({ ...f, newPassword: e.target.value })); setErrors({}); }} error={errors.newPassword} />
      <div className="flex justify-end"><Button type="submit" loading={change.isPending}>Update password</Button></div>
    </form>
  );
}

export default function SettingsPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-5">
      <PageHeader title="Settings" subtitle={`Signed in as ${user.email}`} />
      <Section title="Profile" text="Photos can be changed right on your profile page."><ProfileForm user={user} /></Section>
      {user.loggedInVia === "email" ? (
        <Section title="Password" text="Pick something you don't use anywhere else."><PasswordForm /></Section>
      ) : (
        <Section title="Sign-in method" text={`You sign in with ${user.loggedInVia === "google" ? "Google" : user.loggedInVia}. Your password is managed there.`} />
      )}
      <Section title="Appearance">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-3 font-medium"><Moon size={19} className="text-muted" />Dark mode</span>
          <ThemeToggle />
        </div>
      </Section>
    </div>
  );
}
