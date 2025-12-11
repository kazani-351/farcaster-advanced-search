import { Redis } from "@upstash/redis"

export const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

// Types for stored data
export type SavedSearch = {
  id: string
  query: string
  filters: SearchFilters
  createdAt: number
  lastChecked: number
  lastResultHash: string | null
}

export type SearchFilters = {
  searchType: "casts" | "users" | "channels"
  postedBy?: string
  replyingTo?: string
  mentioning?: string
  channel?: string
  timePosted?: "anytime" | "today" | "week" | "month" | "custom"
  customTimeStart?: number
  customTimeEnd?: number
  scope?: "global" | "following"
  minLikes?: number
  minRecasts?: number
  minReplies?: number
  minNeynarScore?: number
  minFollowers?: number
  hasMedia?: boolean
  hasFrame?: boolean
  hasPoll?: boolean
  hasMint?: boolean
  rootCastsOnly?: boolean
  castLength?: "any" | "short" | "medium" | "long"
  excludeUsers?: string[]
  orderBy?: "time" | "likes" | "recasts" | "replies" | "neynarScore"
}

export type UserData = {
  fid: number
  notificationToken?: string
  notificationUrl?: string
  savedSearchIds: string[]
  recentSearches: string[]
  createdAt: number
}

export type Supporter = {
  username: string | null
  amount: number
  timestamp: number
}

// Redis key helpers
export const keys = {
  user: (fid: number) => `user:${fid}`,
  userSearches: (fid: number) => `user:${fid}:searches`,
  search: (id: string) => `search:${id}`,
  recentSearches: (fid: number) => `user:${fid}:recent`,
  supporters: () => "supporters",
  allSearches: () => "all_searches",
}

// User operations
export async function getUser(fid: number): Promise<UserData | null> {
  return redis.get(keys.user(fid))
}

export async function setUser(fid: number, data: UserData): Promise<void> {
  await redis.set(keys.user(fid), data)
}

export async function updateUserNotificationToken(fid: number, token: string, url: string): Promise<void> {
  const user = await getUser(fid)
  if (user) {
    user.notificationToken = token
    user.notificationUrl = url
    await setUser(fid, user)
  } else {
    await setUser(fid, {
      fid,
      notificationToken: token,
      notificationUrl: url,
      savedSearchIds: [],
      recentSearches: [],
      createdAt: Date.now(),
    })
  }
}

// Saved search operations
export async function getSavedSearch(id: string): Promise<SavedSearch | null> {
  return redis.get(keys.search(id))
}

export async function setSavedSearch(search: SavedSearch): Promise<void> {
  await redis.set(keys.search(search.id), search)
  await redis.sadd(keys.allSearches(), search.id)
}

export async function deleteSavedSearch(id: string, fid: number): Promise<void> {
  await redis.del(keys.search(id))
  await redis.srem(keys.allSearches(), id)

  const user = await getUser(fid)
  if (user) {
    user.savedSearchIds = user.savedSearchIds.filter((sid) => sid !== id)
    await setUser(fid, user)
  }
}

export async function getUserSavedSearches(fid: number): Promise<SavedSearch[]> {
  const user = await getUser(fid)
  if (!user || user.savedSearchIds.length === 0) return []

  const searches = await Promise.all(user.savedSearchIds.map((id) => getSavedSearch(id)))
  return searches.filter((s): s is SavedSearch => s !== null)
}

export async function getAllSavedSearches(): Promise<SavedSearch[]> {
  const ids = await redis.smembers(keys.allSearches())
  if (ids.length === 0) return []

  const searches = await Promise.all(ids.map((id) => getSavedSearch(id)))
  return searches.filter((s): s is SavedSearch => s !== null)
}

// Recent searches
export async function addRecentSearch(fid: number, query: string): Promise<void> {
  const user = await getUser(fid)
  if (user) {
    // Remove duplicate and add to front
    user.recentSearches = [query, ...user.recentSearches.filter((q) => q !== query)].slice(0, 10)
    await setUser(fid, user)
  } else {
    await setUser(fid, {
      fid,
      savedSearchIds: [],
      recentSearches: [query],
      createdAt: Date.now(),
    })
  }
}

export async function getRecentSearches(fid: number): Promise<string[]> {
  const user = await getUser(fid)
  return user?.recentSearches || []
}

// Supporters
export async function addSupporter(supporter: Supporter): Promise<void> {
  await redis.lpush(keys.supporters(), supporter)
  await redis.ltrim(keys.supporters(), 0, 4) // Keep only last 5
}

export async function getSupporters(): Promise<Supporter[]> {
  return redis.lrange(keys.supporters(), 0, 4)
}
