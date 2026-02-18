import { createServerFn } from "@tanstack/react-start"
import { db, user, account } from "@/db"
import { eq, and } from "drizzle-orm"
import { z } from "zod"
import { generateId } from "@/lib/utils"
import { auth } from "@/lib/auth"

export const getTenantUsers = createServerFn({ method: "GET" })
  .inputValidator((data: { tenantId: string }) => data)
  .handler(async ({ data }) => {
    const users = await db.query.user.findMany({
      where: eq(user.tenantId, data.tenantId),
      orderBy: (user, { desc }) => [desc(user.createdAt)],
    })

    return users
  })

export const getUserById = createServerFn({ method: "GET" })
  .inputValidator((data: { userId: string; tenantId: string }) => data)
  .handler(async ({ data }) => {
    const result = await db.query.user.findFirst({
      where: and(
        eq(user.id, data.userId),
        eq(user.tenantId, data.tenantId)
      ),
    })

    return result ?? null
  })

const createStaffSchema = z.object({
  tenantId: z.string(),
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  email: z.string().email("Email invalido"),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
  phone: z.string().optional().nullable(),
})

export const createStaffUser = createServerFn({ method: "POST" })
  .inputValidator((data: z.infer<typeof createStaffSchema>) => createStaffSchema.parse(data))
  .handler(async ({ data }) => {
    const { tenantId, name, email, password, phone } = data

    // Check if email already exists in this tenant
    const existingUser = await db.query.user.findFirst({
      where: and(
        eq(user.email, email),
        eq(user.tenantId, tenantId)
      ),
    })

    if (existingUser) {
      throw new Error("Este email ja esta em uso neste tenant")
    }

    // Create user using better-auth API
    const signupResult = await auth.api.signUpEmail({
      body: {
        name,
        email,
        password,
      },
    })

    if (!signupResult || !signupResult.user) {
      throw new Error("Erro ao criar usuario")
    }

    const now = new Date().toISOString()

    // Update user with tenantId and role
    const [newUser] = await db
      .update(user)
      .set({
        tenantId,
        role: "staff",
        phone: phone || null,
        updatedAt: now,
      })
      .where(eq(user.id, signupResult.user.id))
      .returning()

    return { user: newUser }
  })

const updateUserSchema = z.object({
  userId: z.string(),
  tenantId: z.string(),
  name: z.string().min(2).optional(),
  phone: z.string().optional().nullable(),
})

export const updateUser = createServerFn({ method: "POST" })
  .inputValidator((data: z.infer<typeof updateUserSchema>) => updateUserSchema.parse(data))
  .handler(async ({ data }) => {
    const { userId, tenantId, ...updateData } = data

    // Verify user belongs to tenant
    const existingUser = await db.query.user.findFirst({
      where: and(
        eq(user.id, userId),
        eq(user.tenantId, tenantId)
      ),
    })

    if (!existingUser) {
      throw new Error("Usuario nao encontrado")
    }

    // Don't allow changing owner role
    if (existingUser.role === "owner") {
      throw new Error("Nao e possivel editar o proprietario por esta interface")
    }

    const [updatedUser] = await db
      .update(user)
      .set({
        ...updateData,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(user.id, userId))
      .returning()

    return { user: updatedUser }
  })

export const deleteUser = createServerFn({ method: "POST" })
  .inputValidator((data: { userId: string; tenantId: string }) => data)
  .handler(async ({ data }) => {
    const { userId, tenantId } = data

    // Verify user belongs to tenant
    const existingUser = await db.query.user.findFirst({
      where: and(
        eq(user.id, userId),
        eq(user.tenantId, tenantId)
      ),
    })

    if (!existingUser) {
      throw new Error("Usuario nao encontrado")
    }

    // Don't allow deleting owner
    if (existingUser.role === "owner") {
      throw new Error("Nao e possivel remover o proprietario")
    }

    // Delete user (will cascade to sessions and accounts)
    await db.delete(user).where(eq(user.id, userId))

    return { success: true }
  })
