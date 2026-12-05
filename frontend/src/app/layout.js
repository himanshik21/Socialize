import { Plus_Jakarta_Sans } from "next/font/google";
import Providers from "@/components/providers/Providers";
import { APP_NAME } from "@/lib/constants";
import "./globals.css";

const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

/** Title / author come from the backend config (cached for 5 min); falls back to the env brand name. */
export async function generateMetadata() {
  let app = {};
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_API}/api/config`, { next: { revalidate: 300 } });
    app = (await res.json()).data?.app || {};
  } catch { /* backend offline: fall back below */ }
  const name = app.name || APP_NAME;
  return {
    title: { default: app.tagline ? `${name} — ${app.tagline}` : name, template: `%s · ${name}` },
    description: app.tagline || name,
    authors: app.author ? [{ name: app.author }] : undefined,
  };
}

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#EAF1FF" },
    { media: "(prefers-color-scheme: dark)", color: "#080B18" },
  ],
};

// Runs before paint so there's no light/dark flash.
const themeScript = `try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className={sans.variable}>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className="min-h-screen">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
