import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Upload, X } from "lucide-react";

const settingsGeneralSchema = z.object({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  primaryColor: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Cor deve estar no formato #RRGGBB"),
});

type SettingsGeneralFormData = z.infer<typeof settingsGeneralSchema>;

interface SettingsGeneralFormProps {
  tenant: {
    id: string;
    name: string;
    logo: string | null;
    primaryColor: string;
  };
}

const colorPresets = [
  { name: "Verde", value: "#10b981" },
  { name: "Azul", value: "#3b82f6" },
  { name: "Roxo", value: "#8b5cf6" },
  { name: "Rosa", value: "#ec4899" },
  { name: "Laranja", value: "#f97316" },
  { name: "Vermelho", value: "#ef4444" },
  { name: "Amarelo", value: "#eab308" },
  { name: "Cinza", value: "#6b7280" },
];

export function SettingsGeneralForm({ tenant }: SettingsGeneralFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [logo, setLogo] = useState<string | null>(tenant.logo);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<SettingsGeneralFormData>({
    resolver: zodResolver(settingsGeneralSchema),
    defaultValues: {
      name: tenant.name,
      primaryColor: tenant.primaryColor,
    },
  });

  const primaryColor = watch("primaryColor");

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to upload");
      }

      const { url } = await response.json();
      setLogo(url);
    } catch (error) {
      console.error("Error uploading logo:", error);
      alert("Erro ao fazer upload da logo");
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveLogo = () => {
    setLogo(null);
  };

  const onSubmit = async (data: SettingsGeneralFormData) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          logo: logo,
        }),
      });

      if (!response.ok) {
        throw new Error("Falha ao salvar configuracoes");
      }

      router.invalidate();
      alert("Configuracoes salvas com sucesso!");
    } catch (error) {
      console.error("Error saving settings:", error);
      alert("Erro ao salvar configuracoes. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Logo Section */}
      <div className="rounded-2xl bg-white/10 backdrop-blur-lg border border-white/15 p-6">
        <h3 className="mb-4 text-lg font-semibold text-white">Logo</h3>
        <div className="flex items-start gap-6">
          <div className="relative h-24 w-24 overflow-hidden rounded-lg border border-white/20 bg-white/5">
            {logo ? (
              <>
                <img
                  src={logo}
                  alt="Logo"
                  className="w-full h-full object-contain"
                />
                <button
                  type="button"
                  onClick={handleRemoveLogo}
                  className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1 text-white hover:bg-red-600"
                >
                  <X className="h-3 w-3" />
                </button>
              </>
            ) : (
              <div className="flex h-full w-full items-center justify-center text-white/40">
                <Upload className="h-8 w-8" />
              </div>
            )}
          </div>
          <div className="flex-1">
            <Label htmlFor="logo-upload" className="cursor-pointer">
              <Button
                type="button"
                variant="glass"
                disabled={isUploading}
                asChild
              >
                <span>
                  {isUploading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="mr-2 h-4 w-4" />
                  )}
                  {isUploading ? "Enviando..." : "Enviar Logo"}
                </span>
              </Button>
            </Label>
            <Input
              id="logo-upload"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/svg+xml"
              className="hidden"
              onChange={handleLogoUpload}
            />
            <p className="mt-2 text-sm text-white/50">
              PNG, JPG, WebP ou SVG. Recomendado: 200x200px
            </p>
          </div>
        </div>
      </div>

      {/* Business Name */}
      <div className="rounded-2xl bg-white/10 backdrop-blur-lg border border-white/15 p-6">
        <h3 className="mb-4 text-lg font-semibold text-white">Nome do Negocio</h3>
        <div className="max-w-md space-y-2">
          <Label htmlFor="name" className="text-white/80">Nome</Label>
          <Input
            id="name"
            {...register("name")}
            placeholder="Cabana do Joao"
            className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
          />
          {errors.name && (
            <p className="text-sm text-red-400">{errors.name.message}</p>
          )}
        </div>
      </div>

      {/* Primary Color */}
      <div className="rounded-2xl bg-white/10 backdrop-blur-lg border border-white/15 p-6">
        <h3 className="mb-4 text-lg font-semibold text-white">Cor Primaria</h3>
        <div className="space-y-4">
          {/* Color Presets */}
          <div className="flex flex-wrap gap-2">
            {colorPresets.map((color) => (
              <button
                key={color.value}
                type="button"
                onClick={() => setValue("primaryColor", color.value)}
                className={`h-10 w-10 rounded-lg border-2 transition-all ${
                  primaryColor === color.value
                    ? "border-white ring-2 ring-white/30"
                    : "border-transparent hover:border-white/30"
                }`}
                style={{ backgroundColor: color.value }}
                title={color.name}
              />
            ))}
          </div>

          {/* Custom Color Input */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={primaryColor}
                onChange={(e) => setValue("primaryColor", e.target.value)}
                className="h-10 w-10 cursor-pointer rounded border border-white/20 bg-white/10"
              />
              <Input
                {...register("primaryColor")}
                className="w-28 font-mono bg-white/10 border-white/20 text-white"
                placeholder="#10b981"
              />
            </div>
            {/* Preview */}
            <div
              className="flex items-center gap-2 rounded-lg px-4 py-2 text-white"
              style={{ backgroundColor: primaryColor }}
            >
              <span className="font-medium">Preview</span>
            </div>
          </div>
          {errors.primaryColor && (
            <p className="text-sm text-red-400">{errors.primaryColor.message}</p>
          )}
        </div>
      </div>

      {/* Submit */}
      <div className="flex justify-end">
        <Button type="submit" disabled={isLoading} className="bg-emerald-600 hover:bg-emerald-700 text-white">
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Salvar Configuracoes
        </Button>
      </div>
    </form>
  );
}
