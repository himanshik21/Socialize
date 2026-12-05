import "dotenv/config";

const missing = ["MONGO_URI", "JWT_SECRET"].filter((key) => !process.env[key]);
if (missing.length) {
  console.error(
    `\n[config] Missing required environment variable(s): ${missing.join(", ")}.\n` +
      `Copy envsample.txt to .env and fill them in.\n`
  );
  process.exit(1);
}

const list = (value) =>
  (value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const num = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  isProd: process.env.NODE_ENV === "production",
  PORT: num(process.env.PORT, 5001),
  MONGO_URI: process.env.MONGO_URI.replace(/\/+$/, ""),
  DB_NAME: process.env.DB_NAME || "socialize",
  JWT_SECRET: process.env.JWT_SECRET,
  CORS_ORIGINS: list(process.env.CORS_ORIGIN),
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || "",
  CLOUDINARY: {
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  },
  APP_NAME: process.env.APP_NAME || "Socialize",
  APP_TAGLINE: process.env.APP_TAGLINE || "Share real moments.",
  APP_AUTHOR: process.env.APP_AUTHOR || "Himanshi Khandelwal",
  RATE_LIMIT_MAX: num(process.env.RATE_LIMIT_MAX, 300),
  AUTH_RATE_LIMIT_MAX: num(process.env.AUTH_RATE_LIMIT_MAX, 20),
};

if (!Object.values(env.CLOUDINARY).every(Boolean)) {
  console.warn("[config] Cloudinary credentials are incomplete - image uploads will fail.");
}
if (!env.GOOGLE_CLIENT_ID) {
  console.warn("[config] GOOGLE_CLIENT_ID is not set - Google sign-in is disabled.");
}
