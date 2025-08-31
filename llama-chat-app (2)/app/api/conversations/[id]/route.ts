import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { conversations } from "@/lib/db/schema"
import { and, eq } from "drizzle-orm"

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const { id } = params

    // Delete the conversation if it belongs to the user
    await db.delete(conversations).where(and(eq(conversations.id, id), eq(conversations.userId, session.user.id)))

    return new NextResponse(null, { status: 204 })
  } catch (error) {
    console.error("Error deleting conversation:", error)
    return new NextResponse("Internal Server Error", { status: 500 })
  }
}
