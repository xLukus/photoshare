import { NextRequest, NextResponse } from "next/server";

export function proxy(req: NextRequest) {
  const hasSession = req.cookies.has("ps_session");

  if (!hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/galleries/:path*", "/settings/:path*"],
};
