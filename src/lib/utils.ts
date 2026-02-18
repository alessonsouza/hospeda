import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove acentos
    .replace(/[^a-z0-9]+/g, "-") // Substitui caracteres especiais
    .replace(/^-+|-+$/g, "") // Remove hifens no inicio/fim
    .substring(0, 50) // Limita tamanho
}

export function generateId(): string {
  return crypto.randomUUID()
}
