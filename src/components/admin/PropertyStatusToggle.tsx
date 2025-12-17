import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Loader2, Eye, EyeOff } from "lucide-react";

interface PropertyStatusToggleProps {
  propertyId: string;
  isPublished: boolean;
}

export function PropertyStatusToggle({
  propertyId,
  isPublished,
}: PropertyStatusToggleProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [published, setPublished] = useState(isPublished);

  const handleToggle = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/properties/${propertyId}/publish`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isPublished: !published }),
      });

      if (!response.ok) {
        throw new Error("Falha ao atualizar propriedade");
      }

      setPublished(!published);
      router.invalidate();
    } catch (error) {
      console.error("Erro ao atualizar propriedade:", error);
      alert("Erro ao atualizar propriedade. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleToggle}
      disabled={isLoading}
      title={published ? "Despublicar" : "Publicar"}
    >
      {isLoading ? (
        <Loader2 className="h-3 w-3 animate-spin" />
      ) : published ? (
        <EyeOff className="h-3 w-3" />
      ) : (
        <Eye className="h-3 w-3" />
      )}
    </Button>
  );
}
