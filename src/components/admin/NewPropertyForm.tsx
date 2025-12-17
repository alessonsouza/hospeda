import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

const newPropertySchema = z.object({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  slug: z.string().min(2, "Slug deve ter pelo menos 2 caracteres"),
  description: z.string().min(10, "Descricao deve ter pelo menos 10 caracteres"),
  shortDescription: z.string().optional(),
  city: z.string().min(2, "Cidade e obrigatoria"),
  state: z.string().min(2, "Estado e obrigatorio"),
  maxGuests: z.string().min(1, "Obrigatorio"),
  bedrooms: z.string(),
  beds: z.string(),
  bathrooms: z.string(),
  basePrice: z.string().min(1, "Obrigatorio"),
});

type NewPropertyFormData = z.infer<typeof newPropertySchema>;

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

interface NewPropertyFormProps {
  tenantId: string;
  tenantSlug: string;
}

export function NewPropertyForm({ tenantId, tenantSlug }: NewPropertyFormProps) {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<NewPropertyFormData>({
    resolver: zodResolver(newPropertySchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      shortDescription: "",
      city: "",
      state: "",
      maxGuests: "4",
      bedrooms: "2",
      beds: "2",
      bathrooms: "1",
      basePrice: "200",
    },
  });

  const nameValue = watch("name");

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setValue("name", name);
    setValue("slug", generateSlug(name));
  };

  const onSubmit = async (data: NewPropertyFormData) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/properties", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Tenant-Slug": tenantSlug,
        },
        body: JSON.stringify({
          name: data.name,
          slug: data.slug,
          description: data.description,
          shortDescription: data.shortDescription || undefined,
          city: data.city,
          state: data.state,
          maxGuests: parseInt(data.maxGuests, 10),
          bedrooms: parseInt(data.bedrooms, 10),
          beds: parseInt(data.beds, 10),
          bathrooms: parseInt(data.bathrooms, 10),
          basePrice: Math.round(parseFloat(data.basePrice) * 100),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Falha ao criar propriedade");
      }

      const property = await response.json();
      navigate({ to: `/admin/properties/${property.id}` });
    } catch (error) {
      console.error("Erro ao criar propriedade:", error);
      alert(error instanceof Error ? error.message : "Erro ao criar propriedade. Tente novamente.");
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
            <Input
              id="name"
              {...register("name")}
              onChange={handleNameChange}
              placeholder="Cabana das Estrelas"
            />
            {errors.name && (
              <p className="text-sm text-red-500">{errors.name.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="slug">Slug (URL)</Label>
            <Input
              id="slug"
              {...register("slug")}
              placeholder="cabana-das-estrelas"
            />
            {errors.slug && (
              <p className="text-sm text-red-500">{errors.slug.message}</p>
            )}
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="shortDescription">Descricao Curta</Label>
            <Input
              id="shortDescription"
              {...register("shortDescription")}
              placeholder="Uma breve descricao da propriedade"
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="description">Descricao Completa</Label>
            <Textarea
              id="description"
              {...register("description")}
              rows={4}
              placeholder="Descreva sua propriedade em detalhes..."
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
          <div className="space-y-2">
            <Label htmlFor="city">Cidade</Label>
            <Input
              id="city"
              {...register("city")}
              placeholder="Sao Paulo"
            />
            {errors.city && (
              <p className="text-sm text-red-500">{errors.city.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="state">Estado</Label>
            <Input
              id="state"
              {...register("state")}
              placeholder="SP"
            />
            {errors.state && (
              <p className="text-sm text-red-500">{errors.state.message}</p>
            )}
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
        <h3 className="mb-4 text-lg font-semibold">Preco</h3>
        <div className="max-w-xs">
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
        </div>
      </div>

      <div className="flex justify-end gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => navigate({ to: "/admin/properties" })}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Criar Propriedade
        </Button>
      </div>
    </form>
  );
}
