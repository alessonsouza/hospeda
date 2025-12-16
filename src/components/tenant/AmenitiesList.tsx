import {
  Wifi,
  AirVent,
  Flame,
  Tv,
  Utensils,
  Refrigerator,
  Microwave,
  Coffee,
  Waves,
  Trees,
  Car,
  Mountain,
  Bath,
  Bed,
  Shirt,
  Bell,
  HeartPulse,
  type LucideIcon,
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  wifi: Wifi,
  "air-vent": AirVent,
  flame: Flame,
  tv: Tv,
  utensils: Utensils,
  refrigerator: Refrigerator,
  microwave: Microwave,
  coffee: Coffee,
  waves: Waves,
  trees: Trees,
  car: Car,
  mountain: Mountain,
  bath: Bath,
  bed: Bed,
  shirt: Shirt,
  bell: Bell,
  "heart-pulse": HeartPulse,
};

interface Amenity {
  id: string;
  name: string;
  icon: string | null;
  category: string | null;
}

interface AmenitiesListProps {
  amenities: Amenity[];
}

export function AmenitiesList({ amenities }: AmenitiesListProps) {
  // Agrupar por categoria
  const grouped = amenities.reduce(
    (acc, amenity) => {
      const category = amenity.category || "other";
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(amenity);
      return acc;
    },
    {} as Record<string, Amenity[]>
  );

  const categoryLabels: Record<string, string> = {
    comfort: "Conforto",
    kitchen: "Cozinha",
    outdoor: "Area Externa",
    safety: "Seguranca",
    other: "Outros",
  };

  const categoryOrder = ["comfort", "kitchen", "outdoor", "safety", "other"];

  return (
    <div className="space-y-6">
      {categoryOrder.map((category) => {
        const items = grouped[category];
        if (!items || items.length === 0) return null;

        return (
          <div key={category}>
            <h4 className="text-sm font-medium text-gray-500 mb-3">
              {categoryLabels[category] || category}
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {items.map((amenity) => {
                const IconComponent = amenity.icon
                  ? iconMap[amenity.icon]
                  : null;

                return (
                  <div
                    key={amenity.id}
                    className="flex items-center gap-3 p-3 rounded-lg bg-gray-50"
                  >
                    {IconComponent ? (
                      <IconComponent className="h-5 w-5 text-gray-600" />
                    ) : (
                      <div className="h-5 w-5" />
                    )}
                    <span className="text-sm text-gray-700">{amenity.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
