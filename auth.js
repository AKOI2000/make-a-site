import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";

// Lazy initialization ensures env vars (GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET,
// AUTH_SECRET) are read inside the live request context on Cloudflare Workers
// rather than frozen at build/cold-start time.
export const { handlers, auth, signIn, signOut } = NextAuth(() => ({
  adapter: PrismaAdapter(prisma),
  trustHost: true,
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],

  session: {
    strategy: "database",
  },

  // Our own sign-in page, which also shows a short message when sign-in
  // fails or is cancelled (Auth.js adds ?error=<code>).
  pages: {
    signIn: "/signin",
    error: "/signin",
  },
}));
