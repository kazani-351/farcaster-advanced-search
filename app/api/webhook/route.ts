import { type NextRequest, NextResponse } from "next/server"
import { updateUserNotificationToken } from "@/lib/redis"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { event, fid, notificationDetails } = body

    console.log("Webhook received:", { event, fid })

    switch (event) {
      case "miniapp_added":
      case "notifications_enabled":
        if (fid && notificationDetails?.token && notificationDetails?.url) {
          await updateUserNotificationToken(fid, notificationDetails.token, notificationDetails.url)
          console.log("Updated notification token for FID:", fid)
        }
        break

      case "miniapp_removed":
      case "notifications_disabled":
        // We keep the saved searches but they won't receive notifications
        console.log("Notifications disabled for FID:", fid)
        break

      default:
        console.log("Unknown webhook event:", event)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Webhook error:", error)
    return NextResponse.json({ error: "Webhook failed" }, { status: 500 })
  }
}
