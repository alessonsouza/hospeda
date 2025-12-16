"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Loader2,
  Upload,
  Trash2,
  Star,
  GripVertical,
  ImageIcon,
} from "lucide-react";

interface PropertyImage {
  id: string;
  url: string;
  alt: string | null;
  order: number;
  isCover: boolean;
}

interface PropertyImagesFormProps {
  property: {
    id: string;
    images: PropertyImage[];
  };
}

export function PropertyImagesForm({ property }: PropertyImagesFormProps) {
  const router = useRouter();
  const [images, setImages] = useState<PropertyImage[]>(property.images);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      for (const file of Array.from(files)) {
        // Upload file
        const formData = new FormData();
        formData.append("file", file);

        const uploadResponse = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (!uploadResponse.ok) {
          const error = await uploadResponse.json();
          throw new Error(error.error || "Failed to upload file");
        }

        const { url } = await uploadResponse.json();

        // Create image record
        const createResponse = await fetch(
          `/api/properties/${property.id}/images`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              url,
              alt: file.name.replace(/\.[^/.]+$/, ""),
              isCover: images.length === 0,
            }),
          }
        );

        if (!createResponse.ok) {
          throw new Error("Failed to create image record");
        }

        const newImage = await createResponse.json();
        setImages((prev) => [...prev, newImage]);
      }

      router.refresh();
    } catch (error) {
      console.error("Error uploading:", error);
      alert(
        error instanceof Error ? error.message : "Erro ao fazer upload da imagem"
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (imageId: string) => {
    if (!confirm("Tem certeza que deseja excluir esta imagem?")) return;

    try {
      const response = await fetch(
        `/api/properties/${property.id}/images/${imageId}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        throw new Error("Failed to delete image");
      }

      setImages((prev) => prev.filter((img) => img.id !== imageId));
      router.refresh();
    } catch (error) {
      console.error("Error deleting:", error);
      alert("Erro ao excluir imagem");
    }
  };

  const handleSetCover = async (imageId: string) => {
    try {
      const response = await fetch(
        `/api/properties/${property.id}/images/${imageId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isCover: true }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to set cover");
      }

      setImages((prev) =>
        prev.map((img) => ({
          ...img,
          isCover: img.id === imageId,
        }))
      );
      router.refresh();
    } catch (error) {
      console.error("Error setting cover:", error);
      alert("Erro ao definir capa");
    }
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newImages = [...images];
    const draggedImage = newImages[draggedIndex];
    newImages.splice(draggedIndex, 1);
    newImages.splice(index, 0, draggedImage);

    setImages(newImages);
    setDraggedIndex(index);
  };

  const handleDragEnd = async () => {
    setDraggedIndex(null);

    // Save new order
    try {
      const response = await fetch(`/api/properties/${property.id}/images`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageIds: images.map((img) => img.id) }),
      });

      if (!response.ok) {
        throw new Error("Failed to reorder");
      }

      router.refresh();
    } catch (error) {
      console.error("Error reordering:", error);
      alert("Erro ao reordenar imagens");
    }
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const files = e.dataTransfer.files;
      if (files.length > 0) {
        handleFileUpload(files);
      }
    },
    [images.length]
  );

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <div
        className={`rounded-lg border-2 border-dashed p-8 text-center transition-colors ${
          isDragging
            ? "border-primary bg-primary/5"
            : "border-gray-300 hover:border-gray-400"
        }`}
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
      >
        {isUploading ? (
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-gray-600">Enviando imagens...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <Upload className="h-12 w-12 text-gray-400" />
            <div>
              <p className="text-lg font-medium">
                Arraste imagens aqui ou clique para selecionar
              </p>
              <p className="text-sm text-gray-500">
                PNG, JPG, WebP ou GIF (max. 5MB cada)
              </p>
            </div>
            <Label htmlFor="file-upload" className="cursor-pointer">
              <Button type="button" variant="outline" asChild>
                <span>
                  <ImageIcon className="mr-2 h-4 w-4" />
                  Selecionar Arquivos
                </span>
              </Button>
            </Label>
            <Input
              id="file-upload"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              className="hidden"
              onChange={(e) => handleFileUpload(e.target.files)}
            />
          </div>
        )}
      </div>

      {/* Images Grid */}
      {images.length > 0 && (
        <div className="rounded-lg border bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold">
            Imagens ({images.length})
          </h3>
          <p className="mb-4 text-sm text-gray-500">
            Arraste para reordenar. A primeira imagem sera exibida como capa.
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((image, index) => (
              <div
                key={image.id}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                className={`group relative aspect-video cursor-move overflow-hidden rounded-lg border bg-gray-100 ${
                  draggedIndex === index ? "opacity-50" : ""
                }`}
              >
                <Image
                  src={image.url}
                  alt={image.alt || "Property image"}
                  fill
                  className="object-cover"
                />

                {/* Drag Handle */}
                <div className="absolute left-2 top-2 rounded bg-white/80 p-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <GripVertical className="h-4 w-4 text-gray-600" />
                </div>

                {/* Cover Badge */}
                {image.isCover && (
                  <div className="absolute left-2 top-2 rounded bg-yellow-500 px-2 py-1 text-xs font-medium text-white">
                    <Star className="mr-1 inline h-3 w-3" />
                    Capa
                  </div>
                )}

                {/* Actions */}
                <div className="absolute bottom-2 right-2 flex gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                  {!image.isCover && (
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => handleSetCover(image.id)}
                      title="Definir como capa"
                    >
                      <Star className="h-4 w-4" />
                    </Button>
                  )}
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(image.id)}
                    title="Excluir"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                {/* Order Number */}
                <div className="absolute bottom-2 left-2 rounded bg-black/50 px-2 py-1 text-xs text-white">
                  {index + 1}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {images.length === 0 && (
        <div className="rounded-lg border bg-white p-8 text-center shadow-sm">
          <ImageIcon className="mx-auto h-12 w-12 text-gray-400" />
          <p className="mt-2 text-gray-600">Nenhuma imagem adicionada ainda</p>
          <p className="text-sm text-gray-500">
            Faca upload de imagens para mostrar sua propriedade
          </p>
        </div>
      )}
    </div>
  );
}
