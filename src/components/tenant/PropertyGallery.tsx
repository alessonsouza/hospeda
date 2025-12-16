"use client";

import { useState } from "react";
import Image from "next/image";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, X, Grid } from "lucide-react";
import type { PropertyImage } from "@prisma/client";

interface PropertyGalleryProps {
  images: PropertyImage[];
  propertyName: string;
}

export function PropertyGallery({
  images,
  propertyName,
}: PropertyGalleryProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const coverImage = images.find((img) => img.isCover) || images[0];
  const otherImages = images.filter((img) => img.id !== coverImage?.id);

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") handlePrevious();
    if (e.key === "ArrowRight") handleNext();
    if (e.key === "Escape") setIsOpen(false);
  };

  if (images.length === 0) {
    return (
      <div className="aspect-[16/9] bg-gray-200 rounded-lg flex items-center justify-center">
        <span className="text-gray-500">Sem imagens</span>
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-2 md:grid-cols-4 md:grid-rows-2">
        {/* Imagem principal (capa) */}
        <div
          className="relative md:col-span-2 md:row-span-2 aspect-[4/3] md:aspect-auto cursor-pointer overflow-hidden rounded-lg"
          onClick={() => {
            setCurrentIndex(0);
            setIsOpen(true);
          }}
        >
          <Image
            src={coverImage.url}
            alt={coverImage.alt || propertyName}
            fill
            className="object-cover hover:scale-105 transition-transform duration-300"
            priority
          />
        </div>

        {/* Outras imagens */}
        {otherImages.slice(0, 4).map((image, index) => (
          <div
            key={image.id}
            className="relative hidden md:block aspect-[4/3] cursor-pointer overflow-hidden rounded-lg"
            onClick={() => {
              setCurrentIndex(index + 1);
              setIsOpen(true);
            }}
          >
            <Image
              src={image.url}
              alt={image.alt || `${propertyName} - Foto ${index + 2}`}
              fill
              className="object-cover hover:scale-105 transition-transform duration-300"
            />
            {index === 3 && otherImages.length > 4 && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <span className="text-white font-medium">
                  +{otherImages.length - 4} fotos
                </span>
              </div>
            )}
          </div>
        ))}

        {/* Botao ver todas as fotos (mobile) */}
        <Button
          variant="outline"
          size="sm"
          className="absolute bottom-4 right-4 md:hidden bg-white"
          onClick={() => setIsOpen(true)}
        >
          <Grid className="h-4 w-4 mr-2" />
          Ver fotos
        </Button>
      </div>

      {/* Modal de galeria */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent
          className="max-w-5xl w-full h-[90vh] p-0 bg-black"
          onKeyDown={handleKeyDown}
        >
          <div className="relative w-full h-full flex items-center justify-center">
            {/* Imagem atual */}
            <div className="relative w-full h-full">
              <Image
                src={images[currentIndex].url}
                alt={
                  images[currentIndex].alt ||
                  `${propertyName} - Foto ${currentIndex + 1}`
                }
                fill
                className="object-contain"
              />
            </div>

            {/* Controles */}
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-4 right-4 text-white hover:bg-white/20"
              onClick={() => setIsOpen(false)}
            >
              <X className="h-6 w-6" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20"
              onClick={handlePrevious}
            >
              <ChevronLeft className="h-8 w-8" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20"
              onClick={handleNext}
            >
              <ChevronRight className="h-8 w-8" />
            </Button>

            {/* Contador */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 text-white px-4 py-2 rounded-full text-sm">
              {currentIndex + 1} / {images.length}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
