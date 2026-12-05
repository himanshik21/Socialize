/** Brand name is deployment config (env). Everything else (tagline, author, limits) comes from GET /api/config. */
export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "Socialize";
export const TOKEN_KEY = "socialize_token";
