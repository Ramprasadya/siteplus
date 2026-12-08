
import { NextRequest, NextResponse } from "next/server";
import {
  checkRegistrationLimit,
} from "../../../../lib/auth/security";

import bcrypt from "bcryptjs";

import {
  connectDB,
  User,
} from "@sitepulse/database";

import {
  registerSchema,
} from "@sitepulse/validation";

export const runtime = "nodejs";

export async function POST(
  request: NextRequest
): Promise<NextResponse> {
  // Temporary restriction until rate limiting is added.
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { message: "Not found" },
      { status: 404 }
    );
  }

  try {
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON body",
        },
        { status: 400 }
      );
    }

    // Step 1: Validate incoming data.
    const validation = registerSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const {
      name,
      email,
      password,
    } = validation.data;

    const limit = await checkRegistrationLimit(email);

if (!limit.allowed) {
  return NextResponse.json(
    {
      success: false,
      message: "Too many registration attempts. Try again later.",
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(limit.retryAfter),
        "X-RateLimit-Remaining": String(limit.remaining),
      },
    }
  );
}

    // Step 2: Connect to MongoDB.
    await connectDB();

    // Ensure indexes are initialized in development.
    await User.init();

    // Step 3: Check for existing user.
    const existingUser = await User.exists({
      email,
    });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "Email is already registered",
        },
        { status: 409 }
      );
    }

    // Step 4: Hash the password.
    const passwordHash = await bcrypt.hash(
      password,
      12
    );

    // Step 5: Create the user.
    const user = await User.create({
      name,
      email,
      passwordHash,
    });

    // Step 6: Return only safe fields.
    return NextResponse.json(
      {
        success: true,
        message: "Account created successfully",

        data: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          createdAt: user.createdAt,
        },
      },
      { status: 201 }
    );

  } catch (error) {
    // Handle simultaneous registration attempts.
    if (
      (error as { code?: number })?.code === 11000
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Email is already registered",
        },
        { status: 409 }
      );
    }

    console.error("Registration failed");

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create account",
      },
      { status: 500 }
    );
  }
}
