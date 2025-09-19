import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Kanban, FileText, Calendar, Users } from "lucide-react";
import type { Workspace, Board, Page } from "@shared/schema";

export default function Dashboard() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [workspaceId, setWorkspaceId] = useState<string>("");
  const [isCreateBoardOpen, setIsCreateBoardOpen] = useState(false);
  const [isCreatePageOpen, setIsCreatePageOpen] = useState(false);
  const [boardTitle, setBoardTitle] = useState("");
  const [boardDescription, setBoardDescription] = useState("");
  const [pageTitle, setPageTitle] = useState("");

  // Redirect if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Get or create default workspace
  const { data: workspaces, isLoading: workspacesLoading } = useQuery({
    queryKey: ["/api/workspaces"],
    enabled: isAuthenticated,
    retry: false,
  }) as { data: Workspace[] | undefined, isLoading: boolean };

  // Create default workspace if none exists
  const createDefaultWorkspace = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/workspaces", {
        name: "Workspace Principal",
        description: "Seu espaço de trabalho principal"
      });
      return response.json();
    },
    onSuccess: (workspace) => {
      setWorkspaceId(workspace.id);
      queryClient.invalidateQueries({ queryKey: ["/api/workspaces"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create workspace",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (workspaces && workspaces.length > 0) {
      setWorkspaceId(workspaces[0].id);
    } else if (workspaces && workspaces.length === 0 && !createDefaultWorkspace.isPending) {
      createDefaultWorkspace.mutate();
    }
  }, [workspaces]);

  // Fetch boards and pages
  const { data: boards } = useQuery({
    queryKey: ["/api/workspaces", workspaceId, "boards"],
    enabled: !!workspaceId,
    retry: false,
  }) as { data: Board[] | undefined };

  const { data: pages } = useQuery({
    queryKey: ["/api/workspaces", workspaceId, "pages"],
    enabled: !!workspaceId,
    retry: false,
  }) as { data: Page[] | undefined };

  // Create board mutation
  const createBoardMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/boards", {
        title: boardTitle,
        description: boardDescription,
        workspaceId,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workspaces", workspaceId, "boards"] });
      setIsCreateBoardOpen(false);
      setBoardTitle("");
      setBoardDescription("");
      toast({
        title: "Success",
        description: "Board created successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create board",
        variant: "destructive",
      });
    },
  });

  // Create page mutation
  const createPageMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/pages", {
        title: pageTitle,
        workspaceId,
        content: { blocks: [] }
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workspaces", workspaceId, "pages"] });
      setIsCreatePageOpen(false);
      setPageTitle("");
      toast({
        title: "Success",
        description: "Page created successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create page",
        variant: "destructive",
      });
    },
  });

  if (isLoading || workspacesLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="h-full flex">
      <Sidebar workspaceId={workspaceId} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-background border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground" data-testid="text-dashboard-title">
                Dashboard
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Bem-vindo ao seu espaço de trabalho
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <Dialog open={isCreateBoardOpen} onOpenChange={setIsCreateBoardOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-create-board">
                    <Plus className="h-4 w-4 mr-2" />
                    Novo Board
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Criar Novo Board</DialogTitle>
                    <DialogDescription>
                      Crie um board para organizar seus projetos
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="board-title">Título</Label>
                      <Input
                        id="board-title"
                        value={boardTitle}
                        onChange={(e) => setBoardTitle(e.target.value)}
                        placeholder="Ex: Desenvolvimento Web"
                        data-testid="input-board-title"
                      />
                    </div>
                    <div>
                      <Label htmlFor="board-description">Descrição (opcional)</Label>
                      <Textarea
                        id="board-description"
                        value={boardDescription}
                        onChange={(e) => setBoardDescription(e.target.value)}
                        placeholder="Descreva o objetivo do board..."
                        data-testid="textarea-board-description"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button 
                      variant="outline" 
                      onClick={() => setIsCreateBoardOpen(false)}
                      data-testid="button-cancel-board"
                    >
                      Cancelar
                    </Button>
                    <Button 
                      onClick={() => createBoardMutation.mutate()}
                      disabled={!boardTitle.trim() || createBoardMutation.isPending}
                      data-testid="button-submit-board"
                    >
                      {createBoardMutation.isPending ? "Criando..." : "Criar Board"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Dialog open={isCreatePageOpen} onOpenChange={setIsCreatePageOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" data-testid="button-create-page">
                    <Plus className="h-4 w-4 mr-2" />
                    Nova Página
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Criar Nova Página</DialogTitle>
                    <DialogDescription>
                      Crie uma página para documentar e organizar informações
                    </DialogDescription>
                  </DialogHeader>
                  <div>
                    <Label htmlFor="page-title">Título</Label>
                    <Input
                      id="page-title"
                      value={pageTitle}
                      onChange={(e) => setPageTitle(e.target.value)}
                      placeholder="Ex: Documentação do Projeto"
                      data-testid="input-page-title"
                    />
                  </div>
                  <DialogFooter>
                    <Button 
                      variant="outline" 
                      onClick={() => setIsCreatePageOpen(false)}
                      data-testid="button-cancel-page"
                    >
                      Cancelar
                    </Button>
                    <Button 
                      onClick={() => createPageMutation.mutate()}
                      disabled={!pageTitle.trim() || createPageMutation.isPending}
                      data-testid="button-submit-page"
                    >
                      {createPageMutation.isPending ? "Criando..." : "Criar Página"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto space-y-8">
            {/* Recent Boards */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Kanban className="h-5 w-5" />
                  Boards Recentes
                </h2>
              </div>

              {boards && boards.length > 0 ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {boards.map((board: Board) => (
                    <Link key={board.id} href={`/boards/${board.id}`}>
                      <Card className="cursor-pointer hover:shadow-md transition-shadow" data-testid={`card-board-${board.id}`}>
                        <CardHeader className="pb-3">
                          <div className="w-full h-2 rounded-full mb-3" style={{ backgroundColor: board.background || '#3b82f6' }} />
                          <CardTitle className="text-lg">{board.title}</CardTitle>
                          {board.description && (
                            <CardDescription className="line-clamp-2">
                              {board.description}
                            </CardDescription>
                          )}
                        </CardHeader>
                      </Card>
                    </Link>
                  ))}
                </div>
              ) : (
                <Card className="border-dashed" data-testid="empty-boards">
                  <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                    <Kanban className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">Nenhum board encontrado</h3>
                    <p className="text-muted-foreground mb-4">Crie seu primeiro board para começar a organizar projetos</p>
                    <Button onClick={() => setIsCreateBoardOpen(true)} data-testid="button-empty-create-board">
                      <Plus className="h-4 w-4 mr-2" />
                      Criar Board
                    </Button>
                  </CardContent>
                </Card>
              )}
            </section>

            {/* Recent Pages */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Páginas Recentes
                </h2>
              </div>

              {pages && pages.length > 0 ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {pages.map((page: Page) => (
                    <Link key={page.id} href={`/pages/${page.id}`}>
                      <Card className="cursor-pointer hover:shadow-md transition-shadow" data-testid={`card-page-${page.id}`}>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-lg">
                            <span className="text-xl">{page.icon}</span>
                            {page.title}
                          </CardTitle>
                          <CardDescription>
                            Atualizada {new Date(page.updatedAt || page.createdAt || Date.now()).toLocaleDateString('pt-BR')}
                          </CardDescription>
                        </CardHeader>
                      </Card>
                    </Link>
                  ))}
                </div>
              ) : (
                <Card className="border-dashed" data-testid="empty-pages">
                  <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                    <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">Nenhuma página encontrada</h3>
                    <p className="text-muted-foreground mb-4">Crie sua primeira página para começar a documentar</p>
                    <Button variant="outline" onClick={() => setIsCreatePageOpen(true)} data-testid="button-empty-create-page">
                      <Plus className="h-4 w-4 mr-2" />
                      Criar Página
                    </Button>
                  </CardContent>
                </Card>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
