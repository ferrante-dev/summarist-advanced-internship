import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("url");

  if (!raw || raw.length > 900) {
    return NextResponse.json(
      { error: "Invalid media request." },
      { status: 400 },
    );
  }

  let url: URL;
  let path: string;

  try {
    url = new URL(raw);
    path = decodeURIComponent(url.pathname);
  } catch {
    return NextResponse.json({ error: "Invalid media URL." }, { status: 400 });
  }

  const image =
    /^\/v0\/b\/summaristt\.appspot\.com\/o\/books\/images\/[\w.-]+\.(png|jpe?g|webp)$/i.test(
      path,
    );

  const audio =
    /^\/v0\/b\/summaristt\.appspot\.com\/o\/books\/audios\/[\w.'-]+\.mp3$/i.test(
      path,
    );

  if (
    url.protocol !== "https:" ||
    url.hostname !== "firebasestorage.googleapis.com" ||
    url.port ||
    url.username ||
    url.password ||
    (!image && !audio) ||
    url.searchParams.get("alt") !== "media" ||
    !/^[\da-f-]{36}$/i.test(url.searchParams.get("token") || "") ||
    [...url.searchParams.keys()].some((key) => !["alt", "token"].includes(key))
  ) {
    return NextResponse.json(
      { error: "Media URL not allowed." },
      { status: 400 },
    );
  }

  const range = request.headers.get("range");

  if (range && !/^bytes=\d*-\d*$/.test(range)) {
    return new Response(null, { status: 416 });
  }

  try {
    const response = await fetch(url, {
      headers: range ? { Range: range } : {},
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });

    if (!response.ok && response.status !== 416) {
      return new Response(null, {
        status: response.status === 404 ? 404 : 502,
      });
    }

    const type = response.headers.get("content-type") || "";

    const validType = image
      ? /^image\/(png|jpeg|webp)(;|$)/i.test(type)
      : /^audio\/mpeg(;|$)/i.test(type);

    if (response.status !== 416 && !validType) {
      return new Response(null, { status: 502 });
    }

    const headers = new Headers({
      "Content-Type": type || "application/octet-stream",
      "Cache-Control": "private, max-age=300",
      "X-Content-Type-Options": "nosniff",
    });

    for (const name of [
      "content-length",
      "content-range",
      "accept-ranges",
      "etag",
      "last-modified",
    ]) {
      const value = response.headers.get(name);

      if (value) {
        headers.set(name, value);
      }
    }

    return new Response(response.body, {
      status: response.status,
      headers,
    });
  } catch {
    return new Response(null, { status: 502 });
  }
}
