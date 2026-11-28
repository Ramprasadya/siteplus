import { NextResponse } from "next/server";
import { connectDB } from "@sitepulse/database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const mongoose = await connectDB();

    await mongoose.connection.db!.admin().ping();

    return NextResponse.json({
      success: true,
      message: "MongoDB connected successfully",
    });
  } catch (error) {
    console.error("Database error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Database connection failed",
      },
      { status: 503 }
    );
  }
}