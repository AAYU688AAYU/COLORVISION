import { Routes, Route, Link, NavLink } from "react-router-dom"
import Home from "./pages/Home"
import Items from "./pages/Items"
import Upload from "./pages/Upload"
import Results from "./pages/Results"
import History from "./pages/History"
import Training from "./pages/Training"
import ProtectedRoute from "./components/ProtectedRoute"

export default function App() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-gray-200">
        <nav className="container flex items-center justify-between h-14">
          <Link to="/" className="text-balance font-semibold text-gray-900">
            MyApp
          </Link>
          <div className="flex items-center gap-4">
            <NavLink to="/" className={({ isActive }) => `text-sm ${isActive ? "text-blue-600" : "text-gray-600"}`} end>
              Home
            </NavLink>
            <NavLink
              to="/items"
              className={({ isActive }) => `text-sm ${isActive ? "text-blue-600" : "text-gray-600"}`}
            >
              Items
            </NavLink>
            <NavLink
              to="/upload"
              className={({ isActive }) => `text-sm ${isActive ? "text-blue-600" : "text-gray-600"}`}
            >
              Upload
            </NavLink>
            <NavLink
              to="/history"
              className={({ isActive }) => `text-sm ${isActive ? "text-blue-600" : "text-gray-600"}`}
            >
              History
            </NavLink>
            <NavLink
              to="/training"
              className={({ isActive }) => `text-sm ${isActive ? "text-blue-600" : "text-gray-600"}`}
            >
              Training
            </NavLink>
          </div>
        </nav>
      </header>
      <main className="container py-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/items" element={<Items />} />
          <Route path="/upload" element={<Upload />} />
          <Route path="/results" element={<Results />} />
          <Route path="/history" element={<History />} />
          <Route
            path="/training"
            element={
              <ProtectedRoute requireRole="doctor">
                <Training />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
      <footer className="border-t border-gray-200">
        <div className="container py-4 text-center text-xs text-gray-500">© {new Date().getFullYear()} MyApp</div>
      </footer>
    </div>
  )
}
