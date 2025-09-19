import { Draggable } from "react-beautiful-dnd";
import { Card as UICard, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MessageCircle, Paperclip } from "lucide-react";
import type { Card as CardType } from "@shared/schema";

interface CardProps {
  card: CardType;
  index: number;
}

export default function Card({ card, index }: CardProps) {
  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short'
    });
  };

  return (
    <Draggable draggableId={card.id} index={index}>
      {(provided, snapshot) => (
        <UICard
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`cursor-pointer hover:shadow-md transition-shadow bg-background border-border ${
            snapshot.isDragging ? "rotate-2 shadow-lg opacity-90" : ""
          }`}
          data-testid={`card-${card.id}`}
        >
          <CardContent className="p-4">
            {/* Card Title */}
            <h4 className="font-medium text-sm mb-2 text-foreground" data-testid={`text-card-title-${card.id}`}>
              {card.title}
            </h4>
            
            {/* Card Description */}
            {card.description && (
              <p className="text-xs text-muted-foreground mb-3 line-clamp-3" data-testid={`text-card-description-${card.id}`}>
                {card.description}
              </p>
            )}

            {/* Card Labels - Placeholder for future implementation */}
            <div className="flex flex-wrap gap-1 mb-3">
              {/* Example labels - these would come from the card-labels relationship */}
              {card.title.toLowerCase().includes('alta') && (
                <Badge className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full" data-testid={`label-high-priority-${card.id}`}>
                  Alta Prioridade
                </Badge>
              )}
              {card.title.toLowerCase().includes('backend') && (
                <Badge className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full" data-testid={`label-backend-${card.id}`}>
                  Backend
                </Badge>
              )}
              {card.title.toLowerCase().includes('frontend') && (
                <Badge className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full" data-testid={`label-frontend-${card.id}`}>
                  Frontend
                </Badge>
              )}
              {card.title.toLowerCase().includes('design') && (
                <Badge className="px-2 py-1 bg-pink-100 text-pink-800 text-xs rounded-full" data-testid={`label-design-${card.id}`}>
                  Design
                </Badge>
              )}
            </div>

            {/* Progress Bar - Example for cards with checklist items */}
            {card.title.toLowerCase().includes('design') && (
              <div className="mb-3">
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                  <span>Progresso</span>
                  <span>2/5</span>
                </div>
                <div className="w-full bg-muted rounded-full h-1.5">
                  <div className="bg-primary h-1.5 rounded-full" style={{ width: '40%' }}></div>
                </div>
              </div>
            )}

            {/* Card Footer */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {/* Due Date */}
                {card.dueDate && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground" data-testid={`due-date-${card.id}`}>
                    <Calendar className="h-3 w-3" />
                    {formatDate(card.dueDate)}
                  </div>
                )}
                
                {/* Comments indicator - placeholder */}
                {card.title.toLowerCase().includes('implementar') && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MessageCircle className="h-3 w-3" />
                    2
                  </div>
                )}
                
                {/* Attachments indicator - placeholder */}
                {card.title.toLowerCase().includes('documentar') && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Paperclip className="h-3 w-3" />
                    1
                  </div>
                )}
              </div>

              {/* Member Avatars - Placeholder */}
              <div className="flex -space-x-1">
                <div className="w-6 h-6 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 border-2 border-background" data-testid={`avatar-1-${card.id}`}></div>
                {card.title.toLowerCase().includes('criar') && (
                  <div className="w-6 h-6 rounded-full bg-gradient-to-r from-green-500 to-teal-600 border-2 border-background" data-testid={`avatar-2-${card.id}`}></div>
                )}
              </div>
            </div>
          </CardContent>
        </UICard>
      )}
    </Draggable>
  );
}
