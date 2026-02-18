import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"
import { Link } from "@tanstack/react-router"

const createUserSchema = z.object({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  email: z.string().email("Email invalido"),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
  phone: z.string().optional(),
})

const editUserSchema = z.object({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  phone: z.string().optional(),
})

type CreateUserFormData = z.infer<typeof createUserSchema>
type EditUserFormData = z.infer<typeof editUserSchema>

interface UserData {
  id: string
  name: string
  email: string
  phone: string | null
  role: string
}

interface UserFormProps {
  user?: UserData
  onSuccess: () => void
}

export function UserForm({ user, onSuccess }: UserFormProps) {
  const isEditing = !!user
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateUserFormData | EditUserFormData>({
    resolver: zodResolver(isEditing ? editUserSchema : createUserSchema),
    defaultValues: user
      ? {
          name: user.name,
          phone: user.phone || "",
        }
      : undefined,
  })

  const onSubmit = async (data: CreateUserFormData | EditUserFormData) => {
    setIsLoading(true)
    setError(null)

    try {
      if (isEditing) {
        // Update existing user
        const response = await fetch(`/api/users/${user.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        })

        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.error || "Erro ao atualizar usuario")
        }
      } else {
        // Create new user
        const response = await fetch("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        })

        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.error || "Erro ao criar usuario")
        }
      }

      onSuccess()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar usuario")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {isEditing ? "Informacoes do Usuario" : "Dados do Colaborador"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="name">Nome</Label>
            <Input
              id="name"
              type="text"
              placeholder="Nome completo"
              {...register("name")}
            />
            {errors.name && (
              <p className="text-sm text-red-500">{errors.name.message}</p>
            )}
          </div>

          {!isEditing && (
            <>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="email@exemplo.com"
                  {...register("email" as keyof CreateUserFormData)}
                />
                {(errors as any).email && (
                  <p className="text-sm text-red-500">
                    {(errors as any).email.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Senha</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="******"
                  {...register("password" as keyof CreateUserFormData)}
                />
                {(errors as any).password && (
                  <p className="text-sm text-red-500">
                    {(errors as any).password.message}
                  </p>
                )}
              </div>
            </>
          )}

          {isEditing && (
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" value={user.email} disabled />
              <p className="text-xs text-gray-500">
                O email nao pode ser alterado
              </p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="phone">Telefone (opcional)</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="(11) 99999-9999"
              {...register("phone")}
            />
            {errors.phone && (
              <p className="text-sm text-red-500">{errors.phone.message}</p>
            )}
          </div>

          {!isEditing && (
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-sm text-gray-600">
                O colaborador tera acesso ao painel administrativo com
                permissoes limitadas. Ele podera visualizar reservas e
                propriedades, mas nao podera alterar configuracoes do sistema.
              </p>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEditing ? "Salvar Alteracoes" : "Criar Colaborador"}
            </Button>
            <Link to="/admin/users">
              <Button type="button" variant="outline">
                Cancelar
              </Button>
            </Link>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
