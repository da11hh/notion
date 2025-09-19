import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, BarChart3, FileText, Kanban } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">PT</span>
            </div>
            <h1 className="font-bold text-xl">ProjecTio</h1>
          </div>
          
          <Button 
            onClick={() => window.location.href = '/api/login'} 
            data-testid="button-login"
            className="flex items-center gap-2"
          >
            Entrar <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Trello + Notion<br />em uma única plataforma
          </h1>
          
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            Combine a gestão visual de projetos do Trello com a flexibilidade de documentação do Notion. 
            Organize projetos, capture conhecimento e colabore de forma eficiente.
          </p>
          
          <Button 
            size="lg" 
            onClick={() => window.location.href = '/api/login'}
            data-testid="button-start"
            className="text-lg px-8 py-6"
          >
            Começar agora <ArrowRight className="h-5 w-5 ml-2" />
          </Button>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Tudo que você precisa em um só lugar
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <Card className="text-center">
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Kanban className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle>Boards Kanban</CardTitle>
                <CardDescription>
                  Organize projetos com boards visuais, listas e cards arrastar e soltar
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <FileText className="h-6 w-6 text-purple-600" />
                </div>
                <CardTitle>Páginas Flexíveis</CardTitle>
                <CardDescription>
                  Crie documentação rica com blocos de conteúdo personalizáveis
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="h-6 w-6 text-green-600" />
                </div>
                <CardTitle>Gestão Completa</CardTitle>
                <CardDescription>
                  Combine projetos e conhecimento em workspaces organizados
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-6">
            Pronto para transformar sua produtividade?
          </h2>
          <p className="text-xl opacity-90 mb-8">
            Junte-se à nova era da gestão de projetos e conhecimento
          </p>
          <Button 
            size="lg" 
            variant="secondary"
            onClick={() => window.location.href = '/api/login'}
            data-testid="button-cta"
            className="text-lg px-8 py-6"
          >
            Começar gratuitamente
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-white border-t">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; 2025 ProjecTio. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
