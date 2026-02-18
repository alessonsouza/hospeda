import { pgTable, varchar, timestamp, text, integer, uniqueIndex, index, foreignKey, doublePrecision, boolean, primaryKey } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const tenant = pgTable("Tenant", {
	id: text().primaryKey().notNull(),
	name: text().notNull(),
	slug: text().notNull(),
	customDomain: text(),
	logo: text(),
	primaryColor: text().default('#10b981').notNull(),
	ownerName: text().notNull(),
	ownerEmail: text().notNull(),
	ownerPhone: text(),
	pixKey: text(),
	pixKeyType: text(),
	plan: text().default('basic').notNull(),
	status: text().default('active').notNull(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
}, (table) => [
	uniqueIndex("Tenant_customDomain_key").using("btree", table.customDomain.asc().nullsLast().op("text_ops")),
	uniqueIndex("Tenant_slug_key").using("btree", table.slug.asc().nullsLast().op("text_ops")),
]);

export const property = pgTable("Property", {
	id: text().primaryKey().notNull(),
	tenantId: text().notNull(),
	name: text().notNull(),
	slug: text().notNull(),
	description: text().notNull(),
	shortDescription: text(),
	address: text().notNull(),
	city: text().notNull(),
	state: text().notNull(),
	zipCode: text(),
	latitude: doublePrecision(),
	longitude: doublePrecision(),
	maxGuests: integer().notNull(),
	bedrooms: integer().notNull(),
	beds: integer().notNull(),
	bathrooms: integer().notNull(),
	basePrice: integer().notNull(),
	cleaningFee: integer().default(0).notNull(),
	extraGuestFee: integer().default(0).notNull(),
	minGuestsForFee: integer().default(2).notNull(),
	minNights: integer().default(1).notNull(),
	maxNights: integer().default(30).notNull(),
	checkInTime: text().default('14:00').notNull(),
	checkOutTime: text().default('11:00').notNull(),
	advanceNotice: integer().default(1).notNull(),
	isActive: boolean().default(true).notNull(),
	isPublished: boolean().default(false).notNull(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
}, (table) => [
	index("Property_tenantId_idx").using("btree", table.tenantId.asc().nullsLast().op("text_ops")),
	uniqueIndex("Property_tenantId_slug_key").using("btree", table.tenantId.asc().nullsLast().op("text_ops"), table.slug.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenant.id],
			name: "Property_tenantId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
]);

export const propertyImage = pgTable("PropertyImage", {
	id: text().primaryKey().notNull(),
	propertyId: text().notNull(),
	url: text().notNull(),
	alt: text(),
	order: integer().default(0).notNull(),
	isCover: boolean().default(false).notNull(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
}, (table) => [
	index("PropertyImage_propertyId_idx").using("btree", table.propertyId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.propertyId],
			foreignColumns: [property.id],
			name: "PropertyImage_propertyId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
]);

export const amenity = pgTable("Amenity", {
	id: text().primaryKey().notNull(),
	tenantId: text().notNull(),
	name: text().notNull(),
	icon: text(),
	category: text(),
}, (table) => [
	index("Amenity_tenantId_idx").using("btree", table.tenantId.asc().nullsLast().op("text_ops")),
	uniqueIndex("Amenity_tenantId_name_key").using("btree", table.tenantId.asc().nullsLast().op("text_ops"), table.name.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenant.id],
			name: "Amenity_tenantId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
]);

export const seasonPrice = pgTable("SeasonPrice", {
	id: text().primaryKey().notNull(),
	propertyId: text().notNull(),
	name: text().notNull(),
	startDate: timestamp({ precision: 3, mode: 'string' }).notNull(),
	endDate: timestamp({ precision: 3, mode: 'string' }).notNull(),
	price: integer().notNull(),
	minNights: integer(),
}, (table) => [
	index("SeasonPrice_propertyId_idx").using("btree", table.propertyId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.propertyId],
			foreignColumns: [property.id],
			name: "SeasonPrice_propertyId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
]);

export const blockedDate = pgTable("BlockedDate", {
	id: text().primaryKey().notNull(),
	propertyId: text().notNull(),
	startDate: timestamp({ precision: 3, mode: 'string' }).notNull(),
	endDate: timestamp({ precision: 3, mode: 'string' }).notNull(),
	reason: text(),
}, (table) => [
	index("BlockedDate_propertyId_idx").using("btree", table.propertyId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.propertyId],
			foreignColumns: [property.id],
			name: "BlockedDate_propertyId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
]);

export const booking = pgTable("Booking", {
	id: text().primaryKey().notNull(),
	tenantId: text().notNull(),
	propertyId: text().notNull(),
	userId: text(),
	guestName: text().notNull(),
	guestEmail: text().notNull(),
	guestPhone: text().notNull(),
	guestDocument: text(),
	checkIn: timestamp({ precision: 3, mode: 'string' }).notNull(),
	checkOut: timestamp({ precision: 3, mode: 'string' }).notNull(),
	nights: integer().notNull(),
	guests: integer().notNull(),
	nightlyRate: integer().notNull(),
	subtotal: integer().notNull(),
	cleaningFee: integer().notNull(),
	extraGuestFee: integer().notNull(),
	discount: integer().default(0).notNull(),
	total: integer().notNull(),
	status: text().default('pending').notNull(),
	paymentMethod: text(),
	paymentStatus: text().default('pending').notNull(),
	paymentId: text(),
	paidAt: timestamp({ precision: 3, mode: 'string' }),
	notes: text(),
	internalNotes: text(),
	cancelledAt: timestamp({ precision: 3, mode: 'string' }),
	cancellationReason: text(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
}, (table) => [
	index("Booking_checkIn_checkOut_idx").using("btree", table.checkIn.asc().nullsLast().op("timestamp_ops"), table.checkOut.asc().nullsLast().op("timestamp_ops")),
	index("Booking_propertyId_idx").using("btree", table.propertyId.asc().nullsLast().op("text_ops")),
	index("Booking_status_idx").using("btree", table.status.asc().nullsLast().op("text_ops")),
	index("Booking_tenantId_idx").using("btree", table.tenantId.asc().nullsLast().op("text_ops")),
	index("Booking_userId_idx").using("btree", table.userId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenant.id],
			name: "Booking_tenantId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
	foreignKey({
			columns: [table.propertyId],
			foreignColumns: [property.id],
			name: "Booking_propertyId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "Booking_userId_fkey"
		}).onUpdate("cascade").onDelete("set null"),
]);

export const user = pgTable("User", {
	id: text().primaryKey().notNull(),
	tenantId: text(),
	email: text().notNull(),
	name: text().notNull(),
	phone: text(),
	role: text().default('guest').notNull(),
	image: text(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
	emailVerified: boolean().default(false).notNull(),
}, (table) => [
	index("User_email_idx").using("btree", table.email.asc().nullsLast().op("text_ops")),
	uniqueIndex("User_tenantId_email_key").using("btree", table.tenantId.asc().nullsLast().op("text_ops"), table.email.asc().nullsLast().op("text_ops")),
	index("User_tenantId_idx").using("btree", table.tenantId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenant.id],
			name: "User_tenantId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
]);

export const session = pgTable("Session", {
	id: text().primaryKey().notNull(),
	userId: text().notNull(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	expiresAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
	ipAddress: text(),
	token: text().notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
	userAgent: text(),
}, (table) => [
	uniqueIndex("Session_token_key").using("btree", table.token.asc().nullsLast().op("text_ops")),
	index("Session_userId_idx").using("btree", table.userId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "Session_userId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
]);

export const account = pgTable("Account", {
	id: text().primaryKey().notNull(),
	userId: text().notNull(),
	scope: text(),
	accessToken: text(),
	accessTokenExpiresAt: timestamp({ precision: 3, mode: 'string' }),
	accountId: text().notNull(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	idToken: text(),
	password: text(),
	providerId: text().notNull(),
	refreshToken: text(),
	refreshTokenExpiresAt: timestamp({ precision: 3, mode: 'string' }),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
}, (table) => [
	index("Account_userId_idx").using("btree", table.userId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "Account_userId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
]);

export const verification = pgTable("Verification", {
	id: text().primaryKey().notNull(),
	identifier: text().notNull(),
	value: text().notNull(),
	expiresAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
}, (table) => [
	index("Verification_identifier_idx").using("btree", table.identifier.asc().nullsLast().op("text_ops")),
]);

export const propertyAmenity = pgTable("PropertyAmenity", {
	propertyId: text().notNull(),
	amenityId: text().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.propertyId],
			foreignColumns: [property.id],
			name: "PropertyAmenity_propertyId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
	foreignKey({
			columns: [table.amenityId],
			foreignColumns: [amenity.id],
			name: "PropertyAmenity_amenityId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
	primaryKey({ columns: [table.propertyId, table.amenityId], name: "PropertyAmenity_pkey"}),
]);

// Extra Services - experiências adicionais oferecidas por tenant (catálogo geral)
export const extraService = pgTable("ExtraService", {
	id: text().primaryKey().notNull(),
	tenantId: text().notNull(),
	name: text().notNull(),
	description: text(),
	price: integer(), // null para serviços sob consulta
	priceType: text().default('fixed').notNull(), // 'fixed', 'variable', 'quote'
	icon: text(), // emoji ou nome do ícone
	image: text(), // URL da imagem opcional
	category: text().default('other').notNull(), // 'food', 'celebration', 'decoration', 'convenience', 'other'
	isActive: boolean().default(true).notNull(),
	order: integer().default(0).notNull(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp({ precision: 3, mode: 'string' }).notNull(),
}, (table) => [
	index("ExtraService_tenantId_idx").using("btree", table.tenantId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenant.id],
			name: "ExtraService_tenantId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
]);

// Relação N:N entre propriedades e serviços extras
export const propertyExtraService = pgTable("PropertyExtraService", {
	propertyId: text().notNull(),
	extraServiceId: text().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.propertyId],
			foreignColumns: [property.id],
			name: "PropertyExtraService_propertyId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
	foreignKey({
			columns: [table.extraServiceId],
			foreignColumns: [extraService.id],
			name: "PropertyExtraService_extraServiceId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
	primaryKey({ columns: [table.propertyId, table.extraServiceId], name: "PropertyExtraService_pkey"}),
]);

// Relação entre reservas e serviços extras
export const bookingExtraService = pgTable("BookingExtraService", {
	id: text().primaryKey().notNull(),
	bookingId: text().notNull(),
	extraServiceId: text().notNull(),
	quantity: integer().default(1).notNull(),
	priceAtBooking: integer().notNull(), // preço no momento da reserva
	notes: text(), // observações do cliente
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
}, (table) => [
	index("BookingExtraService_bookingId_idx").using("btree", table.bookingId.asc().nullsLast().op("text_ops")),
	index("BookingExtraService_extraServiceId_idx").using("btree", table.extraServiceId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.bookingId],
			foreignColumns: [booking.id],
			name: "BookingExtraService_bookingId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
	foreignKey({
			columns: [table.extraServiceId],
			foreignColumns: [extraService.id],
			name: "BookingExtraService_extraServiceId_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
]);
