import { type NextRequest, NextResponse } from "next/server"
import { addRecentSearch, getRecentSearches } from "@/lib/redis"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const fid = searchParams.get("fid")

    if (!fid) {
      return NextResponse.json({ searches: [] })
    }

    const searches = await getRecentSearches(Number.parseInt(fid))
    return NextResponse.json({ searches })
  } catch (error) {
    console.error("Get recent searches error:", error)
    return NextResponse.json({ searches: [] })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { fid, query } = body

    if (!fid || !query) {
      return NextResponse.json({ error: "Missing fid or query" }, { status: 400 })
    }

    await addRecentSearch(fid, query)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Add recent search error:", error)
    return NextResponse.json({ error: "Failed to save search" }, { status: 500 })
  }
}
