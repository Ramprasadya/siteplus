
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

import bcrypt from "bcryptjs";

import {
  connectDB,
  User,
} from "@sitepulse/database";

import {
  loginSchema,
} from "@sitepulse/validation";

const {
  handlers,
  auth: nextAuth,
  signIn: nextSignIn,
  signOut,
} = NextAuth({

  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60,
  },

  pages: {
    signIn: "/login",
  },

  providers: [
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

        // Validate input.
        const validation =
          loginSchema.safeParse(credentials);

        if (!validation.success) {
          return null;
        }

        const { email, password } = validation.data;

        await connectDB();

        // Retrieve the password hash explicitly.
        const user = await User.findOne({
          email,
          isActive: true,
        }).select("+passwordHash");

        if (!user || !user.passwordHash) {
          return null;
        }

        // Verify the password.
        const isPasswordValid = await bcrypt.compare(
          password,
          user.passwordHash
        );

        if (!isPasswordValid) {
          return null;
        }

        // Return safe user information only.
        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          image: user.image,
        };
      },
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

  },

});

export const auth: (...args: any[]) => any = nextAuth;
export const signIn: (...args: any[]) => any = nextSignIn;
export { handlers, signOut };
