import { redirect } from "next/navigation"
import { getServerSession } from "next-auth/next"

import { Chat } from "@/components/chat"
import { ConversationsList } from "@/components/conversations-list"
import { ModelSelector } from "@/components/model-selector"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { conversations } from "@/lib/db/schema"
import { desc, eq } from "drizzle-orm"

export default async function ChatPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    redirect("/login")
  }

  const userConversations = await db.query.conversations.findMany({
    where: eq(conversations.userId, session.user.id),
    orderBy: [desc(conversations.updatedAt)],
  })

  return (
    <div className="grid gap-6 md:grid-cols-[250px_1fr]">
      <div className="hidden md:block">
        <Card className="h-full">
          <CardHeader>
            <CardTitle>Conversations</CardTitle>
          </CardHeader>
          <CardContent>
            <ConversationsList
              conversations={userConversations.map((conv) => ({
                id: conv.id,
                title: conv.title,
                createdAt: conv.createdAt.toISOString(),
              }))}
            />
          </CardContent>
        </Card>
      </div>
      <div className="flex flex-col space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Chat with Llama 3.1</CardTitle>
            <CardDescription>Interact with Meta's state-of-the-art open-source language models</CardDescription>
          </CardHeader>
          <CardContent>
            <Chat />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Model Settings</CardTitle>
            <CardDescription>Choose which Llama 3.1 model to use</CardDescription>
          </CardHeader>
          <CardContent>
            <ModelSelector />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
