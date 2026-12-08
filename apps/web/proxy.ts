import { NextResponse } from "next/server";
import { auth } from "./auth";

export const proxy = auth((request:any) => {
  const isAuthenticated = !!request.auth?.user?.id;

  if (!isAuthenticated) {
    return NextResponse.redirect(
      new URL("/login", request.url)
    );
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/settings/:path*",
    "/workspaces/:path*",
  ],
};