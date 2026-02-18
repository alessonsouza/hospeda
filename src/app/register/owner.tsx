import { createFileRoute, Link } from "@tanstack/react-router"
import { OwnerRegisterForm } from "@/components/auth/OwnerRegisterForm"

export const Route = createFileRoute("/register/owner")({
  component: OwnerRegisterPage,
})

function OwnerRegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-emerald-600">
              Hospeda
            </h1>
            <p className="text-gray-500 mt-2">Crie sua conta de proprietario</p>
            <p className="text-xs text-gray-400 mt-1">
              Gerencie suas propriedades e reservas
            </p>
          </div>

          <OwnerRegisterForm />

          <div className="mt-6 text-center text-sm">
            <span className="text-gray-500">Ja tem uma conta? </span>
            <Link
              to="/login"
              className="text-emerald-600 hover:text-emerald-700 font-medium"
            >
              Entrar
            </Link>
          </div>

          <div className="mt-4 text-center">
            <Link
              to="/register"
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Registrar como hospede
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
