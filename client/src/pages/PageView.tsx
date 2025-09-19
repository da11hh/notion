import { useEffect, useState } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/Sidebar";
import RichEditor from "@/components/RichEditor";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Save, MessageCircle } from "lucide-react";
import type { Page } from "@shared/schema";

export default function PageView() {
  const { pageId } = useParams<{ pageId: string }>();
  const { isAuthenticated, isLoading, user } = useAuth() as { isAuthenticated: boolean, isLoading: boolean, user: any };
  const { toast } = useToast();
  const [pageTitle, setPageTitle] = useState("");
  const [pageIcon, setPageIcon] = useState("📄");
  const [content, setContent] = useState<any>({ blocks: [] });
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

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

  // Fetch page details
  const { data: page, isLoading: pageLoading } = useQuery({
    queryKey: ["/api/pages", pageId],
    enabled: !!pageId && isAuthenticated,
    retry: false,
  }) as { data: Page | undefined, isLoading: boolean };

  // Update local state when page loads
  useEffect(() => {
    if (page) {
      setPageTitle(page.title);
      setPageIcon(page.icon || "📄");
      setContent(page.content || { blocks: [] });
    }
  }, [page]);

  // Save page mutation
  const savePageMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("PUT", `/api/pages/${pageId}`, {
        title: pageTitle,
        icon: pageIcon,
        content,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pages", pageId] });
      setHasUnsavedChanges(false);
      toast({
        title: "Success",
        description: "Page saved successfully",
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
        description: "Failed to save page",
        variant: "destructive",
      });
    },
  });

  const handleTitleChange = (newTitle: string) => {
    setPageTitle(newTitle);
    setHasUnsavedChanges(true);
  };

  const handleContentChange = (newContent: any) => {
    setContent(newContent);
    setHasUnsavedChanges(true);
  };

  const handleSave = () => {
    savePageMutation.mutate();
  };

  // Auto-save on Ctrl+S
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (hasUnsavedChanges) {
          handleSave();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [hasUnsavedChanges]);

  if (isLoading || pageLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading page...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !page) {
    return null;
  }

  return (
    <div className="h-full flex">
      <Sidebar workspaceId={page.workspaceId} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-background border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl" data-testid={`text-page-icon-${page.id}`}>
                {pageIcon}
              </span>
              <Input
                value={pageTitle}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="text-2xl font-bold border-none shadow-none px-0 bg-transparent"
                placeholder="Título da página..."
                data-testid={`input-page-title-${page.id}`}
              />
            </div>
            
            <div className="flex items-center gap-3">
              {hasUnsavedChanges && (
                <span className="text-sm text-muted-foreground">
                  Alterações não salvas
                </span>
              )}
              <Button 
                onClick={handleSave}
                disabled={!hasUnsavedChanges || savePageMutation.isPending}
                data-testid="button-save-page"
                className="flex items-center gap-2"
              >
                <Save className="h-4 w-4" />
                {savePageMutation.isPending ? "Salvando..." : "Salvar"}
              </Button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Main Content */}
          <div className="flex-1 overflow-y-auto">
            <div className="max-w-4xl mx-auto px-8 py-12">
              <RichEditor
                content={content}
                onChange={handleContentChange}
                placeholder="Comece a escrever ou digite / para ver comandos..."
                data-testid="rich-editor"
              />
            </div>
          </div>

          {/* Page Sidebar */}
          <div className="w-64 border-l border-border bg-muted">
            <div className="p-4 space-y-6">
              {/* Page Info */}
              <div>
                <h4 className="font-semibold mb-3">Informações</h4>
                <div className="text-sm space-y-2 text-muted-foreground">
                  <div>
                    <span className="font-medium">Criada:</span>{" "}
                    {new Date(page.createdAt || Date.now()).toLocaleDateString('pt-BR')}
                  </div>
                  <div>
                    <span className="font-medium">Atualizada:</span>{" "}
                    {new Date(page.updatedAt || page.createdAt || Date.now()).toLocaleDateString('pt-BR')}
                  </div>
                </div>
              </div>

              <Separator />

              {/* Page Outline */}
              <div>
                <h4 className="font-semibold mb-3">Estrutura</h4>
                <div className="space-y-1 text-sm">
                  {content.blocks?.filter((block: any) => block.type === 'heading').map((block: any, index: number) => (
                    <button
                      key={index}
                      className="w-full text-left px-2 py-1 rounded hover:bg-accent transition-colors truncate"
                      data-testid={`outline-item-${index}`}
                    >
                      {block.content?.text || `Heading ${index + 1}`}
                    </button>
                  )) || (
                    <p className="text-muted-foreground text-xs">
                      Nenhum cabeçalho encontrado
                    </p>
                  )}
                </div>
              </div>

              <Separator />

              {/* Comments */}
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <MessageCircle className="h-4 w-4" />
                  Comentários
                </h4>
                <div className="space-y-3">
                  {/* Placeholder for comments */}
                  <Card>
                    <CardContent className="p-3">
                      <div className="flex items-start gap-2 mb-2">
                        <div className="w-6 h-6 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm" data-testid="comment-author">
                            {user?.firstName} {user?.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            há 2 horas
                          </p>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Ótima estruturação do conteúdo!
                      </p>
                    </CardContent>
                  </Card>
                  
                  {/* Add comment */}
                  <div className="space-y-2">
                    <textarea 
                      placeholder="Adicionar comentário..." 
                      className="w-full px-3 py-2 text-sm bg-background border border-input rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                      rows={3}
                      data-testid="textarea-comment"
                    />
                    <Button size="sm" className="w-full" data-testid="button-add-comment">
                      Comentar
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
