"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, CreditCard, QrCode } from "lucide-react";

const settingsPaymentSchema = z.object({
  pixKey: z.string().optional().or(z.literal("")),
  pixKeyType: z.enum(["cpf", "cnpj", "email", "phone", "random", ""]).optional(),
});

type SettingsPaymentFormData = z.infer<typeof settingsPaymentSchema>;

interface SettingsPaymentFormProps {
  tenant: {
    id: string;
    pixKey: string | null;
    pixKeyType: string | null;
  };
}

const pixKeyTypes = [
  { value: "", label: "Selecione o tipo" },
  { value: "cpf", label: "CPF" },
  { value: "cnpj", label: "CNPJ" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Telefone" },
  { value: "random", label: "Chave Aleatoria" },
];

export function SettingsPaymentForm({ tenant }: SettingsPaymentFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SettingsPaymentFormData>({
    resolver: zodResolver(settingsPaymentSchema),
    defaultValues: {
      pixKey: tenant.pixKey || "",
      pixKeyType: (tenant.pixKeyType as SettingsPaymentFormData["pixKeyType"]) || "",
    },
  });

  const pixKeyType = watch("pixKeyType");
  const pixKey = watch("pixKey");

  const getPlaceholder = () => {
    switch (pixKeyType) {
      case "cpf":
        return "000.000.000-00";
      case "cnpj":
        return "00.000.000/0000-00";
      case "email":
        return "email@exemplo.com";
      case "phone":
        return "+5511999999999";
      case "random":
        return "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx";
      default:
        return "Insira sua chave PIX";
    }
  };

  const onSubmit = async (data: SettingsPaymentFormData) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pixKey: data.pixKey || null,
          pixKeyType: data.pixKeyType || null,
        }),
      });

      if (!response.ok) {
        throw new Error("Falha ao salvar configuracoes");
      }

      router.refresh();
      alert("Configuracoes de pagamento salvas com sucesso!");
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
        <div className="mb-4 flex items-center gap-2">
          <QrCode className="h-5 w-5 text-green-600" />
          <h3 className="text-lg font-semibold">Configuracao PIX</h3>
        </div>
        <p className="mb-6 text-sm text-gray-500">
          Configure sua chave PIX para receber pagamentos. Esta informacao sera exibida
          na pagina de confirmacao de reserva.
        </p>

        <div className="grid gap-6 sm:grid-cols-2">
          {/* PIX Key Type */}
          <div className="space-y-2">
            <Label htmlFor="pixKeyType" className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-gray-500" />
              Tipo de Chave
            </Label>
            <select
              id="pixKeyType"
              {...register("pixKeyType")}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {pixKeyTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          {/* PIX Key */}
          <div className="space-y-2">
            <Label htmlFor="pixKey">Chave PIX</Label>
            <Input
              id="pixKey"
              {...register("pixKey")}
              placeholder={getPlaceholder()}
            />
            {errors.pixKey && (
              <p className="text-sm text-red-500">{errors.pixKey.message}</p>
            )}
          </div>
        </div>

        {/* Preview */}
        {pixKey && pixKeyType && (
          <div className="mt-6 rounded-lg bg-green-50 p-4">
            <h4 className="mb-2 font-medium text-green-800">
              Preview - Como aparecera para o hospede:
            </h4>
            <div className="text-sm text-green-700">
              <p className="mb-1">
                <span className="font-medium">Tipo:</span>{" "}
                {pixKeyTypes.find((t) => t.value === pixKeyType)?.label}
              </p>
              <p>
                <span className="font-medium">Chave:</span> {pixKey}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Info Box */}
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
        <h4 className="mb-2 font-medium text-blue-800">Importante</h4>
        <ul className="list-inside list-disc text-sm text-blue-700">
          <li>A chave PIX sera exibida na pagina de confirmacao de reserva</li>
          <li>Certifique-se de que a chave esta correta para evitar problemas</li>
          <li>O hospede podera copiar a chave diretamente da pagina</li>
        </ul>
      </div>

      {/* Submit */}
      <div className="flex justify-end">
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Salvar Pagamento
        </Button>
      </div>
    </form>
  );
}
