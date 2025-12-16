"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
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
import { Loader2, Plus, Trash2, CalendarOff } from "lucide-react";
import type { DateRange } from "react-day-picker";

interface BlockedDate {
  id: string;
  startDate: Date;
  endDate: Date;
  reason: string | null;
}

interface BlockedDatesManagerProps {
  propertyId: string;
  blockedDates: BlockedDate[];
}

export function BlockedDatesManager({
  propertyId,
  blockedDates: initialBlockedDates,
}: BlockedDatesManagerProps) {
  const router = useRouter();
  const [blockedDates, setBlockedDates] =
    useState<BlockedDate[]>(initialBlockedDates);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [reason, setReason] = useState("");

  const handleCreate = async () => {
    if (!dateRange?.from || !dateRange?.to) {
      alert("Selecione um periodo de datas");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/properties/${propertyId}/blocked-dates`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            startDate: dateRange.from.toISOString(),
            endDate: dateRange.to.toISOString(),
            reason: reason || undefined,
          }),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create blocked date");
      }

      const newBlockedDate = await response.json();
      setBlockedDates((prev) => [...prev, newBlockedDate]);
      setIsOpen(false);
      setDateRange(undefined);
      setReason("");
      router.refresh();
    } catch (error) {
      console.error("Error creating blocked date:", error);
      alert(
        error instanceof Error ? error.message : "Erro ao bloquear datas"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (blockId: string) => {
    if (!confirm("Tem certeza que deseja desbloquear estas datas?")) return;

    try {
      const response = await fetch(
        `/api/properties/${propertyId}/blocked-dates/${blockId}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        throw new Error("Failed to delete blocked date");
      }

      setBlockedDates((prev) => prev.filter((bd) => bd.id !== blockId));
      router.refresh();
    } catch (error) {
      console.error("Error deleting blocked date:", error);
      alert("Erro ao desbloquear datas");
    }
  };

  // Get all blocked dates for calendar highlighting
  const disabledDates = blockedDates.flatMap((bd) => {
    const dates: Date[] = [];
    const current = new Date(bd.startDate);
    const end = new Date(bd.endDate);
    while (current <= end) {
      dates.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    return dates;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Bloqueio de Datas</h3>
          <p className="text-sm text-gray-500">
            Bloqueie datas para manutencao, uso pessoal ou outros motivos
          </p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Bloquear Datas
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Bloquear Periodo</DialogTitle>
              <DialogDescription>
                Selecione o periodo que deseja bloquear para reservas
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="flex justify-center">
                <Calendar
                  mode="range"
                  selected={dateRange}
                  onSelect={setDateRange}
                  locale={ptBR}
                  disabled={(date) => date < new Date()}
                  numberOfMonths={1}
                  className="rounded-md border"
                />
              </div>
              {dateRange?.from && dateRange?.to && (
                <div className="rounded-md bg-gray-50 p-3 text-center text-sm">
                  <span className="font-medium">Periodo selecionado: </span>
                  {format(dateRange.from, "dd/MM/yyyy", { locale: ptBR })} -{" "}
                  {format(dateRange.to, "dd/MM/yyyy", { locale: ptBR })}
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="reason">Motivo (opcional)</Label>
                <Input
                  id="reason"
                  placeholder="Ex: Manutencao, Uso pessoal..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsOpen(false)}
                disabled={isLoading}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleCreate}
                disabled={isLoading || !dateRange?.from || !dateRange?.to}
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Bloquear
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Blocked Dates List */}
      {blockedDates.length > 0 ? (
        <div className="rounded-lg border bg-white shadow-sm">
          <div className="divide-y">
            {blockedDates
              .sort(
                (a, b) =>
                  new Date(a.startDate).getTime() -
                  new Date(b.startDate).getTime()
              )
              .map((blockedDate) => (
                <div
                  key={blockedDate.id}
                  className="flex items-center justify-between p-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="rounded-full bg-red-100 p-2">
                      <CalendarOff className="h-5 w-5 text-red-600" />
                    </div>
                    <div>
                      <p className="font-medium">
                        {format(new Date(blockedDate.startDate), "dd/MM/yyyy", {
                          locale: ptBR,
                        })}{" "}
                        -{" "}
                        {format(new Date(blockedDate.endDate), "dd/MM/yyyy", {
                          locale: ptBR,
                        })}
                      </p>
                      <p className="text-sm text-gray-500">
                        {blockedDate.reason || "Sem motivo especificado"}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(blockedDate.id)}
                    className="text-red-600 hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
          </div>
        </div>
      ) : (
        <div className="rounded-lg border bg-white p-8 text-center shadow-sm">
          <CalendarOff className="mx-auto h-12 w-12 text-gray-400" />
          <p className="mt-2 text-gray-600">Nenhuma data bloqueada</p>
          <p className="text-sm text-gray-500">
            Clique em &quot;Bloquear Datas&quot; para adicionar um bloqueio
          </p>
        </div>
      )}

      {/* Calendar Preview */}
      {blockedDates.length > 0 && (
        <div className="rounded-lg border bg-white p-6 shadow-sm">
          <h4 className="mb-4 font-medium">Visualizacao do Calendario</h4>
          <div className="flex justify-center">
            <Calendar
              mode="single"
              locale={ptBR}
              numberOfMonths={2}
              disabled={disabledDates}
              modifiers={{ blocked: disabledDates }}
              modifiersStyles={{
                blocked: { backgroundColor: "#FEE2E2", color: "#991B1B" },
              }}
              className="rounded-md border"
            />
          </div>
          <p className="mt-4 text-center text-sm text-gray-500">
            Datas em vermelho estao bloqueadas
          </p>
        </div>
      )}
    </div>
  );
}
