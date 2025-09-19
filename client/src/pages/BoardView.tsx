import { useEffect, useState } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { DragDropContext, Droppable, Draggable, DropResult } from "react-beautiful-dnd";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, MoreHorizontal, Edit } from "lucide-react";
import type { Board, List, Card as CardType } from "@shared/schema";

export default function BoardView() {
  const { boardId } = useParams<{ boardId: string }>();
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [isCreateListOpen, setIsCreateListOpen] = useState(false);
  const [isCreateCardOpen, setIsCreateCardOpen] = useState(false);
  const [selectedListId, setSelectedListId] = useState<string>("");
  const [listTitle, setListTitle] = useState("");
  const [cardTitle, setCardTitle] = useState("");
  const [cardDescription, setCardDescription] = useState("");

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

  // Fetch board details
  const { data: board, isLoading: boardLoading } = useQuery({
    queryKey: ["/api/boards", boardId],
    enabled: !!boardId && isAuthenticated,
    retry: false,
  }) as { data: Board | undefined, isLoading: boolean };

  // Fetch lists
  const { data: lists, isLoading: listsLoading } = useQuery({
    queryKey: ["/api/boards", boardId, "lists"],
    enabled: !!boardId && isAuthenticated,
    retry: false,
  }) as { data: List[] | undefined, isLoading: boolean };

  // Fetch cards for all lists
  const { data: allCards } = useQuery({
    queryKey: ["/api/boards", boardId, "cards"],
    queryFn: async () => {
      if (!lists || lists.length === 0) return {};
      
      const cardsMap: { [listId: string]: CardType[] } = {};
      
      for (const list of lists) {
        try {
          const response = await fetch(`/api/lists/${list.id}/cards`, {
            credentials: "include",
          });
          if (response.ok) {
            cardsMap[list.id] = await response.json();
          } else {
            cardsMap[list.id] = [];
          }
        } catch {
          cardsMap[list.id] = [];
        }
      }
      
      return cardsMap;
    },
    enabled: !!lists && lists.length > 0 && isAuthenticated,
    retry: false,
  });

  // Create list mutation
  const createListMutation = useMutation({
    mutationFn: async () => {
      const position = lists ? lists.length : 0;
      const response = await apiRequest("POST", "/api/lists", {
        title: listTitle,
        boardId,
        position,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/boards", boardId, "lists"] });
      setIsCreateListOpen(false);
      setListTitle("");
      toast({
        title: "Success",
        description: "List created successfully",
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
        description: "Failed to create list",
        variant: "destructive",
      });
    },
  });

  // Create card mutation
  const createCardMutation = useMutation({
    mutationFn: async () => {
      const cardsInList = allCards?.[selectedListId] || [];
      const position = cardsInList.length;
      
      const response = await apiRequest("POST", "/api/cards", {
        title: cardTitle,
        description: cardDescription,
        listId: selectedListId,
        position,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/boards", boardId, "cards"] });
      setIsCreateCardOpen(false);
      setCardTitle("");
      setCardDescription("");
      setSelectedListId("");
      toast({
        title: "Success",
        description: "Card created successfully",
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
        description: "Failed to create card",
        variant: "destructive",
      });
    },
  });

  // Move card mutation
  const moveCardMutation = useMutation({
    mutationFn: async ({ cardId, newListId, newPosition }: { cardId: string, newListId: string, newPosition: number }) => {
      const response = await apiRequest("PUT", `/api/cards/${cardId}`, {
        listId: newListId,
        position: newPosition,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/boards", boardId, "cards"] });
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
        description: "Failed to move card",
        variant: "destructive",
      });
    },
  });

  const handleDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const cardId = draggableId;
    const newListId = destination.droppableId;
    const newPosition = destination.index;

    moveCardMutation.mutate({ cardId, newListId, newPosition });
  };

  if (isLoading || boardLoading || listsLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading board...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !board) {
    return null;
  }

  return (
    <div className="h-full flex">
      <Sidebar workspaceId={board.workspaceId} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-background border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground" data-testid={`text-board-title-${board.id}`}>
                {board.title}
              </h1>
              {board.description && (
                <p className="text-sm text-muted-foreground mt-1">
                  {board.description}
                </p>
              )}
            </div>
            
            <div className="flex items-center gap-3">
              <Button 
                onClick={() => setIsCreateListOpen(true)}
                data-testid="button-create-list"
              >
                <Plus className="h-4 w-4 mr-2" />
                Nova Lista
              </Button>
            </div>
          </div>
        </header>

        {/* Board Content */}
        <div className="flex-1 overflow-hidden" style={{ background: `linear-gradient(135deg, ${board.background}20, ${board.background}10)` }}>
          <div className="h-full p-6">
            <DragDropContext onDragEnd={handleDragEnd}>
              <div className="flex gap-6 h-full overflow-x-auto pb-6">
                {lists && lists.map((list: List) => (
                  <div key={list.id} className="flex-shrink-0 w-80" data-testid={`list-${list.id}`}>
                    <Card className="h-full flex flex-col">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg" data-testid={`text-list-title-${list.id}`}>
                            {list.title}
                          </CardTitle>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                              {allCards?.[list.id]?.length || 0}
                            </span>
                            <Button size="sm" variant="ghost" data-testid={`button-list-menu-${list.id}`}>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>

                      <CardContent className="flex-1 pt-0">
                        <Droppable droppableId={list.id}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.droppableProps}
                              className={`space-y-3 min-h-[100px] ${
                                snapshot.isDraggingOver ? "bg-accent/20 rounded-lg p-2" : ""
                              }`}
                            >
                              {allCards?.[list.id]?.map((card: CardType, index: number) => (
                                <Draggable key={card.id} draggableId={card.id} index={index}>
                                  {(provided, snapshot) => (
                                    <Card
                                      ref={provided.innerRef}
                                      {...provided.draggableProps}
                                      {...provided.dragHandleProps}
                                      className={`cursor-pointer hover:shadow-md transition-shadow ${
                                        snapshot.isDragging ? "rotate-2 shadow-lg" : ""
                                      }`}
                                      data-testid={`card-${card.id}`}
                                    >
                                      <CardContent className="p-4">
                                        <h4 className="font-medium text-sm mb-2" data-testid={`text-card-title-${card.id}`}>
                                          {card.title}
                                        </h4>
                                        {card.description && (
                                          <p className="text-xs text-muted-foreground line-clamp-3">
                                            {card.description}
                                          </p>
                                        )}
                                      </CardContent>
                                    </Card>
                                  )}
                                </Draggable>
                              ))}
                              {provided.placeholder}
                            </div>
                          )}
                        </Droppable>

                        <Button
                          variant="ghost"
                          className="w-full mt-4 justify-start text-muted-foreground"
                          onClick={() => {
                            setSelectedListId(list.id);
                            setIsCreateCardOpen(true);
                          }}
                          data-testid={`button-add-card-${list.id}`}
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Adicionar cartão
                        </Button>
                      </CardContent>
                    </Card>
                  </div>
                ))}

                {/* Add List Button */}
                <div className="flex-shrink-0 w-80">
                  <Button
                    variant="outline"
                    className="w-full h-20 border-dashed"
                    onClick={() => setIsCreateListOpen(true)}
                    data-testid="button-add-list"
                  >
                    <Plus className="h-5 w-5 mr-2" />
                    Adicionar lista
                  </Button>
                </div>
              </div>
            </DragDropContext>
          </div>
        </div>
      </div>

      {/* Create List Dialog */}
      <Dialog open={isCreateListOpen} onOpenChange={setIsCreateListOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Criar Nova Lista</DialogTitle>
            <DialogDescription>
              Adicione uma nova lista ao seu board
            </DialogDescription>
          </DialogHeader>
          <div>
            <Label htmlFor="list-title">Título</Label>
            <Input
              id="list-title"
              value={listTitle}
              onChange={(e) => setListTitle(e.target.value)}
              placeholder="Ex: A fazer"
              data-testid="input-list-title"
            />
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsCreateListOpen(false)}
              data-testid="button-cancel-list"
            >
              Cancelar
            </Button>
            <Button 
              onClick={() => createListMutation.mutate()}
              disabled={!listTitle.trim() || createListMutation.isPending}
              data-testid="button-submit-list"
            >
              {createListMutation.isPending ? "Criando..." : "Criar Lista"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Card Dialog */}
      <Dialog open={isCreateCardOpen} onOpenChange={setIsCreateCardOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Criar Novo Cartão</DialogTitle>
            <DialogDescription>
              Adicione um novo cartão à lista
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="card-title">Título</Label>
              <Input
                id="card-title"
                value={cardTitle}
                onChange={(e) => setCardTitle(e.target.value)}
                placeholder="Ex: Implementar funcionalidade X"
                data-testid="input-card-title"
              />
            </div>
            <div>
              <Label htmlFor="card-description">Descrição (opcional)</Label>
              <Textarea
                id="card-description"
                value={cardDescription}
                onChange={(e) => setCardDescription(e.target.value)}
                placeholder="Descreva o que precisa ser feito..."
                data-testid="textarea-card-description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsCreateCardOpen(false)}
              data-testid="button-cancel-card"
            >
              Cancelar
            </Button>
            <Button 
              onClick={() => createCardMutation.mutate()}
              disabled={!cardTitle.trim() || createCardMutation.isPending}
              data-testid="button-submit-card"
            >
              {createCardMutation.isPending ? "Criando..." : "Criar Cartão"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
