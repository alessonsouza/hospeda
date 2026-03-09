import { db, tenant, user, account } from "./index"
import { eq } from "drizzle-orm"
import { createId } from "@paralleldrive/cuid2"
import { auth } from "../lib/auth"

async function main() {
  console.log("Running production seed...")

  // Check if tenant already exists
  const existingTenants = await db.select().from(tenant).limit(1)
  if (existingTenants.length > 0) {
    console.log("Tenant already exists, skipping seed.")

    // Check if admin user exists
    const existingAdmin = await db.select().from(user).where(eq(user.email, "admin@hospeda.com")).limit(1)
    if (existingAdmin.length > 0) {
      console.log("Admin user already exists, skipping.")
      process.exit(0)
    }

    // Create admin user via better-auth API
    console.log("Creating admin user...")
    const result = await auth.api.signUpEmail({
      body: {
        email: "admin@hospeda.com",
        password: "admin123",
        name: "Admin",
      },
    })

    await db.update(user)
      .set({ role: "owner", tenantId: existingTenants[0].id })
      .where(eq(user.id, result.user.id))

    console.log("Admin created: admin@hospeda.com / admin123")
    process.exit(0)
  }

  // Create tenant
  const now = new Date().toISOString()
  const tenantId = createId()

  await db.insert(tenant).values({
    id: tenantId,
    name: "Cabana do Joao",
    slug: "cabana-do-joao",
    ownerName: "Joao Silva",
    ownerEmail: "joao@exemplo.com",
    ownerPhone: "(11) 99999-9999",
    primaryColor: "#10b981",
    pixKey: "joao@exemplo.com",
    pixKeyType: "email",
    plan: "basic",
    status: "active",
    createdAt: now,
    updatedAt: now,
  })

  console.log("Tenant created: Cabana do Joao")

  // Create admin user via better-auth API (proper password hash)
  const result = await auth.api.signUpEmail({
    body: {
      email: "admin@hospeda.com",
      password: "admin123",
      name: "Admin",
    },
  })

  await db.update(user)
    .set({ role: "owner", tenantId })
    .where(eq(user.id, result.user.id))

  console.log("Admin created: admin@hospeda.com / admin123")
  process.exit(0)
}

main().catch((e) => {
  console.error("Seed failed:", e)
  process.exit(1)
})
