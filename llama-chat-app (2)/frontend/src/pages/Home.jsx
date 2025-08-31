export default function Home() {
  return (
    <section className="card">
      <h1 className="text-balance text-xl font-semibold text-gray-900">Welcome</h1>
      <p className="mt-2 text-pretty text-sm text-gray-600">
        This is a starter full‑stack app: React + Vite + Tailwind frontend and Django + DRF + PostgreSQL backend. Use
        the navigation to view and manage items.
      </p>
      <ul className="mt-4 list-disc pl-5 text-sm text-gray-700">
        <li>Frontend dev server: http://localhost:5173</li>
        <li>Backend API server: http://localhost:8000</li>
        <li>Health check: http://localhost:8000/api/health/</li>
      </ul>
    </section>
  )
}
