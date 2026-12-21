import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = defineConfig([
  ...nextVitals,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Generated output: Cloudflare build, Prisma client and Wrangler types.
    ".open-next/**",
    ".wrangler/**",
    "app/generated/**",
    "cloudflare-env.d.ts",
    // Local AI coding assistant skills.
    ".agents/**",
    ".claude/**",
    ".windsurf/**",
  ]),
]);

export default eslintConfig;
