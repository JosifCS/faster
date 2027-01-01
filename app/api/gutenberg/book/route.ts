import { NextResponse, type NextRequest } from "next/server"

import { fetchGutenbergBookText } from "@/lib/gutenberg"

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id")

  if (!id || !/^\d+$/.test(id)) {
    return NextResponse.json({ error: "invalid_id" }, { status: 400 })
  }

  try {
    const content = await fetchGutenbergBookText(id)
    return new NextResponse(content, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    })
  } catch (error) {
    console.error(`Failed to download Gutenberg book ${id}:`, error)
    return NextResponse.json({ error: "download_failed" }, { status: 502 })
  }
}
