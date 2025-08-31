const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"

async function request(path, opts = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
    ...opts,
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || `Request failed: ${res.status}`)
  }
  if (res.status === 204) return null
  return res.json()
}

export async function getHealth() {
  return request("/api/health/")
}

export async function getItems() {
  return request("/api/items/")
}

export async function createItem(payload) {
  return request("/api/items/", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export async function deleteItem(id) {
  return request(`/api/items/${id}/`, {
    method: "DELETE",
  })
}

export async function updateItem(id, payload) {
  return request(`/api/items/${id}/`, {
    method: "PUT",
    body: JSON.stringify(payload),
  })
}

export async function apiPredict(file, modality = "FUNDUS", notes = "") {
  const fd = new FormData()
  fd.append("file", file)
  fd.append("modality", modality)
  fd.append("notes", notes)
  const res = await fetch(`${BASE_URL}/api/predict/`, { method: "POST", body: fd })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function apiTrain({ data_dir, epochs = 3 } = {}) {
  return request("/api/train/", {
    method: "POST",
    body: JSON.stringify({ data_dir, epochs }),
  })
}

export async function apiHistory() {
  return request("/api/history/")
}
