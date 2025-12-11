import { type NextRequest, NextResponse } from "next/server"
import { addSupporter, getSupporters, type Supporter } from "@/lib/redis"

export async function GET() {
  try {
    const supporters = await getSupporters()
    return NextResponse.json({ supporters })
  } catch (error) {
    console.error("Get supporters error:", error)
    return NextResponse.json({ supporters: [] })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { username, amount } = body as { username: string | null; amount: number }

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 })
    }

    const supporter: Supporter = {
      username,
      amount,
      timestamp: Date.now(),
    }

    await addSupporter(supporter)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Add supporter error:", error)
    return NextResponse.json({ error: "Failed to add supporter" }, { status: 500 })
  }
}
