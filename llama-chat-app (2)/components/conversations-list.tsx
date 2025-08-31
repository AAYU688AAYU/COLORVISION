"use client"

import type React from "react"

import { useRouter } from "next/navigation"
import { MessageSquare, Plus, Trash } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface Conversation {
  id: string
  title: string
  createdAt: string
}

interface ConversationsListProps {
  conversations: Conversation[]
}

export function ConversationsList({ conversations }: ConversationsListProps) {
  const router = useRouter()
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [conversationToDelete, setConversationToDelete] = useState<string | null>(null)

  const handleNewChat = () => {
    router.push("/chat")
  }

  const handleSelectConversation = (id: string) => {
    router.push(`/chat/${id}`)
  }

  const handleDeleteClick = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setConversationToDelete(id)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!conversationToDelete) return

    try {
      await fetch(`/api/conversations/${conversationToDelete}`, {
        method: "DELETE",
      })
      router.refresh()
      setDeleteDialogOpen(false)
      router.push("/chat")
    } catch (error) {
      console.error("Failed to delete conversation:", error)
    }
  }

  return (
    <>
      <div className="space-y-2">
        <Button variant="outline" className="w-full justify-start" onClick={handleNewChat}>
          <Plus className="mr-2 h-4 w-4" />
          New Chat
        </Button>
        <div className="space-y-1">
          {conversations.map((conversation) => (
            <Button
              key={conversation.id}
              variant="ghost"
              className="w-full justify-start text-left font-normal"
              onClick={() => handleSelectConversation(conversation.id)}
            >
              <MessageSquare className="mr-2 h-4 w-4" />
              <span className="truncate">{conversation.title}</span>
              <Button
                variant="ghost"
                size="icon"
                className="ml-auto h-8 w-8 opacity-0 group-hover:opacity-100"
                onClick={(e) => handleDeleteClick(conversation.id, e)}
              >
                <Trash className="h-4 w-4" />
                <span className="sr-only">Delete</span>
              </Button>
            </Button>
          ))}
        </div>
      </div>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Conversation</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this conversation? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteConfirm}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
