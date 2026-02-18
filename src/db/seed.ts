import { db, tenant, user, amenity, property, propertyImage, propertyAmenity, seasonPrice, blockedDate, booking, session, account, verification } from "./index"
import { createId } from "@paralleldrive/cuid2"

async function main() {
  console.log("Iniciando seed do banco de dados...")

  // Limpar dados existentes
  await db.delete(booking)
  await db.delete(propertyAmenity)
  await db.delete(propertyImage)
  await db.delete(seasonPrice)
  await db.delete(blockedDate)
  await db.delete(property)
  await db.delete(amenity)
  await db.delete(session)
  await db.delete(account)
  await db.delete(verification)
  await db.delete(user)
  await db.delete(tenant)

  console.log("Dados existentes removidos.")

  // Criar tenant de teste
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

  console.log(`Tenant criado: Cabana do Joao (cabana-do-joao)`)

  // Criar usuario admin do tenant
  const adminUserId = createId()
  await db.insert(user).values({
    id: adminUserId,
    tenantId: tenantId,
    email: "joao@exemplo.com",
    name: "Joao Silva",
    phone: "(11) 99999-9999",
    passwordHash: "123456", // TODO: usar bcrypt em producao
    role: "owner",
    emailVerified: true,
    createdAt: now,
    updatedAt: now,
  })

  console.log(`Usuario admin criado: joao@exemplo.com`)

  // Criar comodidades padrao
  const amenitiesData = [
    { name: "Wi-Fi", icon: "wifi", category: "comfort" },
    { name: "Ar-condicionado", icon: "air-vent", category: "comfort" },
    { name: "Aquecedor", icon: "flame", category: "comfort" },
    { name: "TV", icon: "tv", category: "comfort" },
    { name: "Cozinha completa", icon: "utensils", category: "kitchen" },
    { name: "Geladeira", icon: "refrigerator", category: "kitchen" },
    { name: "Fogao", icon: "flame", category: "kitchen" },
    { name: "Microondas", icon: "microwave", category: "kitchen" },
    { name: "Cafeteira", icon: "coffee", category: "kitchen" },
    { name: "Piscina", icon: "waves", category: "outdoor" },
    { name: "Churrasqueira", icon: "flame", category: "outdoor" },
    { name: "Jardim", icon: "trees", category: "outdoor" },
    { name: "Estacionamento", icon: "car", category: "outdoor" },
    { name: "Vista para montanha", icon: "mountain", category: "outdoor" },
    { name: "Lareira", icon: "flame", category: "comfort" },
    { name: "Banheira", icon: "bath", category: "comfort" },
    { name: "Roupa de cama", icon: "bed", category: "comfort" },
    { name: "Toalhas", icon: "shirt", category: "comfort" },
    { name: "Alarme de incendio", icon: "bell", category: "safety" },
    { name: "Extintor", icon: "fire-extinguisher", category: "safety" },
    { name: "Kit primeiros socorros", icon: "heart-pulse", category: "safety" },
  ]

  const amenities = amenitiesData.map((data) => ({
    id: createId(),
    tenantId: tenantId,
    ...data,
  }))

  await db.insert(amenity).values(amenities)

  console.log(`${amenities.length} comodidades criadas.`)

  // Criar propriedade
  const propertyId = createId()
  await db.insert(property).values({
    id: propertyId,
    tenantId: tenantId,
    name: "Cabana Aconchegante na Serra",
    slug: "cabana-aconchegante",
    description: `Uma cabana rustica e aconchegante localizada no coracao da Serra da Mantiqueira.

Perfeita para casais ou familias pequenas que buscam tranquilidade e contato com a natureza.

A cabana conta com:
- Sala de estar com lareira
- Cozinha completa
- Quarto com cama king size
- Banheiro com banheira
- Varanda com vista para as montanhas
- Churrasqueira externa
- Estacionamento privativo

A regiao oferece diversas trilhas ecologicas, cachoeiras e restaurantes tipicos.

Ideal para quem quer fugir da correria da cidade e recarregar as energias!`,
    shortDescription:
      "Cabana rustica na Serra da Mantiqueira com lareira, banheira e vista para as montanhas.",
    address: "Estrada do Vale, 123",
    city: "Campos do Jordao",
    state: "SP",
    zipCode: "12460-000",
    latitude: -22.7396,
    longitude: -45.5913,
    maxGuests: 4,
    bedrooms: 1,
    beds: 1,
    bathrooms: 1,
    basePrice: 45000, // R$ 450,00 em centavos
    cleaningFee: 15000, // R$ 150,00
    extraGuestFee: 5000, // R$ 50,00 por hospede extra
    minGuestsForFee: 2,
    minNights: 2,
    maxNights: 14,
    checkInTime: "15:00",
    checkOutTime: "11:00",
    advanceNotice: 2,
    isActive: true,
    isPublished: true,
    createdAt: now,
    updatedAt: now,
  })

  console.log(`Propriedade criada: Cabana Aconchegante na Serra`)

  // Adicionar imagens da propriedade (usando Unsplash)
  const imagesData = [
    {
      url: "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=1200&h=800&fit=crop",
      alt: "Vista externa da cabana",
      order: 0,
      isCover: true,
    },
    {
      url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&h=800&fit=crop",
      alt: "Vista das montanhas",
      order: 1,
      isCover: false,
    },
    {
      url: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=1200&h=800&fit=crop",
      alt: "Sala com lareira",
      order: 2,
      isCover: false,
    },
    {
      url: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&h=800&fit=crop",
      alt: "Quarto principal",
      order: 3,
      isCover: false,
    },
    {
      url: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=1200&h=800&fit=crop",
      alt: "Banheiro com banheira",
      order: 4,
      isCover: false,
    },
    {
      url: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1200&h=800&fit=crop",
      alt: "Cozinha",
      order: 5,
      isCover: false,
    },
  ]

  await db.insert(propertyImage).values(
    imagesData.map((data) => ({
      id: createId(),
      propertyId: propertyId,
      ...data,
    }))
  )

  console.log(`${imagesData.length} imagens adicionadas.`)

  // Associar comodidades a propriedade
  const propertyAmenitiesNames = [
    "Wi-Fi",
    "Lareira",
    "Banheira",
    "Cozinha completa",
    "Geladeira",
    "Fogao",
    "Cafeteira",
    "Churrasqueira",
    "Estacionamento",
    "Vista para montanha",
    "Roupa de cama",
    "Toalhas",
    "Alarme de incendio",
    "Kit primeiros socorros",
  ]

  const selectedAmenities = amenities.filter((a) =>
    propertyAmenitiesNames.includes(a.name)
  )

  await db.insert(propertyAmenity).values(
    selectedAmenities.map((a) => ({
      propertyId: propertyId,
      amenityId: a.id,
    }))
  )

  console.log(`${selectedAmenities.length} comodidades associadas.`)

  // Criar precos sazonais
  const currentYear = new Date().getFullYear()

  await db.insert(seasonPrice).values([
    {
      id: createId(),
      propertyId: propertyId,
      name: "Alta Temporada (Junho-Agosto)",
      startDate: new Date(`${currentYear}-06-01`).toISOString(),
      endDate: new Date(`${currentYear}-08-31`).toISOString(),
      price: 55000, // R$ 550,00
      minNights: 3,
    },
    {
      id: createId(),
      propertyId: propertyId,
      name: "Natal e Ano Novo",
      startDate: new Date(`${currentYear}-12-20`).toISOString(),
      endDate: new Date(`${currentYear + 1}-01-05`).toISOString(),
      price: 65000, // R$ 650,00
      minNights: 4,
    },
    {
      id: createId(),
      propertyId: propertyId,
      name: "Carnaval",
      startDate: new Date(`${currentYear + 1}-02-10`).toISOString(),
      endDate: new Date(`${currentYear + 1}-02-17`).toISOString(),
      price: 60000, // R$ 600,00
      minNights: 4,
    },
  ])

  console.log("Precos sazonais criados.")

  // Criar algumas datas bloqueadas
  await db.insert(blockedDate).values({
    id: createId(),
    propertyId: propertyId,
    startDate: new Date(`${currentYear}-12-24`).toISOString(),
    endDate: new Date(`${currentYear}-12-26`).toISOString(),
    reason: "Uso pessoal - Natal",
  })

  console.log("Datas bloqueadas criadas.")

  // Criar uma reserva de exemplo
  const bookingCheckIn = new Date()
  bookingCheckIn.setDate(bookingCheckIn.getDate() + 30)
  const bookingCheckOut = new Date(bookingCheckIn)
  bookingCheckOut.setDate(bookingCheckOut.getDate() + 3)

  await db.insert(booking).values({
    id: createId(),
    tenantId: tenantId,
    propertyId: propertyId,
    guestName: "Maria Santos",
    guestEmail: "maria@exemplo.com",
    guestPhone: "(11) 98888-8888",
    guestDocument: "123.456.789-00",
    checkIn: bookingCheckIn.toISOString(),
    checkOut: bookingCheckOut.toISOString(),
    nights: 3,
    guests: 2,
    nightlyRate: 45000,
    subtotal: 135000, // 3 noites x R$ 450
    cleaningFee: 15000,
    extraGuestFee: 0,
    discount: 0,
    total: 150000, // R$ 1.500,00
    status: "confirmed",
    paymentMethod: "pix",
    paymentStatus: "paid",
    paidAt: now,
    notes: "Viagem de aniversario de casamento",
    createdAt: now,
    updatedAt: now,
  })

  console.log("Reserva de exemplo criada.")

  console.log("\n=================================")
  console.log("Seed concluido com sucesso!")
  console.log("=================================\n")
  console.log("Tenant de teste:")
  console.log(`  Slug: cabana-do-joao`)
  console.log(`  URL: http://localhost:3000 (usar header X-Tenant-Slug: cabana-do-joao)`)
  console.log("\nUsuario admin:")
  console.log(`  Email: joao@exemplo.com`)
  console.log(`  Senha: 123456`)
  console.log("\nPropriedade:")
  console.log(`  Nome: Cabana Aconchegante na Serra`)
  console.log(`  Slug: cabana-aconchegante`)

  process.exit(0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
