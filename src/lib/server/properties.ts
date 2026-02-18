import { createServerFn } from "@tanstack/react-start"
import { db, property, propertyImage, propertyAmenity, amenity, seasonPrice, blockedDate } from "@/db"
import { eq, and, desc, asc } from "drizzle-orm"
import { z } from "zod"
import { createId } from "@paralleldrive/cuid2"

export const getProperties = createServerFn({ method: "GET" })
  .inputValidator((data: { tenantId: string }) => data)
  .handler(async ({ data }) => {
    const properties = await db.query.property.findMany({
      where: eq(property.tenantId, data.tenantId),
      with: {
        propertyImages: {
          limit: 1,
          orderBy: asc(propertyImage.order),
        },
      },
      orderBy: desc(property.createdAt),
    })

    // Map propertyImages to images for backwards compatibility
    return properties.map(p => ({
      ...p,
      images: p.propertyImages,
    }))
  })

export const getPropertyById = createServerFn({ method: "GET" })
  .inputValidator((data: { propertyId: string }) => data)
  .handler(async ({ data }) => {
    const result = await db.query.property.findFirst({
      where: eq(property.id, data.propertyId),
      with: {
        propertyImages: {
          orderBy: asc(propertyImage.order),
        },
        propertyAmenities: {
          with: {
            amenity: true,
          },
        },
        seasonPrices: {
          orderBy: asc(seasonPrice.startDate),
        },
        blockedDates: {
          orderBy: asc(blockedDate.startDate),
        },
      },
    })

    if (!result) return null

    // Map for backwards compatibility
    return {
      ...result,
      images: result.propertyImages,
      amenities: result.propertyAmenities,
    }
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
    const existingProperty = await db.query.property.findFirst({
      where: and(
        eq(property.tenantId, data.tenantId),
        eq(property.slug, data.slug)
      ),
    })

    if (existingProperty) {
      return { error: "Uma propriedade com este slug já existe" }
    }

    const now = new Date().toISOString()

    const [newProperty] = await db
      .insert(property)
      .values({
        id: createId(),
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
        createdAt: now,
        updatedAt: now,
      })
      .returning()

    return { property: newProperty }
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

    const [updatedProperty] = await db
      .update(property)
      .set({
        ...updateData,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(property.id, propertyId))
      .returning()

    return { property: updatedProperty }
  })

export const deleteProperty = createServerFn({ method: "POST" })
  .inputValidator((data: { propertyId: string }) => data)
  .handler(async ({ data }) => {
    await db.delete(property).where(eq(property.id, data.propertyId))

    return { success: true }
  })

export const togglePropertyPublish = createServerFn({ method: "POST" })
  .inputValidator((data: { propertyId: string; isPublished: boolean }) => data)
  .handler(async ({ data }) => {
    const [updatedProperty] = await db
      .update(property)
      .set({
        isPublished: data.isPublished,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(property.id, data.propertyId))
      .returning()

    return { property: updatedProperty }
  })

export const getAmenities = createServerFn({ method: "GET" })
  .handler(async () => {
    const amenities = await db.query.amenity.findMany({
      orderBy: asc(amenity.category),
    })

    return amenities
  })

export const updatePropertyAmenities = createServerFn({ method: "POST" })
  .inputValidator((data: { propertyId: string; amenityIds: string[] }) => data)
  .handler(async ({ data }) => {
    // Delete existing amenities
    await db.delete(propertyAmenity).where(eq(propertyAmenity.propertyId, data.propertyId))

    // Insert new amenities
    if (data.amenityIds.length > 0) {
      await db.insert(propertyAmenity).values(
        data.amenityIds.map((amenityId) => ({
          propertyId: data.propertyId,
          amenityId,
        }))
      )
    }

    return { success: true }
  })
