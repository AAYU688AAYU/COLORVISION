import { deepinfra } from "@ai-sdk/deepinfra"
import { streamText } from "ai"
import { getServerSession } from "next-auth/next"
import type { NextRequest } from "next/server"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { conversations, messages } from "@/lib/db/schema"
import { rateLimit } from "@/lib/rate-limit"

export const runtime = "edge"

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return new Response("Unauthorized", { status: 401 })
    }

    // Check database connection
    try {
      // Simple query to test connection
      await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.id, session.user.id),
      })
    } catch (dbError) {
      console.error("Database connection error:", dbError)
      return new Response("Database connection error. Please check your configuration.", {
        status: 500,
      })
    }

    // Rate limiting
    const identifier = session.user.email
    const { success } = await rateLimit(identifier)

    if (!success) {
      return new Response("Too Many Requests", { status: 429 })
    }

    const { messages: chatMessages, conversationId, model } = await req.json()

    // Get the last message from the user
    const lastMessage = chatMessages[chatMessages.length - 1]

    // Create a system prompt that includes conversation history
    const conversationHistory = chatMessages
      .slice(0, -1)
      .map((msg: any) => `${msg.role === "user" ? "Human" : "Assistant"}: ${msg.content}`)
      .join("\n\n")

    const systemPrompt = `You are a helpful, respectful and honest assistant powered by the Llama 3.1 model from Meta. Always answer as helpfully as possible, while being safe. Your answers should not include any harmful, unethical, racist, sexist, toxic, dangerous, or illegal content. Please ensure that your responses are socially unbiased and positive in nature.

If a question does not make any sense, or is not factually coherent, explain why instead of answering something not correct. If you don't know the answer to a question, please don't share false information.

${conversationHistory ? `Previous conversation:\n${conversationHistory}\n\n` : ""}`

    // Save the user message to the database
    let dbConversationId = conversationId

    if (!dbConversationId) {
      // Create a new conversation
      const [newConversation] = await db
        .insert(conversations)
        .values({
          userId: session.user.id,
          title: lastMessage.content.slice(0, 100),
        })
        .returning({ id: conversations.id })

      dbConversationId = newConversation.id
    }

    // Save the user message
    await db.insert(messages).values({
      conversationId: dbConversationId,
      role: "user",
      content: lastMessage.content,
    })

    // Stream the response
    const result = await streamText({
      model: deepinfra(model || "meta-llama/Meta-Llama-3.1-8B-Instruct"),
      prompt: lastMessage.content,
      system: systemPrompt,
    })

    // Save the assistant's response after it's generated
    const fullResponse = await result.text

    await db.insert(messages).values({
      conversationId: dbConversationId,
      role: "assistant",
      content: fullResponse,
      model: model || "meta-llama/Meta-Llama-3.1-8B-Instruct",
    })

    // Return the conversation ID along with the streamed response
    const responseStream = new ReadableStream({
      async start(controller) {
        controller.enqueue(new TextEncoder().encode(JSON.stringify({ conversationId: dbConversationId }) + "\n"))

        const reader = result.textStream.getReader()
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          controller.enqueue(value)
        }
        controller.close()
      },
    })

    return new Response(responseStream)
  } catch (error) {
    console.error("Error in chat route:", error)
    return new Response(
      JSON.stringify({
        error: "Failed to generate response",
        details: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
        },
      },
    )
  }
}
