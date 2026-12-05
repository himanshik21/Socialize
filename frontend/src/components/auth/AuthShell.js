import AuthHero from "./AuthHero";

/** Floating split card: hero on the left, form on the right (stacked on mobile). */
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <main className="min-h-screen lg:grid lg:place-items-center lg:p-8">
      <div className="flex min-h-screen w-full flex-col lg:min-h-[700px] lg:max-w-[1180px] lg:grid lg:grid-cols-[1.12fr_1fr] lg:overflow-hidden lg:rounded-[36px] lg:bg-surface lg:shadow-float">
        <AuthHero />
        <section className="relative z-10 -mt-7 flex flex-1 flex-col justify-center rounded-t-[32px] bg-surface px-6 pb-10 pt-8 lg:mt-0 lg:rounded-none lg:px-14">
          <div className="mx-auto w-full max-w-[420px] animate-fade-up">
            <h1 className="text-[34px] font-black leading-10 tracking-tight">{title}</h1>
            {subtitle && <p className="mt-1.5 text-[15px] text-muted">{subtitle}</p>}
            <div className="mt-7">{children}</div>
            <p className="mt-6 text-center text-xs leading-5 text-muted">
              By continuing you agree to our <a href="/terms" className="font-semibold text-fg underline">Terms &amp; Conditions</a> and <a href="/privacy" className="font-semibold text-fg underline">Privacy Policy</a>.
            </p>
            <p className="mt-5 text-center text-[15px] text-muted">{footer}</p>
          </div>
        </section>
      </div>
    </main>
  );
}
