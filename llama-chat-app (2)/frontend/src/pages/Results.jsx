import { useLocation, Link } from "react-router-dom"

export default function Results() {
  const { state } = useLocation()
  const data = state || {}
  return (
    <section className="card">
      <h2 className="text-xl font-semibold text-gray-900">Prediction Result</h2>
      {data?.disorder ? (
        <div className="mt-4">
          <div className="rounded-lg border border-gray-200 p-4 bg-white">
            <p className="text-gray-800">
              <span className="font-medium">Disorder:</span> {data.disorder}
            </p>
            <p className="text-gray-800">
              <span className="font-medium">Subtype:</span> {data.subtype || "—"}
            </p>
            <p className="text-gray-800">
              <span className="font-medium">Confidence:</span> {(data.confidence * 100).toFixed(1)}%
            </p>
            <p className="text-gray-800">
              <span className="font-medium">Modality:</span> {data.modality}
            </p>
            {data.file && (
              <img
                src={data.file || "/placeholder.svg"}
                alt="Uploaded"
                className="mt-3 w-full max-h-80 object-contain rounded"
              />
            )}
          </div>
          <Link to="/upload" className="btn mt-6">
            Analyze another
          </Link>
        </div>
      ) : (
        <p className="mt-4 text-gray-600">No result found. Upload an image first.</p>
      )}
    </section>
  )
}
