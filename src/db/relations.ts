import { relations } from "drizzle-orm"
import { tenant, property, propertyImage, amenity, seasonPrice, blockedDate, booking, user, session, account, propertyAmenity, extraService, propertyExtraService, bookingExtraService } from "./schema"

export const propertyRelations = relations(property, ({one, many}) => ({
	tenant: one(tenant, {
		fields: [property.tenantId],
		references: [tenant.id]
	}),
	propertyImages: many(propertyImage),
	seasonPrices: many(seasonPrice),
	blockedDates: many(blockedDate),
	bookings: many(booking),
	propertyAmenities: many(propertyAmenity),
	propertyExtraServices: many(propertyExtraService),
}));

export const tenantRelations = relations(tenant, ({many}) => ({
	properties: many(property),
	amenities: many(amenity),
	extraServices: many(extraService),
	bookings: many(booking),
	users: many(user),
}));

export const propertyImageRelations = relations(propertyImage, ({one}) => ({
	property: one(property, {
		fields: [propertyImage.propertyId],
		references: [property.id]
	}),
}));

export const amenityRelations = relations(amenity, ({one, many}) => ({
	tenant: one(tenant, {
		fields: [amenity.tenantId],
		references: [tenant.id]
	}),
	propertyAmenities: many(propertyAmenity),
}));

export const seasonPriceRelations = relations(seasonPrice, ({one}) => ({
	property: one(property, {
		fields: [seasonPrice.propertyId],
		references: [property.id]
	}),
}));

export const blockedDateRelations = relations(blockedDate, ({one}) => ({
	property: one(property, {
		fields: [blockedDate.propertyId],
		references: [property.id]
	}),
}));

export const bookingRelations = relations(booking, ({one, many}) => ({
	tenant: one(tenant, {
		fields: [booking.tenantId],
		references: [tenant.id]
	}),
	property: one(property, {
		fields: [booking.propertyId],
		references: [property.id]
	}),
	user: one(user, {
		fields: [booking.userId],
		references: [user.id]
	}),
	extraServices: many(bookingExtraService),
}));

export const userRelations = relations(user, ({one, many}) => ({
	bookings: many(booking),
	tenant: one(tenant, {
		fields: [user.tenantId],
		references: [tenant.id]
	}),
	sessions: many(session),
	accounts: many(account),
}));

export const sessionRelations = relations(session, ({one}) => ({
	user: one(user, {
		fields: [session.userId],
		references: [user.id]
	}),
}));

export const accountRelations = relations(account, ({one}) => ({
	user: one(user, {
		fields: [account.userId],
		references: [user.id]
	}),
}));

export const propertyAmenityRelations = relations(propertyAmenity, ({one}) => ({
	property: one(property, {
		fields: [propertyAmenity.propertyId],
		references: [property.id]
	}),
	amenity: one(amenity, {
		fields: [propertyAmenity.amenityId],
		references: [amenity.id]
	}),
}));

export const extraServiceRelations = relations(extraService, ({one, many}) => ({
	tenant: one(tenant, {
		fields: [extraService.tenantId],
		references: [tenant.id]
	}),
	propertyExtraServices: many(propertyExtraService),
	bookingExtraServices: many(bookingExtraService),
}));

export const propertyExtraServiceRelations = relations(propertyExtraService, ({one}) => ({
	property: one(property, {
		fields: [propertyExtraService.propertyId],
		references: [property.id]
	}),
	extraService: one(extraService, {
		fields: [propertyExtraService.extraServiceId],
		references: [extraService.id]
	}),
}));

export const bookingExtraServiceRelations = relations(bookingExtraService, ({one}) => ({
	booking: one(booking, {
		fields: [bookingExtraService.bookingId],
		references: [booking.id]
	}),
	extraService: one(extraService, {
		fields: [bookingExtraService.extraServiceId],
		references: [extraService.id]
	}),
}));