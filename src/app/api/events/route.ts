import { NextResponse } from "next/server"
import { isTrackEvent } from "@/lib/track-event"

export async function POST(request: Request) {
  let name = ""
  let path = ""
  try {
    const body = (await request.json()) as { name?: unknown; path?: unknown }
    name = typeof body.name === "string" ? body.name : ""
    path = typeof body.path === "string" ? body.path : ""
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }

  if (!isTrackEvent(name)) {
    return NextResponse.json({ ok: false }, { status: 400 })
  }

  const safePath =
    path.startsWith("/") && !path.includes("?") && !path.includes("\\") && path.length <= 180
      ? path
      : "/"

  console.info(`[kth] event ${name} ${safePath}`)
  return NextResponse.json({ ok: true })
}
