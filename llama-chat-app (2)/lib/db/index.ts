import { drizzle } from "drizzle-orm/neon-http"
import { neon } from "@neondatabase/serverless"
import * as schema from "./schema"

// Check if DATABASE_URL is defined
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL environment variable is not defined")
}

// Use a try-catch block to handle connection errors
try {
  const sql = neon(process.env.DATABASE_URL!)
  const db = drizzle(sql, { schema })
  export { db }
} catch (error) {
  console.error("Failed to initialize database connection:", error)
  // Provide a fallback db object that will throw clear errors when used
  const db = new Proxy({} as any, {
    get() {
      throw new Error("Database connection failed. Please check your DATABASE_URL environment variable.")
    },
  })
  export { db }
}
