import { createFileRoute, useNavigate, Link } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { db, extraService } from "@/db"
import { eq } from "drizzle-orm"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { ArrowLeft, Save, Upload, X, Image as ImageIcon, Smile } from "lucide-react"
import { useState, useEffect, useRef } from "react"

const getServiceFn = createServerFn({ method: "GET" })
  .inputValidator((data: { id: string }) => data)
  .handler(async ({ data }) => {
    const service = await db.query.extraService.findFirst({
      where: eq(extraService.id, data.id),
      with: {
        propertyExtraServices: {
          with: {
            property: {
              columns: { id: true, name: true },
            },
          },
        },
      },
    })

    if (!service) {
      throw new Error("Servico nao encontrado")
    }

    return {
      ...service,
      propertyCount: service.propertyExtraServices.length,
    }
  })

const updateServiceFn = createServerFn({ method: "POST" })
  .inputValidator(
    (data: {
      id: string
      name: string
      description: string
      price: number | null
      priceType: string
      icon: string | null
      image: string | null
      category: string
      isActive: boolean
    }) => data
  )
  .handler(async ({ data }) => {
    await db
      .update(extraService)
      .set({
        name: data.name,
        description: data.description,
        price: data.price,
        priceType: data.priceType,
        icon: data.icon,
        image: data.image,
        category: data.category,
        isActive: data.isActive,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(extraService.id, data.id))

    return { success: true }
  })

export const Route = createFileRoute("/admin/services/$id")({
  loader: async ({ params }) => {
    return getServiceFn({ data: { id: params.id } })
  },
  component: EditServicePage,
})

const emojiOptions = [
  "🍞",
  "🍳",
  "☕",
  "🥐",
  "🧀",
  "🍾",
  "🥂",
  "🍷",
  "🎉",
  "🎊",
  "💐",
  "🌹",
  "🕯️",
  "🎈",
  "💝",
  "🛒",
  "🧺",
  "🎁",
  "✨",
  "⭐",
]

function EditServicePage() {
  const service = Route.useLoaderData()
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [visualType, setVisualType] = useState<"emoji" | "image">("emoji")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    priceType: "fixed",
    icon: "✨",
    image: "",
    category: "other",
    isActive: true,
  })

  useEffect(() => {
    if (service) {
      const hasImage = !!service.image
      setVisualType(hasImage ? "image" : "emoji")
      setForm({
        name: service.name,
        description: service.description || "",
        price: service.price ? (service.price / 100).toFixed(2) : "",
        priceType: service.priceType,
        icon: service.icon || "✨",
        image: service.image || "",
        category: service.category,
        isActive: service.isActive,
      })
    }
  }, [service])

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    const formData = new FormData()
    formData.append("file", file)

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) throw new Error("Upload failed")

      const data = await response.json()
      setForm({ ...form, image: data.url, icon: "" })
    } catch (error) {
      console.error("Erro no upload:", error)
      alert("Erro ao fazer upload da imagem")
    } finally {
      setUploading(false)
    }
  }

  const removeImage = () => {
    setForm({ ...form, image: "", icon: "✨" })
    setVisualType("emoji")
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const price =
        form.priceType === "quote"
          ? null
          : Math.round(parseFloat(form.price || "0") * 100)

      await updateServiceFn({
        data: {
          id: service.id,
          name: form.name,
          description: form.description,
          price,
          priceType: form.priceType,
          icon: visualType === "emoji" ? form.icon : null,
          image: visualType === "image" ? form.image : null,
          category: form.category,
          isActive: form.isActive,
        },
      })

      navigate({ to: "/admin/services" })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/admin/services">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Editar Servico</h1>
          <p className="text-gray-500 mt-1">{service.name}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Informacoes do Servico</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Property Count Info */}
            {service.propertyCount > 0 && (
              <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                <p className="text-sm text-emerald-700">
                  Este servico esta vinculado a{" "}
                  <strong>
                    {service.propertyCount}{" "}
                    {service.propertyCount === 1 ? "propriedade" : "propriedades"}
                  </strong>
                </p>
              </div>
            )}

            {/* Visual Type Toggle */}
            <div className="space-y-4">
              <Label>Representacao Visual</Label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setVisualType("emoji")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition-colors ${
                    visualType === "emoji"
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <Smile className="h-4 w-4" />
                  Emoji
                </button>
                <button
                  type="button"
                  onClick={() => setVisualType("image")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition-colors ${
                    visualType === "image"
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <ImageIcon className="h-4 w-4" />
                  Foto
                </button>
              </div>

              {/* Emoji Selector */}
              {visualType === "emoji" && (
                <div className="flex flex-wrap gap-2">
                  {emojiOptions.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setForm({ ...form, icon: emoji })}
                      className={`w-10 h-10 text-xl rounded-lg border-2 transition-colors ${
                        form.icon === emoji
                          ? "border-emerald-500 bg-emerald-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}

              {/* Image Upload */}
              {visualType === "image" && (
                <div className="space-y-3">
                  {form.image ? (
                    <div className="relative w-32 h-32">
                      <img
                        src={form.image}
                        alt="Preview"
                        className="w-full h-full object-cover rounded-lg border"
                      />
                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-emerald-500 hover:bg-emerald-50 transition-colors"
                    >
                      {uploading ? (
                        <div className="animate-spin h-6 w-6 border-2 border-emerald-500 border-t-transparent rounded-full" />
                      ) : (
                        <>
                          <Upload className="h-6 w-6 text-gray-400" />
                          <span className="text-xs text-gray-500 mt-1">Upload</span>
                        </>
                      )}
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <p className="text-xs text-gray-500">
                    Recomendado: imagem quadrada, minimo 200x200px
                  </p>
                </div>
              )}
            </div>

            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Nome do Servico</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ex: Amanhecer Itaype"
                required
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Descricao</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Descreva o servico oferecido..."
                rows={4}
              />
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label>Categoria</Label>
              <Select
                value={form.category}
                onValueChange={(value) => setForm({ ...form, category: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="food">Alimentacao</SelectItem>
                  <SelectItem value="celebration">Celebracao</SelectItem>
                  <SelectItem value="decoration">Decoracao</SelectItem>
                  <SelectItem value="convenience">Conveniencia</SelectItem>
                  <SelectItem value="other">Outros</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Price Type */}
            <div className="space-y-2">
              <Label>Tipo de Preco</Label>
              <Select
                value={form.priceType}
                onValueChange={(value) => setForm({ ...form, priceType: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fixed">Preco fixo</SelectItem>
                  <SelectItem value="variable">Preco variavel</SelectItem>
                  <SelectItem value="quote">Sob consulta</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Price (only if not "quote") */}
            {form.priceType !== "quote" && (
              <div className="space-y-2">
                <Label htmlFor="price">Preco (R$)</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="0,00"
                />
              </div>
            )}

            {/* Active Status */}
            <div className="flex items-center justify-between">
              <div>
                <Label>Servico Ativo</Label>
                <p className="text-sm text-gray-500">
                  Servicos ativos aparecem no site
                </p>
              </div>
              <Switch
                checked={form.isActive}
                onCheckedChange={(checked) =>
                  setForm({ ...form, isActive: checked })
                }
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Link to="/admin/services">
                <Button type="button" variant="outline">
                  Cancelar
                </Button>
              </Link>
              <Button type="submit" disabled={saving}>
                <Save className="h-4 w-4 mr-2" />
                {saving ? "Salvando..." : "Salvar Alteracoes"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
