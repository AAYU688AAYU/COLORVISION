"use client"

import { useState } from "react"
import { createItem } from "../api"

export default function ItemForm({ onCreated }) {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const submit = async (e) => {
    e.preventDefault()
    if (!name.trim()) {
      setError("Name is required")
      return
    }
    setError(null)
    setLoading(true)
    try {
      await createItem({ name, description })
      setName("")
      setDescription("")
      onCreated?.()
    } catch (err) {
      setError("Failed to create item")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} className="card space-y-3">
      <div>
        <label className="block text-sm font-medium text-gray-700">Name</label>
        <input className="input mt-1" placeholder="Item name" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Description</label>
        <textarea
          className="input mt-1"
          placeholder="Optional description"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex justify-end">
        <button className="btn" disabled={loading} type="submit">
          {loading ? "Saving..." : "Add Item"}
        </button>
      </div>
    </form>
  )
}
