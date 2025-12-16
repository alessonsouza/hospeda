"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format, isAfter, isBefore, isWithinInterval } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Loader2, Plus, Trash2, Edit, DollarSign, CalendarDays } from "lucide-react";
import type { DateRange } from "react-day-picker";

interface SeasonPrice {
  id: string;
  name: string;
  startDate: Date;
  endDate: Date;
  price: number;
  minNights: number | null;
}

interface SeasonalPricesManagerProps {
  propertyId: string;
  seasonPrices: SeasonPrice[];
  basePrice: number;
}

export function SeasonalPricesManager({
  propertyId,
  seasonPrices: initialSeasonPrices,
  basePrice,
}: SeasonalPricesManagerProps) {
  const router = useRouter();
  const [seasonPrices, setSeasonPrices] = useState<SeasonPrice[]>(initialSeasonPrices);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [editingPrice, setEditingPrice] = useState<SeasonPrice | null>(null);
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [minNights, setMinNights] = useState("");

  const resetForm = () => {
    setDateRange(undefined);
    setName("");
    setPrice("");
    setMinNights("");
    setEditingPrice(null);
  };

  const openCreateDialog = () => {
    resetForm();
    setIsOpen(true);
  };

  const openEditDialog = (seasonPrice: SeasonPrice) => {
    setEditingPrice(seasonPrice);
    setDateRange({
      from: new Date(seasonPrice.startDate),
      to: new Date(seasonPrice.endDate),
    });
    setName(seasonPrice.name);
    setPrice((seasonPrice.price / 100).toString());
    setMinNights(seasonPrice.minNights?.toString() || "");
    setIsOpen(true);
  };

  const handleSave = async () => {
    if (!dateRange?.from || !dateRange?.to) {
      alert("Selecione um periodo de datas");
      return;
    }

    if (!name.trim()) {
      alert("Informe um nome para o periodo");
      return;
    }

    if (!price || parseFloat(price) <= 0) {
      alert("Informe um preco valido");
      return;
    }

    setIsLoading(true);
    try {
      const priceInCents = Math.round(parseFloat(price) * 100);
      const minNightsValue = minNights ? parseInt(minNights, 10) : null;

      const url = editingPrice
        ? `/api/properties/${propertyId}/season-prices/${editingPrice.id}`
        : `/api/properties/${propertyId}/season-prices`;

      const response = await fetch(url, {
        method: editingPrice ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          startDate: dateRange.from.toISOString(),
          endDate: dateRange.to.toISOString(),
          price: priceInCents,
          minNights: minNightsValue,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to save seasonal price");
      }

      const savedPrice = await response.json();

      if (editingPrice) {
        setSeasonPrices((prev) =>
          prev.map((sp) => (sp.id === editingPrice.id ? savedPrice : sp))
        );
      } else {
        setSeasonPrices((prev) => [...prev, savedPrice]);
      }

      setIsOpen(false);
      resetForm();
      router.refresh();
    } catch (error) {
      console.error("Error saving seasonal price:", error);
      alert(
        error instanceof Error ? error.message : "Erro ao salvar preco sazonal"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (priceId: string) => {
    if (!confirm("Tem certeza que deseja excluir este preco sazonal?")) return;

    try {
      const response = await fetch(
        `/api/properties/${propertyId}/season-prices/${priceId}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        throw new Error("Failed to delete seasonal price");
      }

      setSeasonPrices((prev) => prev.filter((sp) => sp.id !== priceId));
      router.refresh();
    } catch (error) {
      console.error("Error deleting seasonal price:", error);
      alert("Erro ao excluir preco sazonal");
    }
  };

  const getStatus = (seasonPrice: SeasonPrice) => {
    const now = new Date();
    const start = new Date(seasonPrice.startDate);
    const end = new Date(seasonPrice.endDate);

    if (isWithinInterval(now, { start, end })) {
      return { label: "Ativo", className: "bg-green-100 text-green-800" };
    }
    if (isBefore(now, start)) {
      return { label: "Futuro", className: "bg-blue-100 text-blue-800" };
    }
    return { label: "Passado", className: "bg-gray-100 text-gray-800" };
  };

  // Get dates to highlight in calendar
  const getHighlightedDates = () => {
    const dates: { date: Date; price: number }[] = [];
    seasonPrices.forEach((sp) => {
      const current = new Date(sp.startDate);
      const end = new Date(sp.endDate);
      while (current <= end) {
        dates.push({ date: new Date(current), price: sp.price });
        current.setDate(current.getDate() + 1);
      }
    });
    return dates;
  };

  const seasonDates = getHighlightedDates().map((d) => d.date);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Precos Sazonais</h3>
          <p className="text-sm text-gray-500">
            Defina precos especiais para periodos como alta temporada, feriados e eventos
          </p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreateDialog}>
              <Plus className="mr-2 h-4 w-4" />
              Novo Preco Sazonal
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[550px]">
            <DialogHeader>
              <DialogTitle>
                {editingPrice ? "Editar Preco Sazonal" : "Novo Preco Sazonal"}
              </DialogTitle>
              <DialogDescription>
                Configure um preco especial para um periodo especifico
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {/* Name */}
              <div className="space-y-2">
                <Label htmlFor="name">Nome do Periodo</Label>
                <Input
                  id="name"
                  placeholder="Ex: Alta Temporada, Carnaval, Natal..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              {/* Calendar */}
              <div className="flex justify-center">
                <Calendar
                  mode="range"
                  selected={dateRange}
                  onSelect={setDateRange}
                  locale={ptBR}
                  numberOfMonths={1}
                  className="rounded-md border"
                />
              </div>

              {dateRange?.from && dateRange?.to && (
                <div className="rounded-md bg-gray-50 p-3 text-center text-sm">
                  <span className="font-medium">Periodo: </span>
                  {format(dateRange.from, "dd/MM/yyyy", { locale: ptBR })} -{" "}
                  {format(dateRange.to, "dd/MM/yyyy", { locale: ptBR })}
                </div>
              )}

              {/* Price and Min Nights */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Preco por Noite (R$)</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="250.00"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                  <p className="text-xs text-gray-500">
                    Base atual: R$ {(basePrice / 100).toFixed(2)}
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="minNights">Min. Noites (opcional)</Label>
                  <Input
                    id="minNights"
                    type="number"
                    min="1"
                    placeholder="3"
                    value={minNights}
                    onChange={(e) => setMinNights(e.target.value)}
                  />
                  <p className="text-xs text-gray-500">
                    Deixe vazio para usar padrao
                  </p>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setIsOpen(false);
                  resetForm();
                }}
                disabled={isLoading}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSave}
                disabled={isLoading || !dateRange?.from || !dateRange?.to || !name.trim() || !price}
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {editingPrice ? "Salvar" : "Criar"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Season Prices List */}
      {seasonPrices.length > 0 ? (
        <div className="rounded-lg border bg-white shadow-sm">
          <div className="divide-y">
            {seasonPrices
              .sort(
                (a, b) =>
                  new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
              )
              .map((seasonPrice) => {
                const status = getStatus(seasonPrice);
                return (
                  <div
                    key={seasonPrice.id}
                    className="flex items-center justify-between p-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="rounded-full bg-green-100 p-2">
                        <DollarSign className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{seasonPrice.name}</p>
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-medium ${status.className}`}
                          >
                            {status.label}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500">
                          {format(new Date(seasonPrice.startDate), "dd/MM/yyyy", {
                            locale: ptBR,
                          })}{" "}
                          -{" "}
                          {format(new Date(seasonPrice.endDate), "dd/MM/yyyy", {
                            locale: ptBR,
                          })}
                        </p>
                        <div className="mt-1 flex items-center gap-3 text-sm">
                          <span className="font-medium text-green-600">
                            R$ {(seasonPrice.price / 100).toFixed(2)}/noite
                          </span>
                          {seasonPrice.minNights && (
                            <span className="text-gray-500">
                              Min. {seasonPrice.minNights} noites
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(seasonPrice)}
                        className="text-gray-600 hover:bg-gray-100 hover:text-gray-800"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(seasonPrice.id)}
                        className="text-red-600 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      ) : (
        <div className="rounded-lg border bg-white p-8 text-center shadow-sm">
          <CalendarDays className="mx-auto h-12 w-12 text-gray-400" />
          <p className="mt-2 text-gray-600">Nenhum preco sazonal configurado</p>
          <p className="text-sm text-gray-500">
            Todas as datas usarao o preco base de R$ {(basePrice / 100).toFixed(2)}/noite
          </p>
        </div>
      )}

      {/* Calendar Preview */}
      {seasonPrices.length > 0 && (
        <div className="rounded-lg border bg-white p-6 shadow-sm">
          <h4 className="mb-4 font-medium">Visualizacao do Calendario</h4>
          <div className="flex justify-center">
            <Calendar
              mode="single"
              locale={ptBR}
              numberOfMonths={2}
              modifiers={{ seasonal: seasonDates }}
              modifiersStyles={{
                seasonal: { backgroundColor: "#DCFCE7", color: "#166534" },
              }}
              className="rounded-md border"
            />
          </div>
          <p className="mt-4 text-center text-sm text-gray-500">
            Datas em verde possuem precos sazonais configurados
          </p>
        </div>
      )}

      {/* Info Box */}
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
        <h4 className="mb-2 font-medium text-blue-800">Como funciona</h4>
        <ul className="list-inside list-disc text-sm text-blue-700">
          <li>Precos sazonais tem prioridade sobre o preco base</li>
          <li>Se houver sobreposicao de periodos, nao sera permitido criar</li>
          <li>O hospede vera o preco detalhado por noite na reserva</li>
          <li>O minimo de noites sazonal sobrescreve o padrao da propriedade</li>
        </ul>
      </div>
    </div>
  );
}
