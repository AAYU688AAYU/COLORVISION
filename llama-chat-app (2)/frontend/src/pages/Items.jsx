"use client"

import { useEffect, useState } from "react"
import { getItems, deleteItem } from "../api"
import ItemForm from "../components/ItemForm"

export default function Items() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = async () => {
    try {
      setLoading(true)
      const data = await getItems()
      setItems(data)
    } catch (err) {
      setError("Failed to load items")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const onDelete = async (id) => {
    const confirmed = confirm("Delete this item?")
    if (!confirmed) return
    try {
      await deleteItem(id)
      await load()
    } catch (err) {
      alert("Delete failed")
    }
  }

  return (
    <section className="space-y-6">
      <h1 className="text-balance text-xl font-semibold text-gray-900">Items</h1>
      <ItemForm onCreated={load} />
      <div className="card overflow-x-auto">
        {loading ? (
          <p className="text-sm text-gray-600">Loading…</p>
        ) : error ? (
          <p className="text-sm text-red-600">{error}</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-gray-600">No items yet. Add your first one!</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th className="w-24">ID</th>
                <th>Name</th>
                <th>Description</th>
                <th className="w-40">Created</th>
                <th className="w-24">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id}>
                  <td>{it.id}</td>
                  <td className="font-medium">{it.name}</td>
                  <td className="text-gray-600">{it.description}</td>
                  <td>{new Date(it.created_at).toLocaleString()}</td>
                  <td>
                    <button className="text-sm text-red-600" onClick={() => onDelete(it.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  )
}
