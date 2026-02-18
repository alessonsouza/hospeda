import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { bookingFormSchema, type BookingFormData } from "@/lib/validations/booking";
import { Loader2 } from "lucide-react";

interface SelectedExtraService {
  serviceId: string;
  quantity: number;
  notes: string;
  price: number;
}

interface BookingCheckoutFormProps {
  propertyId: string;
  checkIn: Date;
  checkOut: Date;
  guests: number;
  total: number;
  tenantSlug: string;
  primaryColor: string;
  extraServices?: SelectedExtraService[];
}

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

export function BookingCheckoutForm({
  propertyId,
  checkIn,
  checkOut,
  guests,
  total,
  tenantSlug,
  primaryColor,
  extraServices = [],
}: BookingCheckoutFormProps) {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<BookingFormData>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      propertyId,
      checkIn,
      checkOut,
      guests,
      guestName: "",
      guestEmail: "",
      guestPhone: "",
      guestDocument: "",
      notes: "",
    },
  });

  async function onSubmit(data: BookingFormData) {
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Tenant-Slug": tenantSlug,
        },
        body: JSON.stringify({
          ...data,
          checkIn: data.checkIn.toISOString(),
          checkOut: data.checkOut.toISOString(),
          extraServices: extraServices.map((s) => ({
            extraServiceId: s.serviceId,
            quantity: s.quantity,
            notes: s.notes,
            priceAtBooking: s.price,
          })),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Erro ao criar reserva");
        return;
      }

      navigate({ to: `/booking/${result.booking.id}` });
    } catch {
      setError("Erro ao processar reserva. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="bg-white/10 backdrop-blur-xl border border-white/15 rounded-2xl p-6">
      <h2 className="text-xl font-semibold text-white mb-6">
        Dados do Hospede
      </h2>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="guestName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-white/80">Nome completo *</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Seu nome completo"
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                    {...field}
                  />
                </FormControl>
                <FormMessage className="text-red-400" />
              </FormItem>
            )}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="guestEmail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-white/80">Email *</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="seu@email.com"
                      className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-red-400" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="guestPhone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-white/80">Telefone *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="(11) 99999-9999"
                      className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-red-400" />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="guestDocument"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-white/80">CPF (opcional)</FormLabel>
                <FormControl>
                  <Input
                    placeholder="000.000.000-00"
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                    {...field}
                  />
                </FormControl>
                <FormMessage className="text-red-400" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-white/80">Observacoes (opcional)</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Informacoes adicionais sobre sua estadia..."
                    className="resize-none bg-white/10 border-white/20 text-white placeholder:text-white/40"
                    rows={3}
                    {...field}
                  />
                </FormControl>
                <FormMessage className="text-red-400" />
              </FormItem>
            )}
          />

          {error && (
            <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-md">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          <div className="pt-4 border-t border-white/10">
            <p className="text-sm text-white/50 mb-4">
              Ao confirmar, voce concorda com os termos e condicoes de uso e com
              as politicas de cancelamento da propriedade.
            </p>

            <Button
              type="submit"
              className="w-full text-white"
              size="lg"
              disabled={isSubmitting}
              style={{ backgroundColor: primaryColor }}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processando...
                </>
              ) : (
                `Confirmar reserva - ${formatCurrency(total)}`
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
