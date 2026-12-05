import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The API routes read their prompts from prompts/*.md at runtime (lib/prompts.ts).
  outputFileTracingIncludes: {
    "/api/*": ["./prompts/**/*.md"],
  },
};

export default nextConfig;
