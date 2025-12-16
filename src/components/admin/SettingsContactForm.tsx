"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Mail, Phone, User } from "lucide-react";

const settingsContactSchema = z.object({
  ownerName: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  ownerEmail: z.string().email("Email invalido"),
  ownerPhone: z.string().min(10, "Telefone deve ter pelo menos 10 digitos").optional().or(z.literal("")),
});

type SettingsContactFormData = z.infer<typeof settingsContactSchema>;

interface SettingsContactFormProps {
  tenant: {
    id: string;
    ownerName: string;
    ownerEmail: string;
    ownerPhone: string | null;
  };
}

export function SettingsContactForm({ tenant }: SettingsContactFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SettingsContactFormData>({
    resolver: zodResolver(settingsContactSchema),
    defaultValues: {
      ownerName: tenant.ownerName,
      ownerEmail: tenant.ownerEmail,
      ownerPhone: tenant.ownerPhone || "",
    },
  });

  const onSubmit = async (data: SettingsContactFormData) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ownerName: data.ownerName,
          ownerEmail: data.ownerEmail,
          ownerPhone: data.ownerPhone || null,
        }),
      });

      if (!response.ok) {
        throw new Error("Falha ao salvar configuracoes");
      }

      router.refresh();
      alert("Informacoes de contato salvas com sucesso!");
    } catch (error) {
      console.error("Error saving settings:", error);
      alert("Erro ao salvar configuracoes. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold">Informacoes de Contato</h3>
        <p className="mb-6 text-sm text-gray-500">
          Estas informacoes serao exibidas para os hospedes e usadas para notificacoes.
        </p>

        <div className="grid gap-6 sm:grid-cols-2">
          {/* Owner Name */}
          <div className="space-y-2">
            <Label htmlFor="ownerName" className="flex items-center gap-2">
              <User className="h-4 w-4 text-gray-500" />
              Nome do Proprietario
            </Label>
            <Input
              id="ownerName"
              {...register("ownerName")}
              placeholder="Joao Silva"
            />
            {errors.ownerName && (
              <p className="text-sm text-red-500">{errors.ownerName.message}</p>
            )}
          </div>

          {/* Owner Email */}
          <div className="space-y-2">
            <Label htmlFor="ownerEmail" className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-gray-500" />
              Email
            </Label>
            <Input
              id="ownerEmail"
              type="email"
              {...register("ownerEmail")}
              placeholder="joao@exemplo.com"
            />
            {errors.ownerEmail && (
              <p className="text-sm text-red-500">{errors.ownerEmail.message}</p>
            )}
          </div>

          {/* Owner Phone */}
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="ownerPhone" className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-gray-500" />
              Telefone / WhatsApp
            </Label>
            <Input
              id="ownerPhone"
              {...register("ownerPhone")}
              placeholder="(11) 99999-9999"
            />
            {errors.ownerPhone && (
              <p className="text-sm text-red-500">{errors.ownerPhone.message}</p>
            )}
            <p className="text-sm text-gray-500">
              Este numero sera exibido para os hospedes entrarem em contato.
            </p>
          </div>
        </div>
      </div>

      {/* Submit */}
      <div className="flex justify-end">
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Salvar Contato
        </Button>
      </div>
    </form>
  );
}
