import { type NextRequest, NextResponse } from "next/server"
import { searchChannels } from "@/lib/neynar"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q")

    if (!query?.trim()) {
      return NextResponse.json({ channels: [] })
    }

    const channels = await searchChannels(query.trim())

    return NextResponse.json({ channels })
  } catch (error) {
    console.error("Channel search error:", error)
    return NextResponse.json({ channels: [] })
  }
}
