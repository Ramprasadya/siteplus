import "server-only";

import { MongoDBAdapter } from "@auth/mongodb-adapter";
import type { Adapter } from "next-auth/adapters";

import {
  connectDB,
  User,
} from "@sitepulse/database";

import { getAuthMongoClient } from "./mongodb";

const baseAdapter = MongoDBAdapter(
  getAuthMongoClient,
  {
    collections: {
      Users: "users",
      Accounts: "accounts",
      Sessions: "sessions",
      VerificationTokens: "verification_tokens",
    },
  }
);

export const authAdapter: Adapter = {
  ...baseAdapter,

  async createUser(data) {
    await connectDB();
    await User.init();

    const user = await User.create({
      name: (data.name || "SitePulse User")
        .trim()
        .slice(0, 100),

      email: data.email.trim().toLowerCase(),

      image: data.image ?? null,

      emailVerified: data.emailVerified ?? null,

      isActive: true,
    });

    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      image: user.image,
      emailVerified: user.emailVerified,
    };
  },
};