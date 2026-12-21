import { PrismaClient } from "@/app/generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";

const globalForPrisma = globalThis;
let cachedClient = globalForPrisma.prisma;

function getPrismaClient() {
  if (cachedClient) {
    return cachedClient;
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not defined");
  }

  const adapter = new PrismaNeon({ connectionString });
  cachedClient = new PrismaClient({ adapter });

  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = cachedClient;
  }

  return cachedClient;
}

// Lazily instantiate PrismaClient on first runtime access so importing
// `@/lib/prisma` during `next build` (when Cloudflare Workers Builds does not
// expose runtime secrets like DATABASE_URL) never crashes page-data collection.
export const prisma = new Proxy(
  {},
  {
    get(_target, prop) {
      if (prop === "then") return undefined;
      if (prop === Symbol.toStringTag) return "PrismaClient";

      const client = getPrismaClient();
      const value = client[prop];
      return typeof value === "function" ? value.bind(client) : value;
    },
  },
);
