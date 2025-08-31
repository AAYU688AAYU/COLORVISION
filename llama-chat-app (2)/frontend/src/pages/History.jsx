"use client"

import { useEffect, useState } from "react"
import { apiHistory } from "../api"

export default function History() {
  const [items, setItems] = useState([])
  const [error, setError] = useState("")

  useEffect(() => {
    apiHistory()
      .then(setItems)
      .catch((e) => setError(String(e.message || e)))
  }, [])

  return (
    <section className="card">
      <h2 className="text-xl font-semibold text-gray-900">Prediction History</h2>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      <div className="mt-4 grid gap-3">
        {items.length === 0 && !error && <p className="text-gray-600">No history yet.</p>}
        {items.map((it) => (
          <div key={it.id} className="p-4 rounded-md border border-gray-200 bg-white">
            <p className="text-gray-800">
              <span className="font-medium">Disorder:</span> {it.disorder} {it.subtype ? `(${it.subtype})` : ""}
            </p>
            <p className="text-gray-700 text-sm">
              Confidence: {(it.confidence * 100).toFixed(1)}% — {new Date(it.created_at).toLocaleString()}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
