import { createFileRoute } from "@tanstack/react-router"
import { saveFile, isValidImageType, MAX_FILE_SIZE } from "@/lib/upload"

export const Route = createFileRoute("/api/upload")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const formData = await request.formData()
          const file = formData.get("file") as File | null

          if (!file) {
            return new Response(
              JSON.stringify({ error: "No file provided" }),
              { status: 400, headers: { "Content-Type": "application/json" } }
            )
          }

          // Validate file type
          if (!isValidImageType(file.type)) {
            return new Response(
              JSON.stringify({ error: "Invalid file type. Only images are allowed." }),
              { status: 400, headers: { "Content-Type": "application/json" } }
            )
          }

          // Validate file size
          if (file.size > MAX_FILE_SIZE) {
            return new Response(
              JSON.stringify({ error: "File too large. Maximum size is 5MB." }),
              { status: 400, headers: { "Content-Type": "application/json" } }
            )
          }

          const url = await saveFile(file)

          return new Response(
            JSON.stringify({ url }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        } catch (error) {
          console.error("Upload error:", error)
          return new Response(
            JSON.stringify({ error: "Failed to upload file" }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          )
        }
      },
    },
  },
})
