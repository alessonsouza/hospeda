"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

const propertyPricingSchema = z.object({
  basePrice: z.string().min(1, "Preco base e obrigatorio"),
  cleaningFee: z.string(),
  extraGuestFee: z.string(),
  minGuestsForFee: z.string().min(1, "Obrigatorio"),
  minNights: z.string().min(1, "Obrigatorio"),
  maxNights: z.string().min(1, "Obrigatorio"),
});

type PropertyPricingFormData = z.infer<typeof propertyPricingSchema>;

interface PropertyPricingFormProps {
  property: {
    id: string;
    basePrice: number;
    cleaningFee: number;
    extraGuestFee: number;
    minGuestsForFee: number;
    minNights: number;
    maxNights: number;
  };
}

export function PropertyPricingForm({ property }: PropertyPricingFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PropertyPricingFormData>({
    resolver: zodResolver(propertyPricingSchema),
    defaultValues: {
      basePrice: (property.basePrice / 100).toString(), // Converter de centavos para reais
      cleaningFee: (property.cleaningFee / 100).toString(),
      extraGuestFee: (property.extraGuestFee / 100).toString(),
      minGuestsForFee: property.minGuestsForFee.toString(),
      minNights: property.minNights.toString(),
      maxNights: property.maxNights.toString(),
    },
  });

  const onSubmit = async (data: PropertyPricingFormData) => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/properties/${property.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          basePrice: Math.round(parseFloat(data.basePrice) * 100), // Converter para centavos
          cleaningFee: Math.round(parseFloat(data.cleaningFee || "0") * 100),
          extraGuestFee: Math.round(parseFloat(data.extraGuestFee || "0") * 100),
          minGuestsForFee: parseInt(data.minGuestsForFee, 10),
          minNights: parseInt(data.minNights, 10),
          maxNights: parseInt(data.maxNights, 10),
        }),
      });

      if (!response.ok) {
        throw new Error("Falha ao atualizar precos");
      }

      router.refresh();
      alert("Precos atualizados com sucesso!");
    } catch (error) {
      console.error("Erro ao atualizar precos:", error);
      alert("Erro ao atualizar precos. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold">Precos</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="basePrice">Preco por Noite (R$)</Label>
            <Input
              id="basePrice"
              type="number"
              step="0.01"
              min="0"
              {...register("basePrice")}
            />
            {errors.basePrice && (
              <p className="text-sm text-red-500">{errors.basePrice.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="cleaningFee">Taxa de Limpeza (R$)</Label>
            <Input
              id="cleaningFee"
              type="number"
              step="0.01"
              min="0"
              {...register("cleaningFee")}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="extraGuestFee">Taxa Hospede Extra (R$)</Label>
            <Input
              id="extraGuestFee"
              type="number"
              step="0.01"
              min="0"
              {...register("extraGuestFee")}
            />
            <p className="text-xs text-gray-500">
              Por hospede alem dos inclusos
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold">Regras de Reserva</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="minGuestsForFee">Min. Hospedes para Taxa</Label>
            <Input
              id="minGuestsForFee"
              type="number"
              min="1"
              {...register("minGuestsForFee")}
            />
            <p className="text-xs text-gray-500">
              Cobrar taxa a partir deste numero
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="minNights">Minimo de Noites</Label>
            <Input
              id="minNights"
              type="number"
              min="1"
              {...register("minNights")}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="maxNights">Maximo de Noites</Label>
            <Input
              id="maxNights"
              type="number"
              min="1"
              {...register("maxNights")}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Salvar Precos
        </Button>
      </div>
    </form>
  );
}
