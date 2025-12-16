"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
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

interface PropertyAmenity {
  amenity: Amenity;
}

interface PropertyAmenitiesFormProps {
  property: {
    id: string;
    amenities: PropertyAmenity[];
  };
  allAmenities: Amenity[];
}

export function PropertyAmenitiesForm({
  property,
  allAmenities,
}: PropertyAmenitiesFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(
    property.amenities.map((pa) => pa.amenity.id)
  );

  const handleToggle = (amenityId: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenityId)
        ? prev.filter((id) => id !== amenityId)
        : [...prev, amenityId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch(`/api/properties/${property.id}/amenities`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amenityIds: selectedAmenities }),
      });

      if (!response.ok) {
        throw new Error("Falha ao atualizar comodidades");
      }

      router.refresh();
      alert("Comodidades atualizadas com sucesso!");
    } catch (error) {
      console.error("Erro ao atualizar comodidades:", error);
      alert("Erro ao atualizar comodidades. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold">Comodidades Disponiveis</h3>
        <p className="mb-4 text-sm text-gray-500">
          Selecione as comodidades que sua propriedade oferece.
        </p>

        {allAmenities.length === 0 ? (
          <p className="text-gray-500">Nenhuma comodidade cadastrada.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {allAmenities.map((amenity) => {
              const IconComponent = amenity.icon
                ? iconMap[amenity.icon] || Sparkles
                : Sparkles;
              const isSelected = selectedAmenities.includes(amenity.id);

              return (
                <div
                  key={amenity.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors ${
                    isSelected
                      ? "border-emerald-500 bg-emerald-50"
                      : "border-gray-200 hover:bg-gray-50"
                  }`}
                  onClick={() => handleToggle(amenity.id)}
                >
                  <Checkbox
                    id={amenity.id}
                    checked={isSelected}
                    onCheckedChange={() => handleToggle(amenity.id)}
                  />
                  <IconComponent
                    className={`h-5 w-5 ${
                      isSelected ? "text-emerald-600" : "text-gray-400"
                    }`}
                  />
                  <Label
                    htmlFor={amenity.id}
                    className="cursor-pointer font-normal"
                  >
                    {amenity.name}
                  </Label>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Salvar Comodidades
        </Button>
      </div>
    </form>
  );
}
