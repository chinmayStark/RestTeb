import "dotenv/config";

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

export const env = {
  port: Number(required("PORT", "4000")),
  nodeEnv: required("NODE_ENV", "development"),
  clientOrigin: required("CLIENT_ORIGIN", "http://localhost:3000"),
  isDev: (process.env.NODE_ENV ?? "development") !== "production",
  authSecret: required("AUTH_SECRET", "dev-auth-secret-change-me"),
  internalEmitSecret: required("INTERNAL_EMIT_SECRET", "dev-emit-secret"),
} as const;
