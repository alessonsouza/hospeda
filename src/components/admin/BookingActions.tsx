"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { MoreHorizontal, CheckCircle, XCircle, Loader2 } from "lucide-react";

interface BookingActionsProps {
  bookingId: string;
  currentStatus: string;
}

export function BookingActions({
  bookingId,
  currentStatus,
}: BookingActionsProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<"confirm" | "cancel" | null>(
    null
  );

  const handleAction = async (action: "confirm" | "cancel") => {
    setPendingAction(action);
    setDialogOpen(true);
  };

  const confirmAction = async () => {
    if (!pendingAction) return;

    setIsLoading(true);
    try {
      const newStatus = pendingAction === "confirm" ? "confirmed" : "cancelled";
      const response = await fetch(`/api/bookings/${bookingId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error("Falha ao atualizar reserva");
      }

      router.refresh();
    } catch (error) {
      console.error("Erro ao atualizar reserva:", error);
      alert("Erro ao atualizar reserva. Tente novamente.");
    } finally {
      setIsLoading(false);
      setDialogOpen(false);
      setPendingAction(null);
    }
  };

  if (currentStatus === "cancelled") {
    return null;
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" disabled={isLoading}>
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <MoreHorizontal className="h-4 w-4" />
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {currentStatus === "pending" && (
            <DropdownMenuItem onClick={() => handleAction("confirm")}>
              <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
              Confirmar reserva
            </DropdownMenuItem>
          )}
          {currentStatus !== "cancelled" && (
            <DropdownMenuItem
              onClick={() => handleAction("cancel")}
              className="text-red-600"
            >
              <XCircle className="mr-2 h-4 w-4" />
              Cancelar reserva
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {pendingAction === "confirm"
                ? "Confirmar reserva?"
                : "Cancelar reserva?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pendingAction === "confirm"
                ? "Ao confirmar, o hospede sera notificado que o pagamento foi recebido."
                : "Ao cancelar, a reserva sera marcada como cancelada e as datas serao liberadas."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isLoading}>Voltar</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmAction}
              disabled={isLoading}
              className={
                pendingAction === "cancel"
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-green-600 hover:bg-green-700"
              }
            >
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {pendingAction === "confirm" ? "Confirmar" : "Cancelar reserva"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
