import { createServerFn } from "@tanstack/react-start"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

export const getProperties = createServerFn({ method: "GET" })
  .inputValidator((data: { tenantId: string }) => data)
  .handler(async ({ data }) => {
    const properties = await prisma.property.findMany({
      where: { tenantId: data.tenantId },
      include: {
        images: {
          take: 1,
          orderBy: { order: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    return properties
  })

export const getPropertyById = createServerFn({ method: "GET" })
  .inputValidator((data: { propertyId: string }) => data)
  .handler(async ({ data }) => {
    const property = await prisma.property.findUnique({
      where: { id: data.propertyId },
      include: {
        images: {
          orderBy: { order: "asc" },
        },
        amenities: {
          include: {
            amenity: true,
          },
        },
        seasonPrices: {
          orderBy: { startDate: "asc" },
        },
        blockedDates: {
          orderBy: { startDate: "asc" },
        },
      },
    })

    return property
  })

const createPropertySchema = z.object({
  tenantId: z.string(),
  name: z.string().min(2),
  slug: z.string().min(2),
  description: z.string().min(10),
  shortDescription: z.string().optional(),
  city: z.string().min(2),
  state: z.string().min(2),
  maxGuests: z.number().min(1),
  bedrooms: z.number().min(0),
  beds: z.number().min(0),
  bathrooms: z.number().min(0),
  basePrice: z.number().min(0),
})

export const createProperty = createServerFn({ method: "POST" })
  .inputValidator((data: z.infer<typeof createPropertySchema>) => createPropertySchema.parse(data))
  .handler(async ({ data }) => {
    const existingProperty = await prisma.property.findFirst({
      where: {
        tenantId: data.tenantId,
        slug: data.slug,
      },
    })

    if (existingProperty) {
      return { error: "Uma propriedade com este slug já existe" }
    }

    const property = await prisma.property.create({
      data: {
        tenantId: data.tenantId,
        name: data.name,
        slug: data.slug,
        description: data.description,
        shortDescription: data.shortDescription || null,
        city: data.city,
        state: data.state,
        maxGuests: data.maxGuests,
        bedrooms: data.bedrooms,
        beds: data.beds,
        bathrooms: data.bathrooms,
        basePrice: data.basePrice,
        address: "",
        cleaningFee: 0,
        extraGuestFee: 0,
        minGuestsForFee: data.maxGuests,
        minNights: 1,
        maxNights: 30,
        checkInTime: "14:00",
        checkOutTime: "11:00",
        isPublished: false,
      },
    })

    return { property }
  })

const updatePropertySchema = z.object({
  propertyId: z.string(),
  name: z.string().min(2).optional(),
  slug: z.string().min(2).optional(),
  description: z.string().min(10).optional(),
  shortDescription: z.string().optional().nullable(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zipCode: z.string().optional().nullable(),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
  maxGuests: z.number().min(1).optional(),
  bedrooms: z.number().min(0).optional(),
  beds: z.number().min(0).optional(),
  bathrooms: z.number().min(0).optional(),
  basePrice: z.number().min(0).optional(),
  cleaningFee: z.number().min(0).optional(),
  extraGuestFee: z.number().min(0).optional(),
  minGuestsForFee: z.number().min(1).optional(),
  minNights: z.number().min(1).optional(),
  maxNights: z.number().min(1).optional(),
  checkInTime: z.string().optional(),
  checkOutTime: z.string().optional(),
  advanceNotice: z.number().min(0).optional(),
  isPublished: z.boolean().optional(),
})

export const updateProperty = createServerFn({ method: "POST" })
  .inputValidator((data: z.infer<typeof updatePropertySchema>) => updatePropertySchema.parse(data))
  .handler(async ({ data }) => {
    const { propertyId, ...updateData } = data

    const property = await prisma.property.update({
      where: { id: propertyId },
      data: updateData,
    })

    return { property }
  })

export const deleteProperty = createServerFn({ method: "POST" })
  .inputValidator((data: { propertyId: string }) => data)
  .handler(async ({ data }) => {
    await prisma.property.delete({
      where: { id: data.propertyId },
    })

    return { success: true }
  })

export const togglePropertyPublish = createServerFn({ method: "POST" })
  .inputValidator((data: { propertyId: string; isPublished: boolean }) => data)
  .handler(async ({ data }) => {
    const property = await prisma.property.update({
      where: { id: data.propertyId },
      data: { isPublished: data.isPublished },
    })

    return { property }
  })

export const getAmenities = createServerFn({ method: "GET" })
  .handler(async () => {
    const amenities = await prisma.amenity.findMany({
      orderBy: { category: "asc" },
    })

    return amenities
  })

export const updatePropertyAmenities = createServerFn({ method: "POST" })
  .inputValidator((data: { propertyId: string; amenityIds: string[] }) => data)
  .handler(async ({ data }) => {
    await prisma.propertyAmenity.deleteMany({
      where: { propertyId: data.propertyId },
    })

    await prisma.propertyAmenity.createMany({
      data: data.amenityIds.map((amenityId) => ({
        propertyId: data.propertyId,
        amenityId,
      })),
    })

    return { success: true }
  })
