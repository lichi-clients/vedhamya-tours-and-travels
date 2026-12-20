import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  let errorFormatter: ((err: unknown) => NextResponse) | null = null;
  try {
    const sessionLib = await import("@/lib/auth/session");
    errorFormatter = sessionLib.toAdminErrorResponse;

    const body = (await req.json().catch(() => null)) as {
      idToken?: string;
    } | null;

    if (!body?.idToken || typeof body.idToken !== "string") {
      return NextResponse.json(
        {
          ok: false,
          code: "TOKEN_INVALID",
          message: "Missing sign-in token.",
          error: "Missing sign-in token.",
        },
        { status: 400 }
      );
    }

    const { sessionToken, session } =
      await sessionLib.createAdminSessionFromIdToken(body.idToken);

    const isHttps =
      req.nextUrl.protocol === "https:" ||
      req.headers.get("x-forwarded-proto") === "https";

    const res = NextResponse.json({ ok: true, email: session.email });
    res.cookies.set(sessionLib.ADMIN_SESSION_COOKIE, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: sessionLib.SESSION_MAX_AGE_SECONDS,
    });
    return res;
  } catch (err) {
    if (errorFormatter) {
      return errorFormatter(err);
    }
    const errorName = err instanceof Error ? err.name : "Error";
    console.error("[admin-session]", {
      code: "FIREBASE_ADMIN_INIT_FAILED",
      errorName,
    });
    const message = "Authentication service failed to initialize.";
    return NextResponse.json(
      {
        ok: false,
        code: "FIREBASE_ADMIN_INIT_FAILED",
        message,
        error: message,
      },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { ADMIN_SESSION_COOKIE } = await import("@/lib/auth/session");
    const isHttps =
      req.nextUrl.protocol === "https:" ||
      req.headers.get("x-forwarded-proto") === "https";

    const res = NextResponse.json({ ok: true });
    res.cookies.set(ADMIN_SESSION_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 0,
    });
    return res;
  } catch {
    return NextResponse.json(
      { ok: false, code: "INTERNAL_ERROR", message: "Sign out failed." },
      { status: 500 }
    );
  }
}
