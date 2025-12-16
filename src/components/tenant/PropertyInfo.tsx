import { Users, Bed, Bath, Home, Clock } from "lucide-react";

interface PropertyInfoProps {
  maxGuests: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  checkInTime: string;
  checkOutTime: string;
}

export function PropertyInfo({
  maxGuests,
  bedrooms,
  beds,
  bathrooms,
  checkInTime,
  checkOutTime,
}: PropertyInfoProps) {
  const info = [
    {
      icon: Users,
      label: "Hospedes",
      value: `Ate ${maxGuests}`,
    },
    {
      icon: Home,
      label: "Quartos",
      value: bedrooms.toString(),
    },
    {
      icon: Bed,
      label: "Camas",
      value: beds.toString(),
    },
    {
      icon: Bath,
      label: "Banheiros",
      value: bathrooms.toString(),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Capacidade */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {info.map((item) => (
          <div
            key={item.label}
            className="flex flex-col items-center p-4 rounded-lg border bg-white"
          >
            <item.icon className="h-6 w-6 text-gray-500 mb-2" />
            <span className="text-lg font-semibold text-gray-900">
              {item.value}
            </span>
            <span className="text-sm text-gray-500">{item.label}</span>
          </div>
        ))}
      </div>

      {/* Horarios */}
      <div className="flex flex-wrap gap-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Clock className="h-4 w-4" />
          <span>
            Check-in: <strong>{checkInTime}</strong>
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Clock className="h-4 w-4" />
          <span>
            Check-out: <strong>{checkOutTime}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
