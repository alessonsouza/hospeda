import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import {
  Wifi,
  Car,
  Utensils,
  Wind,
  Tv,
  WashingMachine,
  Coffee,
  UtensilsCrossed,
  Waves,
  TreePine,
  Flame,
  Dog,
  Baby,
  Dumbbell,
  Mountain,
  Sparkles,
} from "lucide-react";

const iconMap: Record<string, React.ElementType> = {
  wifi: Wifi,
  car: Car,
  utensils: Utensils,
  wind: Wind,
  tv: Tv,
  "washing-machine": WashingMachine,
  coffee: Coffee,
  "utensils-crossed": UtensilsCrossed,
  waves: Waves,
  "tree-pine": TreePine,
  flame: Flame,
  dog: Dog,
  baby: Baby,
  dumbbell: Dumbbell,
  mountain: Mountain,
  sparkles: Sparkles,
};

interface Amenity {
  id: string;
  name: string;
  icon: string | null;
}

interface PropertyAmenitiesFormProps {
  propertyId: string;
  amenities: Amenity[];
  selectedAmenityIds: string[];
}

export function PropertyAmenitiesForm({
  propertyId,
  amenities,
  selectedAmenityIds,
}: PropertyAmenitiesFormProps) {
  const router = useRouter();
  const [savingId, setSavingId] = useState<string | null>(null);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(
    selectedAmenityIds
  );

  const handleToggle = async (amenityId: string) => {
    const newSelected = selectedAmenities.includes(amenityId)
      ? selectedAmenities.filter((id) => id !== amenityId)
      : [...selectedAmenities, amenityId];

    setSelectedAmenities(newSelected);
    setSavingId(amenityId);

    try {
      const response = await fetch(`/api/properties/${propertyId}/amenities`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amenityIds: newSelected }),
      });

      if (!response.ok) {
        // Reverter em caso de erro
        setSelectedAmenities(selectedAmenities);
        throw new Error("Falha ao atualizar comodidades");
      }

      router.invalidate();
    } catch (error) {
      console.error("Erro ao atualizar comodidades:", error);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <h3 className="mb-4 text-lg font-semibold">Comodidades Disponiveis</h3>
      <p className="mb-4 text-sm text-gray-500">
        Selecione as comodidades que sua propriedade oferece.
      </p>

      {amenities.length === 0 ? (
        <p className="text-gray-500">Nenhuma comodidade cadastrada.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {amenities.map((amenity) => {
            const IconComponent = amenity.icon
              ? iconMap[amenity.icon] || Sparkles
              : Sparkles;
            const isSelected = selectedAmenities.includes(amenity.id);
            const isSaving = savingId === amenity.id;

            return (
              <div
                key={amenity.id}
                role="button"
                tabIndex={0}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors ${
                  isSelected
                    ? "border-emerald-500 bg-emerald-50"
                    : "border-gray-200 hover:bg-gray-50"
                } ${isSaving ? "opacity-70 pointer-events-none" : ""}`}
                onClick={() => handleToggle(amenity.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleToggle(amenity.id);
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
                <IconComponent
                  className={`h-5 w-5 ${
                    isSelected ? "text-emerald-600" : "text-gray-400"
                  }`}
                />
                <span className="font-normal">
                  {amenity.name}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
