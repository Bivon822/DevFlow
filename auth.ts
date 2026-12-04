import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";

const githubClientId = process.env.AUTH_GITHUB_ID;
const githubClientSecret = process.env.AUTH_GITHUB_SECRET;
const authSecret = process.env.AUTH_SECRET;

if (!githubClientId || !githubClientSecret || !authSecret) {
  throw new Error(
    "Missing authentication environment variables. Set AUTH_GITHUB_ID, AUTH_GITHUB_SECRET, and AUTH_SECRET before starting DevFlow."
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    GitHub({
      clientId: githubClientId,
      clientSecret: githubClientSecret,
    }),
  ],
  session: { strategy: "database" },
  pages: { signIn: "/signin" },
  secret: authSecret,
  callbacks: {
    session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
      }
      return session;
    },
  },
});