import { createServerFn } from "@tanstack/react-start"
import { db, tenant } from "@/db"
import { eq } from "drizzle-orm"
import { z } from "zod"

export const getTenantSettings = createServerFn({ method: "GET" })
  .inputValidator((data: { tenantId: string }) => data)
  .handler(async ({ data }) => {
    const result = await db.query.tenant.findFirst({
      where: eq(tenant.id, data.tenantId),
    })

    return result ?? null
  })

const updateSettingsSchema = z.object({
  tenantId: z.string(),
  name: z.string().min(2).optional(),
  logo: z.string().optional().nullable(),
  primaryColor: z.string().optional(),
  ownerName: z.string().min(2).optional(),
  ownerEmail: z.string().email().optional(),
  ownerPhone: z.string().optional().nullable(),
  pixKey: z.string().optional().nullable(),
  pixKeyType: z.enum(["cpf", "cnpj", "email", "phone", "random"]).optional().nullable(),
})

export const updateTenantSettings = createServerFn({ method: "POST" })
  .inputValidator((data: z.infer<typeof updateSettingsSchema>) => updateSettingsSchema.parse(data))
  .handler(async ({ data }) => {
    const { tenantId, ...updateData } = data

    const [updatedTenant] = await db
      .update(tenant)
      .set({
        ...updateData,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(tenant.id, tenantId))
      .returning()

    return { tenant: updatedTenant }
  })
