import { LogoMark } from "./Logo";

export default function SplashScreen({ label }) {
  return (
    <div className="fixed inset-0 grid place-items-center">
      <div className="flex flex-col items-center gap-4">
        <LogoMark size={64} className="animate-float" />
        {label && <p className="text-sm text-muted">{label}</p>}
      </div>
    </div>
  );
}
