import { type NextRequest, NextResponse } from "next/server"
import {
  getUser,
  setUser,
  setSavedSearch,
  deleteSavedSearch,
  getUserSavedSearches,
  type SavedSearch,
  type SearchFilters,
} from "@/lib/redis"
import { randomUUID } from "crypto"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const fid = searchParams.get("fid")

    if (!fid) {
      return NextResponse.json({ searches: [] })
    }

    const searches = await getUserSavedSearches(Number.parseInt(fid))
    return NextResponse.json({ searches })
  } catch (error) {
    console.error("Get saved searches error:", error)
    return NextResponse.json({ searches: [] })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { fid, query, filters } = body as {
      fid: number
      query: string
      filters: SearchFilters
    }

    if (!fid || !query) {
      return NextResponse.json({ error: "Missing fid or query" }, { status: 400 })
    }

    // Get user or create new
    let user = await getUser(fid)
    if (!user) {
      user = {
        fid,
        savedSearchIds: [],
        recentSearches: [],
        createdAt: Date.now(),
      }
    }

    // Check limit
    if (user.savedSearchIds.length >= 5) {
      return NextResponse.json({ error: "Maximum 5 saved searches allowed" }, { status: 400 })
    }

    // Create saved search
    const search: SavedSearch = {
      id: randomUUID(),
      query,
      filters,
      createdAt: Date.now(),
      lastChecked: Date.now(),
      lastResultHash: null,
    }

    // Save search
    await setSavedSearch(search)

    // Update user
    user.savedSearchIds.push(search.id)
    await setUser(fid, user)

    return NextResponse.json({ success: true, search })
  } catch (error) {
    console.error("Save search error:", error)
    return NextResponse.json({ error: "Failed to save search" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    const fid = searchParams.get("fid")

    if (!id || !fid) {
      return NextResponse.json({ error: "Missing id or fid" }, { status: 400 })
    }

    await deleteSavedSearch(id, Number.parseInt(fid))
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delete search error:", error)
    return NextResponse.json({ error: "Failed to delete search" }, { status: 500 })
  }
}
