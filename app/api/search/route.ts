import { type NextRequest, NextResponse } from "next/server"
import { searchCasts, sortCasts, parseDorkQuery, detectCastHashOrUrl, getCastByHash } from "@/lib/neynar"
import type { SearchFilters } from "@/lib/redis"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { query, filters, viewerFid, cursor } = body as {
      query: string
      filters: SearchFilters
      viewerFid?: number
      cursor?: string
    }

    if (!query?.trim()) {
      return NextResponse.json({ error: "Query is required" }, { status: 400 })
    }

    // Check if it's a cast hash or URL
    const castHash = detectCastHashOrUrl(query.trim())
    if (castHash) {
      const cast = await getCastByHash(castHash)
      if (cast) {
        return NextResponse.json({
          casts: [cast],
          total: 1,
        })
      }
      return NextResponse.json({
        casts: [],
        total: 0,
        error: "Cast not found",
      })
    }

    // Parse dork syntax
    const { query: cleanQuery, filters: dorkFilters } = parseDorkQuery(query)

    // Merge filters
    const mergedFilters: SearchFilters = {
      ...filters,
      ...dorkFilters,
    }

    // Search casts
    const result = await searchCasts(cleanQuery, mergedFilters, cursor, viewerFid)

    // Sort results
    const sortedCasts = sortCasts(result.casts, mergedFilters.orderBy)

    return NextResponse.json({
      casts: sortedCasts,
      total: sortedCasts.length,
      cursor: result.next?.cursor,
    })
  } catch (error) {
    console.error("Search error:", error)
    return NextResponse.json({ error: error instanceof Error ? error.message : "Search failed" }, { status: 500 })
  }
}
