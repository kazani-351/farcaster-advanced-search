import type { SearchFilters } from "./redis"

const NEYNAR_API_KEY = process.env.NEYNAR_API_KEY!
const NEYNAR_BASE_URL = "https://api.neynar.com/v2/farcaster"

export type NeynarUser = {
  fid: number
  username: string
  display_name: string
  pfp_url: string
  follower_count: number
  following_count: number
  power_badge: boolean
  score?: number
}

export type NeynarCast = {
  hash: string
  parent_hash?: string
  parent_url?: string
  root_parent_url?: string
  author: NeynarUser
  text: string
  timestamp: string
  embeds: Array<{
    url?: string
    cast_id?: { fid: number; hash: string }
  }>
  reactions: {
    likes_count: number
    recasts_count: number
  }
  replies: {
    count: number
  }
  channel?: {
    id: string
    name: string
    image_url?: string
    follower_count?: number
  }
}

export type NeynarChannel = {
  id: string
  name: string
  description: string
  image_url: string
  follower_count: number
  lead?: NeynarUser
}

export type SearchResult = {
  casts: NeynarCast[]
  next?: { cursor: string }
  total?: number
}

// Helper to make API requests
async function neynarFetch<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${NEYNAR_BASE_URL}${endpoint}`)
  Object.entries(params).forEach(([key, value]) => {
    if (value) url.searchParams.set(key, value)
  })

  const response = await fetch(url.toString(), {
    headers: {
      accept: "application/json",
      "x-api-key": NEYNAR_API_KEY,
    },
    next: { revalidate: 60 }, // Cache for 1 minute
  })

  if (!response.ok) {
    throw new Error(`Neynar API error: ${response.status}`)
  }

  return response.json()
}

// Search casts
export async function searchCasts(
  query: string,
  filters: SearchFilters,
  cursor?: string,
  viewerFid?: number,
): Promise<SearchResult> {
  const params: Record<string, string> = {
    q: query,
    limit: "20",
  }

  if (cursor) {
    params.cursor = cursor
  }

  if (viewerFid) {
    params.viewer_fid = viewerFid.toString()
  }

  if (filters.channel) {
    params.channel_id = filters.channel
  }

  // Priority mode for sorting
  if (filters.orderBy) {
    switch (filters.orderBy) {
      case "likes":
        params.priority_mode = true.toString()
        break
      case "recasts":
        params.priority_mode = true.toString()
        break
      case "time":
      default:
        // Default chronological
        break
    }
  }

  const result = await neynarFetch<{ result: SearchResult }>("/cast/search", params)

  let casts = result.result.casts || []

  // Apply client-side filters
  casts = applyFilters(casts, filters)

  return {
    casts,
    next: result.result.next,
  }
}

// Apply additional filters client-side
function applyFilters(casts: NeynarCast[], filters: SearchFilters): NeynarCast[] {
  return casts.filter((cast) => {
    // Posted by filter
    if (filters.postedBy && cast.author.username !== filters.postedBy) {
      return false
    }

    // Min likes
    if (filters.minLikes && cast.reactions.likes_count < filters.minLikes) {
      return false
    }

    // Min recasts
    if (filters.minRecasts && cast.reactions.recasts_count < filters.minRecasts) {
      return false
    }

    // Min replies
    if (filters.minReplies && cast.replies.count < filters.minReplies) {
      return false
    }

    // Min Neynar score
    if (filters.minNeynarScore && (!cast.author.score || cast.author.score < filters.minNeynarScore)) {
      return false
    }

    // Min followers
    if (filters.minFollowers && cast.author.follower_count < filters.minFollowers) {
      return false
    }

    // Root casts only
    if (filters.rootCastsOnly && cast.parent_hash) {
      return false
    }

    // Cast length
    if (filters.castLength && filters.castLength !== "any") {
      const len = cast.text.length
      if (filters.castLength === "short" && len >= 100) return false
      if (filters.castLength === "medium" && (len < 100 || len > 500)) return false
      if (filters.castLength === "long" && len <= 500) return false
    }

    // Has media
    if (filters.hasMedia) {
      const hasImage = cast.embeds?.some(
        (e) =>
          e.url &&
          (e.url.includes(".jpg") ||
            e.url.includes(".png") ||
            e.url.includes(".gif") ||
            e.url.includes(".webp") ||
            e.url.includes("imagedelivery")),
      )
      if (!hasImage) return false
    }

    // Has frame
    if (filters.hasFrame) {
      const hasFrame = cast.embeds?.some((e) => e.url && !e.cast_id)
      if (!hasFrame) return false
    }

    // Exclude users
    if (filters.excludeUsers && filters.excludeUsers.includes(cast.author.username)) {
      return false
    }

    // Time filter
    if (filters.timePosted && filters.timePosted !== "anytime") {
      const castTime = new Date(cast.timestamp).getTime()
      const now = Date.now()

      switch (filters.timePosted) {
        case "today":
          if (now - castTime > 24 * 60 * 60 * 1000) return false
          break
        case "week":
          if (now - castTime > 7 * 24 * 60 * 60 * 1000) return false
          break
        case "month":
          if (now - castTime > 30 * 24 * 60 * 60 * 1000) return false
          break
        case "custom":
          if (filters.customTimeStart && castTime < filters.customTimeStart) return false
          if (filters.customTimeEnd && castTime > filters.customTimeEnd) return false
          break
      }
    }

    return true
  })
}

// Sort casts
export function sortCasts(casts: NeynarCast[], orderBy: SearchFilters["orderBy"]): NeynarCast[] {
  return [...casts].sort((a, b) => {
    switch (orderBy) {
      case "likes":
        return b.reactions.likes_count - a.reactions.likes_count
      case "recasts":
        return b.reactions.recasts_count - a.reactions.recasts_count
      case "replies":
        return b.replies.count - a.replies.count
      case "neynarScore":
        return (b.author.score || 0) - (a.author.score || 0)
      case "time":
      default:
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    }
  })
}

// Search users
export async function searchUsers(query: string, limit = 10): Promise<NeynarUser[]> {
  const result = await neynarFetch<{ result: { users: NeynarUser[] } }>("/user/search", {
    q: query,
    limit: limit.toString(),
  })
  return result.result.users || []
}

// Search channels
export async function searchChannels(query: string, limit = 10): Promise<NeynarChannel[]> {
  const result = await neynarFetch<{ channels: NeynarChannel[] }>("/channel/search", {
    q: query,
    limit: limit.toString(),
  })
  return result.channels || []
}

// Get user by username
export async function getUserByUsername(username: string): Promise<NeynarUser | null> {
  try {
    const result = await neynarFetch<{ result: { user: NeynarUser } }>("/user/by_username", {
      username,
    })
    return result.result.user
  } catch {
    return null
  }
}

// Get cast by hash
export async function getCastByHash(hash: string): Promise<NeynarCast | null> {
  try {
    const result = await neynarFetch<{ cast: NeynarCast }>("/cast", {
      identifier: hash,
      type: "hash",
    })
    return result.cast
  } catch {
    return null
  }
}

// Get user's following list
export async function getUserFollowing(fid: number, limit = 100): Promise<number[]> {
  try {
    const result = await neynarFetch<{ users: NeynarUser[] }>("/following", {
      fid: fid.toString(),
      limit: limit.toString(),
    })
    return result.users?.map((u) => u.fid) || []
  } catch {
    return []
  }
}

// Parse dork syntax query
export function parseDorkQuery(input: string): { query: string; filters: Partial<SearchFilters> } {
  const filters: Partial<SearchFilters> = {}
  let query = input

  // from:username
  const fromMatch = query.match(/from:(\S+)/i)
  if (fromMatch) {
    filters.postedBy = fromMatch[1].replace("@", "")
    query = query.replace(fromMatch[0], "")
  }

  // to:username (replying to)
  const toMatch = query.match(/to:(\S+)/i)
  if (toMatch) {
    filters.replyingTo = toMatch[1].replace("@", "")
    query = query.replace(toMatch[0], "")
  }

  // channel:name
  const channelMatch = query.match(/channel:(\S+)/i)
  if (channelMatch) {
    filters.channel = channelMatch[1].replace("/", "")
    query = query.replace(channelMatch[0], "")
  }

  // min:likes:N
  const minLikesMatch = query.match(/min:likes:(\d+)/i)
  if (minLikesMatch) {
    filters.minLikes = Number.parseInt(minLikesMatch[1])
    query = query.replace(minLikesMatch[0], "")
  }

  // min:recasts:N
  const minRecastsMatch = query.match(/min:recasts:(\d+)/i)
  if (minRecastsMatch) {
    filters.minRecasts = Number.parseInt(minRecastsMatch[1])
    query = query.replace(minRecastsMatch[0], "")
  }

  // min:replies:N
  const minRepliesMatch = query.match(/min:replies:(\d+)/i)
  if (minRepliesMatch) {
    filters.minReplies = Number.parseInt(minRepliesMatch[1])
    query = query.replace(minRepliesMatch[0], "")
  }

  // has:media
  if (query.includes("has:media")) {
    filters.hasMedia = true
    query = query.replace(/has:media/gi, "")
  }

  // has:frame
  if (query.includes("has:frame")) {
    filters.hasFrame = true
    query = query.replace(/has:frame/gi, "")
  }

  // -exclude (exclude word)
  const excludeMatches = query.match(/-(\S+)/g)
  if (excludeMatches) {
    // These are handled separately in search - just remove from main query
    query = query.replace(/-\S+/g, "")
  }

  return {
    query: query.trim(),
    filters,
  }
}

// Detect if input is a cast hash or URL
export function detectCastHashOrUrl(input: string): string | null {
  // Direct hash
  if (input.startsWith("0x") && input.length === 66) {
    return input
  }

  // farcaster.xyz URL
  const farcasterUrlMatch = input.match(/farcaster\.xyz\/[\w.]+\/(0x[a-fA-F0-9]+)/i)
  if (farcasterUrlMatch) {
    return farcasterUrlMatch[1]
  }

  // warpcast.com URL (legacy)
  const warpcastUrlMatch = input.match(/warpcast\.com\/[\w.]+\/(0x[a-fA-F0-9]+)/i)
  if (warpcastUrlMatch) {
    return warpcastUrlMatch[1]
  }

  return null
}
