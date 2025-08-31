import { Navigate } from "react-router-dom"

export default function ProtectedRoute({ children, requireRole = "doctor" }) {
  // Simple role gate via localStorage for demo purposes
  const role = localStorage.getItem("role") || "patient"
  if (requireRole && role !== requireRole) {
    return <Navigate to="/" replace />
  }
  return children
}
