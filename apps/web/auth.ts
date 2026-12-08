
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import "server-only";
import { checkLoginLimit } from "./lib/auth/security";
import { connectDB, User } from "@sitepulse/database";
import { loginSchema } from "@sitepulse/validation";
import Google from "next-auth/providers/google";
import GitHub from "next-auth/providers/github";
import { authAdapter } from "./lib/auth/adapter";

const {
  handlers,
  auth: nextAuth,
  signIn: nextSignIn,
  signOut,
} = NextAuth({

  adapter: authAdapter,

  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60,
  },
  pages: {
    signIn: "/login",
  },

  providers: [
    Google,
    GitHub,
    Credentials({
      name: "Credentials",

      credentials: {
        email: {
          label: "Email",
          type: "email",
        },

        password: {
          label: "Password",
          type: "password",
        },
      },


      async authorize(credentials) {

        const validation =
          loginSchema.safeParse(credentials);

        if (!validation.success) {
          return null;
        }

        const { email, password } = validation.data;

        // 1. Rate limiting.
        const limit = await checkLoginLimit(email);

        if (!limit.allowed) {
          return null;
        }

        // 2. Retrieve user.
        await connectDB();

        const user = await User.findOne({
          email,
          isActive: true,
        }).select("+passwordHash");

        // 3. Reduce timing differences.
        const dummyHash =
          process.env.AUTH_DUMMY_PASSWORD_HASH;

        if (!dummyHash) {
          throw new Error(
            "AUTH_DUMMY_PASSWORD_HASH is not configured"
          );
        }

        const passwordHash =
          user?.passwordHash || dummyHash;

        // Perform comparison in either case.
        const isPasswordValid = await bcrypt.compare(
          password,
          passwordHash
        );

        // 4. Reject invalid credentials.
        if (
          !user ||
          !user.passwordHash ||
          !isPasswordValid
        ) {
          return null;
        }

        // 5. Return authenticated user.
        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          image: user.image,
        };
      }

    }),
  ],

  callbacks: {

    async jwt({ token, user }) {
      if (user?.id) {
        token.sub = user.id;
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }

      return session;
    },

    async signIn({ user, account, profile }) {
      if (account?.provider === "credentials") {
        return true;
      }

      if (
        account?.provider !== "google" &&
        account?.provider !== "github"
      ) {
        return false;
      }

      if (!user.email) {
        return false;
      }

      if (
        account.provider === "google" &&
        profile?.email_verified !== true
      ) {
        return false;
      }

      await connectDB();

      const existingUser = await User.findOne({
        email: user.email.trim().toLowerCase(),
      })
        .select("isActive")
        .lean();

      if (existingUser && !existingUser.isActive) {
        return false;
      }

      return true;
    },

  },

});

export const auth: (...args: any[]) => any = nextAuth;
export const signIn: (...args: any[]) => any = nextSignIn;
export { handlers, signOut };
