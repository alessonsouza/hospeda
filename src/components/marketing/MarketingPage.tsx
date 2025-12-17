import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  CreditCard,
  Globe,
  LayoutDashboard,
  Mail,
  Smartphone,
} from "lucide-react";

const features = [
  {
    icon: Globe,
    title: "Seu proprio site",
    description:
      "Crie um site profissional para sua propriedade em minutos, sem precisar de conhecimentos tecnicos.",
  },
  {
    icon: Calendar,
    title: "Calendario de reservas",
    description:
      "Gerencie disponibilidade e reservas de forma visual e intuitiva.",
  },
  {
    icon: CreditCard,
    title: "Pagamentos integrados",
    description:
      "Receba pagamentos via PIX diretamente na sua conta, sem intermediarios.",
  },
  {
    icon: LayoutDashboard,
    title: "Painel administrativo",
    description:
      "Dashboard completo para gerenciar propriedades, reservas e hospedes.",
  },
  {
    icon: Mail,
    title: "Notificacoes automaticas",
    description:
      "Emails automaticos de confirmacao, lembretes e instrucoes para hospedes.",
  },
  {
    icon: Smartphone,
    title: "Responsivo",
    description: "Site otimizado para celulares, tablets e computadores.",
  },
];

export function MarketingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold text-emerald-600">
            Hospeda
          </Link>
          <nav className="flex items-center gap-6">
            <Link
              to="/pricing"
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              Precos
            </Link>
            <Link
              to="/login"
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              Entrar
            </Link>
            <Link
              to="/register"
              className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
            >
              Comecar gratis
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-gradient-to-b from-emerald-50 to-white py-20">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl md:text-6xl">
              Gerencie suas hospedagens
              <span className="block text-emerald-600">de forma simples</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600">
              Plataforma completa para proprietarios de cabanas, chales e casas
              de temporada. Crie seu site, gerencie reservas e receba pagamentos
              em um so lugar.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link to="/register">
                <Button
                  size="lg"
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  Comecar gratis
                </Button>
              </Link>
              <Link to="/pricing">
                <Button size="lg" variant="outline">
                  Ver precos
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center">
              <h2 className="text-3xl font-bold tracking-tight text-gray-900">
                Tudo que voce precisa para gerenciar suas hospedagens
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-600">
                Ferramentas poderosas e faceis de usar para transformar a gestao
                da sua propriedade.
              </p>
            </div>
            <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-lg border bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-100">
                    <feature.icon className="h-6 w-6 text-emerald-600" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-gray-900">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-gray-600">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-emerald-600 py-16">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white">
              Pronto para comecar?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-emerald-100">
              Crie sua conta gratis e comece a receber reservas ainda hoje.
            </p>
            <Link to="/register">
              <Button
                size="lg"
                className="mt-8 bg-white text-emerald-600 hover:bg-gray-100"
              >
                Criar conta gratis
              </Button>
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t bg-gray-50 py-8">
        <div className="container mx-auto px-4 text-center text-sm text-gray-600">
          &copy; {new Date().getFullYear()} Hospeda. Todos os direitos
          reservados.
        </div>
      </footer>
    </div>
  );
}
