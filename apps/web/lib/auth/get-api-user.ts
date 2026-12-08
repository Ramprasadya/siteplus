import "server-only";

import { auth } from "../../auth";

import {
  connectDB,
  User,
} from "@sitepulse/database";

export async function getApiUser() {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  await connectDB();

  const user = await User.findOne({
    _id: session.user.id,
    isActive: true,
  })
    .select("name email image")
    .lean();

  if (!user) {
    return null;
  }

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    image: user.image,
  };
}