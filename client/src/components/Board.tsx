import { useState } from "react";
import { DragDropContext, Droppable, DropResult } from "react-beautiful-dnd";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import List from "@/components/List";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import type { Board as BoardType, List as ListType, Card as CardType } from "@shared/schema";

interface BoardProps {
  board: BoardType;
  lists: ListType[];
  allCards: { [listId: string]: CardType[] };
  onCreateList: () => void;
  onCreateCard: (listId: string) => void;
}

export default function Board({ board, lists, allCards, onCreateList, onCreateCard }: BoardProps) {
  const { toast } = useToast();
  const [isCreateListOpen, setIsCreateListOpen] = useState(false);
  const [listTitle, setListTitle] = useState("");

  // Create list mutation
  const createListMutation = useMutation({
    mutationFn: async () => {
      const position = lists ? lists.length : 0;
      const response = await apiRequest("POST", "/api/lists", {
        title: listTitle,
        boardId: board.id,
        position,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/boards", board.id, "lists"] });
      setIsCreateListOpen(false);
      setListTitle("");
      toast({
        title: "Success",
        description: "List created successfully",
      });
      onCreateList();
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
      queryClient.invalidateQueries({ queryKey: ["/api/boards", board.id, "cards"] });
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

  return (
    <div 
      className="flex-1 overflow-hidden"
      style={{ 
        background: `linear-gradient(135deg, ${board.background}20, ${board.background}10)` 
      }}
      data-testid={`board-${board.id}`}
    >
      <div className="h-full p-6">
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex gap-6 h-full overflow-x-auto pb-6">
            {lists && lists.map((list: ListType) => (
              <List
                key={list.id}
                list={list}
                cards={allCards?.[list.id] || []}
                onCreateCard={() => onCreateCard(list.id)}
                data-testid={`list-${list.id}`}
              />
            ))}

            {/* Add List Button */}
            <div className="flex-shrink-0 w-80">
              <Button
                variant="outline"
                className="w-full h-20 border-2 border-dashed border-border rounded-lg flex items-center justify-center text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                onClick={() => setIsCreateListOpen(true)}
                data-testid="button-add-list-board"
              >
                <Plus className="h-5 w-5 mr-2" />
                Adicionar lista
              </Button>
            </div>
          </div>
        </DragDropContext>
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
              data-testid="input-board-list-title"
            />
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsCreateListOpen(false)}
              data-testid="button-cancel-board-list"
            >
              Cancelar
            </Button>
            <Button 
              onClick={() => createListMutation.mutate()}
              disabled={!listTitle.trim() || createListMutation.isPending}
              data-testid="button-submit-board-list"
            >
              {createListMutation.isPending ? "Criando..." : "Criar Lista"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
