"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

const propertyInfoSchema = z.object({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  slug: z.string().min(2, "Slug deve ter pelo menos 2 caracteres"),
  description: z.string().min(10, "Descricao deve ter pelo menos 10 caracteres"),
  shortDescription: z.string().optional(),
  address: z.string().optional(),
  city: z.string().min(2, "Cidade e obrigatoria"),
  state: z.string().min(2, "Estado e obrigatorio"),
  zipCode: z.string().optional(),
  latitude: z.string().optional(),
  longitude: z.string().optional(),
  maxGuests: z.string().min(1, "Minimo 1 hospede"),
  bedrooms: z.string(),
  beds: z.string(),
  bathrooms: z.string(),
  checkInTime: z.string(),
  checkOutTime: z.string(),
});

type PropertyInfoFormData = z.infer<typeof propertyInfoSchema>;

interface PropertyInfoFormProps {
  property: {
    id: string;
    name: string;
    slug: string;
    description: string;
    shortDescription: string | null;
    address: string | null;
    city: string;
    state: string;
    zipCode: string | null;
    latitude: number | null;
    longitude: number | null;
    maxGuests: number;
    bedrooms: number;
    beds: number;
    bathrooms: number;
    checkInTime: string;
    checkOutTime: string;
  };
}

export function PropertyInfoForm({ property }: PropertyInfoFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PropertyInfoFormData>({
    resolver: zodResolver(propertyInfoSchema),
    defaultValues: {
      name: property.name,
      slug: property.slug,
      description: property.description,
      shortDescription: property.shortDescription || "",
      address: property.address || "",
      city: property.city,
      state: property.state,
      zipCode: property.zipCode || "",
      latitude: property.latitude?.toString() || "",
      longitude: property.longitude?.toString() || "",
      maxGuests: property.maxGuests.toString(),
      bedrooms: property.bedrooms.toString(),
      beds: property.beds.toString(),
      bathrooms: property.bathrooms.toString(),
      checkInTime: property.checkInTime,
      checkOutTime: property.checkOutTime,
    },
  });

  const onSubmit = async (data: PropertyInfoFormData) => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/properties/${property.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: data.name,
          slug: data.slug,
          description: data.description,
          shortDescription: data.shortDescription || null,
          address: data.address || null,
          city: data.city,
          state: data.state,
          zipCode: data.zipCode || null,
          latitude: data.latitude ? parseFloat(data.latitude) : null,
          longitude: data.longitude ? parseFloat(data.longitude) : null,
          maxGuests: parseInt(data.maxGuests, 10),
          bedrooms: parseInt(data.bedrooms, 10),
          beds: parseInt(data.beds, 10),
          bathrooms: parseInt(data.bathrooms, 10),
          checkInTime: data.checkInTime,
          checkOutTime: data.checkOutTime,
        }),
      });

      if (!response.ok) {
        throw new Error("Falha ao atualizar propriedade");
      }

      router.refresh();
      alert("Propriedade atualizada com sucesso!");
    } catch (error) {
      console.error("Erro ao atualizar propriedade:", error);
      alert("Erro ao atualizar propriedade. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold">Informacoes Basicas</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Nome</Label>
            <Input id="name" {...register("name")} />
            {errors.name && (
              <p className="text-sm text-red-500">{errors.name.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="slug">Slug (URL)</Label>
            <Input id="slug" {...register("slug")} />
            {errors.slug && (
              <p className="text-sm text-red-500">{errors.slug.message}</p>
            )}
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="shortDescription">Descricao Curta</Label>
            <Input id="shortDescription" {...register("shortDescription")} />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="description">Descricao Completa</Label>
            <Textarea
              id="description"
              {...register("description")}
              rows={4}
            />
            {errors.description && (
              <p className="text-sm text-red-500">{errors.description.message}</p>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold">Localizacao</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="address">Endereco</Label>
            <Input id="address" {...register("address")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="city">Cidade</Label>
            <Input id="city" {...register("city")} />
            {errors.city && (
              <p className="text-sm text-red-500">{errors.city.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="state">Estado</Label>
            <Input id="state" {...register("state")} />
            {errors.state && (
              <p className="text-sm text-red-500">{errors.state.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="zipCode">CEP</Label>
            <Input id="zipCode" {...register("zipCode")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="latitude">Latitude</Label>
            <Input id="latitude" {...register("latitude")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="longitude">Longitude</Label>
            <Input id="longitude" {...register("longitude")} />
          </div>
        </div>
      </div>

      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold">Capacidade</h3>
        <div className="grid gap-4 sm:grid-cols-4">
          <div className="space-y-2">
            <Label htmlFor="maxGuests">Max. Hospedes</Label>
            <Input
              id="maxGuests"
              type="number"
              min="1"
              {...register("maxGuests")}
            />
            {errors.maxGuests && (
              <p className="text-sm text-red-500">{errors.maxGuests.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="bedrooms">Quartos</Label>
            <Input
              id="bedrooms"
              type="number"
              min="0"
              {...register("bedrooms")}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="beds">Camas</Label>
            <Input id="beds" type="number" min="0" {...register("beds")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bathrooms">Banheiros</Label>
            <Input
              id="bathrooms"
              type="number"
              min="0"
              {...register("bathrooms")}
            />
          </div>
        </div>
      </div>

      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold">Horarios</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="checkInTime">Horario Check-in</Label>
            <Input
              id="checkInTime"
              type="time"
              {...register("checkInTime")}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="checkOutTime">Horario Check-out</Label>
            <Input
              id="checkOutTime"
              type="time"
              {...register("checkOutTime")}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Salvar Alteracoes
        </Button>
      </div>
    </form>
  );
}
