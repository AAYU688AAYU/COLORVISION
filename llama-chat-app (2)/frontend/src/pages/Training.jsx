"use client"

import { useMemo, useState } from "react"
import { apiTrain } from "../api"
import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts"

export default function Training() {
  const [epochs, setEpochs] = useState(3)
  const [dataDir, setDataDir] = useState("")
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function onTrain(e) {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const out = await apiTrain({ data_dir: dataDir || undefined, epochs })
      setRes(out)
    } catch (e) {
      setError(String(e.message || e))
    } finally {
      setLoading(false)
    }
  }

  const chartData = useMemo(() => {
    if (!res?.history?.accuracy) return []
    return res.history.accuracy.map((v, i) => ({
      epoch: i + 1,
      accuracy: Number(v),
      val_accuracy: Number(res.history.val_accuracy?.[i] ?? null),
      loss: Number(res.history.loss?.[i] ?? null),
      val_loss: Number(res.history.val_loss?.[i] ?? null),
    }))
  }, [res])

  return (
    <section className="card">
      <h2 className="text-xl font-semibold text-gray-900">Training Dashboard</h2>
      <form onSubmit={onTrain} className="mt-4 grid sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-700">Dataset Directory</label>
          <input
            value={dataDir}
            onChange={(e) => setDataDir(e.target.value)}
            placeholder="backend/datasets"
            className="input mt-1"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Epochs</label>
          <input
            type="number"
            min={1}
            max={50}
            value={epochs}
            onChange={(e) => setEpochs(Number(e.target.value))}
            className="input mt-1"
          />
        </div>
        <div className="sm:col-span-3">
          <button disabled={loading} className="btn">
            {loading ? "Training..." : "Start Training"}
          </button>
        </div>
      </form>

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      {res && (
        <div className="mt-8">
          <p className="text-gray-700">
            Train acc: <span className="font-medium">{(res.train_accuracy * 100).toFixed(1)}%</span> — Val acc:{" "}
            <span className="font-medium">{(res.val_accuracy * 100).toFixed(1)}%</span>
          </p>
          <div className="h-72 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid stroke="#eee" strokeDasharray="5 5" />
                <XAxis dataKey="epoch" />
                <YAxis domain={[0, 1]} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="accuracy" stroke="#2563eb" dot={false} />
                <Line type="monotone" dataKey="val_accuracy" stroke="#16a34a" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-sm text-gray-600">Model saved to: {res.model_path}</p>
        </div>
      )}
    </section>
  )
}
