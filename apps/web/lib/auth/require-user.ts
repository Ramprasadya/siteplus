import { redirect } from "next/navigation";

import { auth } from "../../auth";

import {
  connectDB,
  User,
} from "@sitepulse/database";

export async function requireUser() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  await connectDB();

  const user = await User.findOne({
    _id: session.user.id,
    isActive: true,
  })
    .select("name email image emailVerified")
    .lean();

  if (!user) {
    redirect("/login?error=inactive");
  }

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    image: user.image,
    emailVerified: user.emailVerified,
  };
}