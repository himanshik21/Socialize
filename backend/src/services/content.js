import { env } from "../config/env.js";
import { Page } from "../models/page.model.js";

const name = env.APP_NAME;

const DEFAULT_PAGES = [
  {
    slug: "terms",
    title: "Terms & Conditions",
    body: [
      `By creating an account on ${name} you agree to use the service lawfully and respectfully.`,
      "You are responsible for the content you post. Do not share content that is illegal, hateful, or that infringes someone else's rights. We may remove content or suspend accounts that break these rules.",
      `You keep ownership of what you post and grant ${name} permission to display it to the people you share it with.`,
      "The service is provided as is. These terms may change; continued use means you accept the updated terms.",
    ],
  },
  {
    slug: "privacy",
    title: "Privacy Policy",
    body: [
      `${name} stores the details you give us (name, email, profile information) and the content you post so the service can work.`,
      "We use Google sign-in only to verify your identity. We never see your Google password.",
      "Photos you upload are stored with our media provider. Your posts are visible to the people you share them with.",
      "You can edit your profile or delete your content at any time. Contact the team if you want your account removed.",
    ],
  },
];

/** Insert any missing default pages. Existing (possibly edited) pages are never overwritten. */
export async function ensureContent() {
  for (const page of DEFAULT_PAGES) {
    await Page.updateOne({ slug: page.slug }, { $setOnInsert: page }, { upsert: true });
  }
}
