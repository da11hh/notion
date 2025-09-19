import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { 
  Search, 
  LayoutDashboard, 
  Plus, 
  MoreHorizontal, 
  LogOut, 
  Settings,
  Kanban,
  FileText
} from "lucide-react";
import type { Board, Page } from "@shared/schema";

interface SidebarProps {
  workspaceId: string;
}

export default function Sidebar({ workspaceId }: SidebarProps) {
  const { user } = useAuth() as { user: any };
  const { toast } = useToast();
  const [location] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateBoardOpen, setIsCreateBoardOpen] = useState(false);
  const [isCreatePageOpen, setIsCreatePageOpen] = useState(false);
  const [boardTitle, setBoardTitle] = useState("");
  const [boardDescription, setBoardDescription] = useState("");
  const [pageTitle, setPageTitle] = useState("");

  // Fetch boards
  const { data: boards } = useQuery({
    queryKey: ["/api/workspaces", workspaceId, "boards"],
    enabled: !!workspaceId,
    retry: false,
  }) as { data: Board[] | undefined };

  // Fetch pages
  const { data: pages } = useQuery({
    queryKey: ["/api/workspaces", workspaceId, "pages"],
    enabled: !!workspaceId,
    retry: false,
  }) as { data: Page[] | undefined };

  // Search functionality
  const { data: searchResults } = useQuery({
    queryKey: ["/api/search", workspaceId, searchQuery],
    queryFn: async () => {
      if (!searchQuery.trim()) return null;
      const response = await fetch(`/api/search?workspaceId=${workspaceId}&q=${encodeURIComponent(searchQuery)}`, {
        credentials: "include",
      });
      if (response.ok) {
        return response.json();
      }
      return null;
    },
    enabled: !!searchQuery.trim() && !!workspaceId,
    retry: false,
  });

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

  return (
    <div className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 bg-sidebar-primary rounded-lg flex items-center justify-center">
            <span className="text-sidebar-primary-foreground font-bold text-sm">PT</span>
          </div>
          <div>
            <h1 className="font-semibold text-sm text-sidebar-foreground">ProjecTio</h1>
            <p className="text-xs text-sidebar-foreground/60">Workspace Principal</p>
          </div>
        </div>
        
        {/* Search Bar */}
        <div className="relative">
          <Input 
            type="text" 
            placeholder="Buscar boards e páginas..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-10 bg-sidebar-accent border-sidebar-border text-sidebar-foreground placeholder:text-sidebar-foreground/60"
            data-testid="input-search"
          />
          <div className="absolute right-3 top-2.5">
            <Search className="h-4 w-4 text-sidebar-foreground/60" />
          </div>
          
          {/* Search Results */}
          {searchQuery && searchResults && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-sidebar border border-sidebar-border rounded-md shadow-lg z-50 max-h-64 overflow-y-auto">
              <div className="p-2">
                {searchResults.boards?.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-sidebar-foreground/60 mb-2">Boards</p>
                    {searchResults.boards.map((board: Board) => (
                      <Link key={board.id} href={`/boards/${board.id}`}>
                        <div 
                          className="flex items-center gap-2 px-2 py-1.5 rounded text-sm text-sidebar-foreground hover:bg-sidebar-accent cursor-pointer"
                          onClick={() => setSearchQuery("")}
                          data-testid={`search-board-${board.id}`}
                        >
                          <Kanban className="h-4 w-4" />
                          {board.title}
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
                
                {searchResults.pages?.length > 0 && (
                  <div className={searchResults.boards?.length > 0 ? "mt-3" : ""}>
                    <p className="text-xs font-medium text-sidebar-foreground/60 mb-2">Páginas</p>
                    {searchResults.pages.map((page: Page) => (
                      <Link key={page.id} href={`/pages/${page.id}`}>
                        <div 
                          className="flex items-center gap-2 px-2 py-1.5 rounded text-sm text-sidebar-foreground hover:bg-sidebar-accent cursor-pointer"
                          onClick={() => setSearchQuery("")}
                          data-testid={`search-page-${page.id}`}
                        >
                          <span className="text-base">{page.icon}</span>
                          {page.title}
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
                
                {(!searchResults.boards || searchResults.boards.length === 0) && 
                 (!searchResults.pages || searchResults.pages.length === 0) && (
                  <p className="text-sm text-sidebar-foreground/60 px-2 py-1.5">
                    Nenhum resultado encontrado
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 p-2 space-y-1 overflow-y-auto">
        {/* Dashboard */}
        <Link href="/">
          <Button 
            variant={location === "/" ? "secondary" : "ghost"} 
            className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent"
            data-testid="button-dashboard"
          >
            <LayoutDashboard className="h-4 w-4 mr-3" />
            Dashboard
          </Button>
        </Link>

        <Separator className="my-4 bg-sidebar-border" />

        {/* Projects Section */}
        <div>
          <div className="flex items-center justify-between px-3 py-2">
            <h3 className="text-xs font-semibold text-sidebar-foreground/60 uppercase tracking-wider">
              Projetos
            </h3>
            <Dialog open={isCreateBoardOpen} onOpenChange={setIsCreateBoardOpen}>
              <DialogTrigger asChild>
                <Button 
                  size="sm" 
                  variant="ghost"
                  className="h-auto p-1 text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent"
                  data-testid="button-add-board"
                >
                  <Plus className="h-4 w-4" />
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
                      data-testid="input-sidebar-board-title"
                    />
                  </div>
                  <div>
                    <Label htmlFor="board-description">Descrição (opcional)</Label>
                    <Textarea
                      id="board-description"
                      value={boardDescription}
                      onChange={(e) => setBoardDescription(e.target.value)}
                      placeholder="Descreva o objetivo do board..."
                      data-testid="textarea-sidebar-board-description"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button 
                    variant="outline" 
                    onClick={() => setIsCreateBoardOpen(false)}
                    data-testid="button-sidebar-cancel-board"
                  >
                    Cancelar
                  </Button>
                  <Button 
                    onClick={() => createBoardMutation.mutate()}
                    disabled={!boardTitle.trim() || createBoardMutation.isPending}
                    data-testid="button-sidebar-submit-board"
                  >
                    {createBoardMutation.isPending ? "Criando..." : "Criar Board"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
          
          <div className="space-y-1">
            {boards && boards.length > 0 ? (
              boards.map((board: Board) => (
                <Link key={board.id} href={`/boards/${board.id}`}>
                  <Button 
                    variant={location === `/boards/${board.id}` ? "secondary" : "ghost"}
                    className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent group"
                    data-testid={`button-board-${board.id}`}
                  >
                    <div 
                      className="w-4 h-3 rounded-sm flex-shrink-0 mr-3" 
                      style={{ backgroundColor: board.background || '#3b82f6' }}
                    />
                    <span className="truncate">{board.title}</span>
                    <div className="ml-auto opacity-0 group-hover:opacity-100">
                      <MoreHorizontal className="h-3 w-3" />
                    </div>
                  </Button>
                </Link>
              ))
            ) : (
              <p className="text-xs text-sidebar-foreground/60 px-3 py-2">
                Nenhum board criado
              </p>
            )}
          </div>
        </div>

        {/* Pages Section */}
        <div className="mt-6">
          <div className="flex items-center justify-between px-3 py-2">
            <h3 className="text-xs font-semibold text-sidebar-foreground/60 uppercase tracking-wider">
              Páginas
            </h3>
            <Dialog open={isCreatePageOpen} onOpenChange={setIsCreatePageOpen}>
              <DialogTrigger asChild>
                <Button 
                  size="sm" 
                  variant="ghost"
                  className="h-auto p-1 text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent"
                  data-testid="button-add-page"
                >
                  <Plus className="h-4 w-4" />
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
                    data-testid="input-sidebar-page-title"
                  />
                </div>
                <DialogFooter>
                  <Button 
                    variant="outline" 
                    onClick={() => setIsCreatePageOpen(false)}
                    data-testid="button-sidebar-cancel-page"
                  >
                    Cancelar
                  </Button>
                  <Button 
                    onClick={() => createPageMutation.mutate()}
                    disabled={!pageTitle.trim() || createPageMutation.isPending}
                    data-testid="button-sidebar-submit-page"
                  >
                    {createPageMutation.isPending ? "Criando..." : "Criar Página"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
          
          <div className="space-y-1">
            {pages && pages.length > 0 ? (
              pages.map((page: Page) => (
                <Link key={page.id} href={`/pages/${page.id}`}>
                  <Button 
                    variant={location === `/pages/${page.id}` ? "secondary" : "ghost"}
                    className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent group"
                    data-testid={`button-page-${page.id}`}
                  >
                    <span className="text-base mr-3">{page.icon}</span>
                    <span className="truncate">{page.title}</span>
                    <div className="ml-auto opacity-0 group-hover:opacity-100">
                      <MoreHorizontal className="h-3 w-3" />
                    </div>
                  </Button>
                </Link>
              ))
            ) : (
              <p className="text-xs text-sidebar-foreground/60 px-3 py-2">
                Nenhuma página criada
              </p>
            )}
          </div>
        </div>
      </div>

      {/* User Profile */}
      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
            <span className="text-white text-sm font-medium">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate text-sidebar-foreground">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-sidebar-foreground/60 truncate">
              {user?.email}
            </p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                size="sm" 
                variant="ghost"
                className="h-auto p-1 text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent"
                data-testid="button-user-menu"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem data-testid="menuitem-settings">
                <Settings className="h-4 w-4 mr-2" />
                Configurações
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => window.location.href = "/api/logout"}
                data-testid="menuitem-logout"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sair
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}
