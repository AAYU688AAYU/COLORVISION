"use client"

import { useChat } from "ai/react"
import { useAtom } from "jotai"
import { SendHorizontal } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { selectedModelAtom } from "@/lib/atoms"
import { Markdown } from "@/components/markdown"

interface ChatProps {
  conversationId?: string
  initialMessages?: any[]
}

export function Chat({ conversationId, initialMessages = [] }: ChatProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const [selectedModel] = useAtom(selectedModelAtom)
  const { data: session } = useSession()
  const router = useRouter()
  const [currentConversationId, setCurrentConversationId] = useState<string | undefined>(conversationId)

  const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat({
    api: "/api/chat",
    body: {
      model: selectedModel,
      conversationId: currentConversationId,
    },
    initialMessages,
    onResponse: (response) => {
      // The first line of the response contains the conversation ID
      const reader = response.body?.getReader()
      if (!reader) return

      reader.read().then(({ value }) => {
        const text = new TextDecoder().decode(value)
        const firstLine = text.split("\n")[0]
        try {
          const data = JSON.parse(firstLine)
          if (data.conversationId && !currentConversationId) {
            setCurrentConversationId(data.conversationId)
            router.push(`/chat/${data.conversationId}`)
          }
        } catch (e) {
          // Ignore parsing errors
        }
      })
    },
  })

  // Scroll to bottom when messages change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" })
    }
  }, [messages])

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!session && typeof window !== "undefined") {
      router.push("/login")
    }
  }, [session, router])

  if (!session) {
    return (
      <Card className="p-8 flex flex-col items-center justify-center text-center space-y-4">
        <h3 className="font-semibold text-lg">Please log in to continue</h3>
      </Card>
    )
  }

  return (
    <div className="flex flex-col space-y-4">
      {messages.length === 0 ? (
        <Card className="p-8 flex flex-col items-center justify-center text-center space-y-4">
          <h3 className="font-semibold text-lg">Welcome to Llama Chat!</h3>
          <p className="text-muted-foreground">
            Start a conversation with Llama 3.1. You can ask questions, get creative writing, discuss ideas, or get help
            with code.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn("flex items-start gap-4 text-sm", message.role === "user" ? "flex-row-reverse" : "")}
            >
              <Avatar className={cn(message.role === "user" ? "bg-primary" : "bg-muted")}>
                <AvatarFallback>{message.role === "user" ? "U" : "AI"}</AvatarFallback>
                {message.role === "user" ? null : <AvatarImage src="/placeholder.svg?height=40&width=40" />}
              </Avatar>
              <div
                className={cn(
                  "rounded-lg px-4 py-3 max-w-[85%]",
                  message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted",
                )}
              >
                <Markdown content={message.content} />
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      )}
      <form onSubmit={handleSubmit} className="flex items-center space-x-2">
        <Input
          placeholder="Type your message..."
          value={input}
          onChange={handleInputChange}
          disabled={isLoading}
          className="flex-1"
        />
        <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
          <SendHorizontal className="h-4 w-4" />
          <span className="sr-only">Send</span>
        </Button>
      </form>
    </div>
  )
}
