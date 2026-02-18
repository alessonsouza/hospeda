import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";

interface ExtraService {
  id: string;
  name: string;
  icon: string | null;
  image: string | null;
  price: number | null;
  priceType: string;
}

interface PropertyExtraServicesFormProps {
  propertyId: string;
  extraServices: ExtraService[];
  selectedServiceIds: string[];
}

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

export function PropertyExtraServicesForm({
  propertyId,
  extraServices,
  selectedServiceIds,
}: PropertyExtraServicesFormProps) {
  const router = useRouter();
  const [savingId, setSavingId] = useState<string | null>(null);
  const [selectedServices, setSelectedServices] = useState<string[]>(
    selectedServiceIds
  );

  const handleToggle = async (serviceId: string) => {
    const newSelected = selectedServices.includes(serviceId)
      ? selectedServices.filter((id) => id !== serviceId)
      : [...selectedServices, serviceId];

    setSelectedServices(newSelected);
    setSavingId(serviceId);

    try {
      const response = await fetch(`/api/properties/${propertyId}/services`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ serviceIds: newSelected }),
      });

      if (!response.ok) {
        // Reverter em caso de erro
        setSelectedServices(selectedServices);
        throw new Error("Falha ao atualizar servicos");
      }

      router.invalidate();
    } catch (error) {
      console.error("Erro ao atualizar servicos:", error);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <h3 className="mb-4 text-lg font-semibold">Servicos Disponiveis</h3>
      <p className="mb-4 text-sm text-gray-500">
        Selecione os servicos extras que estarao disponiveis para esta propriedade.
      </p>

      {extraServices.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500 mb-2">Nenhum servico cadastrado.</p>
          <p className="text-sm text-gray-400">
            Cadastre servicos em "Servicos Extras" no menu lateral.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {extraServices.map((service) => {
            const isSelected = selectedServices.includes(service.id);
            const isSaving = savingId === service.id;

            return (
              <div
                key={service.id}
                role="button"
                tabIndex={0}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors ${
                  isSelected
                    ? "border-emerald-500 bg-emerald-50"
                    : "border-gray-200 hover:bg-gray-50"
                } ${isSaving ? "opacity-70 pointer-events-none" : ""}`}
                onClick={() => handleToggle(service.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleToggle(service.id);
                  }
                }}
              >
                <div
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                    isSelected
                      ? "border-emerald-500 bg-emerald-500 text-white"
                      : "border-gray-300 bg-white"
                  }`}
                >
                  {isSaving ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : isSelected ? (
                    <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none">
                      <path
                        d="M10 3L4.5 8.5L2 6"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : null}
                </div>
                {service.image ? (
                  <img
                    src={service.image}
                    alt={service.name}
                    className={`w-10 h-10 rounded object-cover ${
                      isSelected ? "opacity-100" : "opacity-60"
                    }`}
                  />
                ) : (
                  <div
                    className={`text-2xl ${
                      isSelected ? "opacity-100" : "opacity-60"
                    }`}
                  >
                    {service.icon || "✨"}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <span className="font-normal block">
                    {service.name}
                  </span>
                  <span className="text-xs text-gray-500">
                    {service.priceType === "quote"
                      ? "Sob consulta"
                      : service.price
                      ? formatCurrency(service.price)
                      : "-"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
