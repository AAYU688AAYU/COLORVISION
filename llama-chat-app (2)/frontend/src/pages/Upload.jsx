"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { apiPredict } from "../api"

export default function Upload() {
  const [file, setFile] = useState(null)
  const [modality, setModality] = useState("FUNDUS")
  const [notes, setNotes] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const navigate = useNavigate()

  async function onSubmit(e) {
    e.preventDefault()
    if (!file) return
    setLoading(true)
    setError("")
    try {
      const res = await apiPredict(file, modality, notes)
      navigate("/results", { state: res })
    } catch (e) {
      setError(String(e.message || e))
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="card">
      <h2 className="text-xl font-semibold text-gray-900">Upload for Prediction</h2>
      <form onSubmit={onSubmit} className="mt-4 grid gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">File</label>
          <input
            type="file"
            accept="image/*,.pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="input mt-1"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Modality</label>
          <select value={modality} onChange={(e) => setModality(e.target.value)} className="input mt-1">
            <option value="FUNDUS">Fundus</option>
            <option value="ERG">ERG</option>
            <option value="OCT">OCT</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Notes</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="input mt-1" rows={3} />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button disabled={loading} className="btn">
          {loading ? "Running..." : "Predict"}
        </button>
      </form>
    </section>
  )
}
