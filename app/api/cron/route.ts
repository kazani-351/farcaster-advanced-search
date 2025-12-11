import { type NextRequest, NextResponse } from "next/server"
import { getAllSavedSearches, setSavedSearch, getUser } from "@/lib/redis"
import { searchCasts, parseDorkQuery } from "@/lib/neynar"

// This route will be called by QStash cron every 5 minutes
export async function GET(request: NextRequest) {
  try {
    // Verify request is from QStash (in production, add proper verification)
    const authHeader = request.headers.get("authorization")

    const searches = await getAllSavedSearches()
    console.log(`Checking ${searches.length} saved searches`)

    let notificationsSent = 0

    for (const search of searches) {
      try {
        // Parse query and search
        const { query, filters } = parseDorkQuery(search.query)
        const mergedFilters = { ...search.filters, ...filters }

        const result = await searchCasts(query, mergedFilters)

        if (result.casts.length > 0) {
          // Create hash of first result to detect new content
          const newHash = result.casts[0].hash

          if (newHash !== search.lastResultHash) {
            // New results found - send notification
            const user = await getUser(Number.parseInt(search.id.split("_")[0]) || 0)

            if (user?.notificationToken && user?.notificationUrl) {
              // Count new casts
              const newCount = result.casts.filter(
                (c) => !search.lastResultHash || c.hash !== search.lastResultHash,
              ).length

              // Send notification
              await fetch(user.notificationUrl, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  notificationId: search.id,
                  title: "New matches found",
                  body: `${newCount} new cast${newCount > 1 ? "s" : ""} match: ${search.query.slice(0, 50)}`,
                  targetUrl: `/?q=${encodeURIComponent(search.query)}`,
                  tokens: [user.notificationToken],
                }),
              })

              notificationsSent++
            }

            // Update last result hash
            search.lastResultHash = newHash
            search.lastChecked = Date.now()
            await setSavedSearch(search)
          }
        }

        // Small delay to avoid rate limits
        await new Promise((resolve) => setTimeout(resolve, 100))
      } catch (error) {
        console.error(`Error checking search ${search.id}:`, error)
      }
    }

    return NextResponse.json({
      success: true,
      checked: searches.length,
      notificationsSent,
    })
  } catch (error) {
    console.error("Cron error:", error)
    return NextResponse.json({ error: "Cron failed" }, { status: 500 })
  }
}
