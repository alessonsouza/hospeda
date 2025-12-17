import { createServerFn } from "@tanstack/react-start"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

export const getTenantSettings = createServerFn({ method: "GET" })
  .inputValidator((data: { tenantId: string }) => data)
  .handler(async ({ data }) => {
    const tenant = await prisma.tenant.findUnique({
      where: { id: data.tenantId },
    })

    return tenant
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

    const tenant = await prisma.tenant.update({
      where: { id: tenantId },
      data: updateData,
    })

    return { tenant }
  })
