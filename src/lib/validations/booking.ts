import { z } from "zod";

export const bookingFormSchema = z.object({
  propertyId: z.string().min(1, "Propriedade é obrigatória"),
  checkIn: z.date({ message: "Data de check-in inválida" }),
  checkOut: z.date({ message: "Data de check-out inválida" }),
  guests: z.number().int().min(1, "Mínimo de 1 hóspede").max(20, "Máximo de 20 hóspedes"),
  guestName: z
    .string()
    .min(2, "Nome deve ter pelo menos 2 caracteres")
    .max(100, "Nome muito longo"),
  guestEmail: z.string().email("Email inválido"),
  guestPhone: z
    .string()
    .min(10, "Telefone deve ter pelo menos 10 dígitos")
    .max(20, "Telefone muito longo")
    .regex(/^[\d\s()+-]+$/, "Telefone inválido"),
  guestDocument: z
    .string()
    .optional()
    .refine(
      (val) => !val || val.replace(/\D/g, "").length === 11,
      "CPF deve ter 11 dígitos"
    ),
  notes: z.string().max(500, "Observações muito longas").optional(),
});

export type BookingFormData = z.infer<typeof bookingFormSchema>;

export const bookingQuerySchema = z.object({
  propertyId: z.string().min(1),
  checkIn: z.string().datetime(),
  checkOut: z.string().datetime(),
  guests: z.coerce.number().int().min(1).max(20),
});

export type BookingQueryData = z.infer<typeof bookingQuerySchema>;
