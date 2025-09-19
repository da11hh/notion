import { useState } from "react";
import { Droppable } from "react-beautiful-dnd";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Card from "@/components/Card";
import { Button } from "@/components/ui/button";
import { Card as UICard, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, MoreHorizontal } from "lucide-react";
import type { List as ListType, Card as CardType } from "@shared/schema";

interface ListProps {
  list: ListType;
  cards: CardType[];
  onCreateCard: () => void;
}

export default function List({ list, cards, onCreateCard }: ListProps) {
  const { toast } = useToast();
  const [isCreateCardOpen, setIsCreateCardOpen] = useState(false);
  const [cardTitle, setCardTitle] = useState("");
  const [cardDescription, setCardDescription] = useState("");

  // Create card mutation
  const createCardMutation = useMutation({
    mutationFn: async () => {
      const position = cards.length;
      
      const response = await apiRequest("POST", "/api/cards", {
        title: cardTitle,
        description: cardDescription,
        listId: list.id,
        position,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/boards", list.boardId, "cards"] });
      setIsCreateCardOpen(false);
      setCardTitle("");
      setCardDescription("");
      toast({
        title: "Success",
        description: "Card created successfully",
      });
      onCreateCard();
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

  return (
    <div className="flex-shrink-0 w-80" data-testid={`list-container-${list.id}`}>
      <UICard className="h-full flex flex-col bg-card border-border">
        {/* List Header */}
        <CardHeader className="pb-3 border-b border-border">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-card-foreground" data-testid={`text-list-title-${list.id}`}>
              {list.title}
            </CardTitle>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                {cards.length}
              </span>
              <Button 
                size="sm" 
                variant="ghost" 
                className="text-muted-foreground hover:text-card-foreground"
                data-testid={`button-list-menu-${list.id}`}
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>

        {/* Cards Container */}
        <CardContent className="flex-1 pt-4">
          <Droppable droppableId={list.id}>
            {(provided, snapshot) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`space-y-3 min-h-[100px] ${
                  snapshot.isDraggingOver ? "bg-accent/20 rounded-lg p-2" : ""
                }`}
                data-testid={`drop-zone-${list.id}`}
              >
                {cards.map((card: CardType, index: number) => (
                  <Card
                    key={card.id}
                    card={card}
                    index={index}
                    data-testid={`card-${card.id}`}
                  />
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>

          {/* Add Card Button */}
          <Button
            variant="ghost"
            className="w-full mt-4 justify-start text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            onClick={() => setIsCreateCardOpen(true)}
            data-testid={`button-add-card-${list.id}`}
          >
            <Plus className="h-4 w-4 mr-2" />
            Adicionar cartão
          </Button>
        </CardContent>
      </UICard>

      {/* Create Card Dialog */}
      <Dialog open={isCreateCardOpen} onOpenChange={setIsCreateCardOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Criar Novo Cartão</DialogTitle>
            <DialogDescription>
              Adicione um novo cartão à lista "{list.title}"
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
                data-testid={`input-card-title-${list.id}`}
              />
            </div>
            <div>
              <Label htmlFor="card-description">Descrição (opcional)</Label>
              <Textarea
                id="card-description"
                value={cardDescription}
                onChange={(e) => setCardDescription(e.target.value)}
                placeholder="Descreva o que precisa ser feito..."
                data-testid={`textarea-card-description-${list.id}`}
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsCreateCardOpen(false)}
              data-testid={`button-cancel-card-${list.id}`}
            >
              Cancelar
            </Button>
            <Button 
              onClick={() => createCardMutation.mutate()}
              disabled={!cardTitle.trim() || createCardMutation.isPending}
              data-testid={`button-submit-card-${list.id}`}
            >
              {createCardMutation.isPending ? "Criando..." : "Criar Cartão"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
