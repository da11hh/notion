export interface DragDropContextProps {
  onDragEnd: (result: any) => void;
  children: React.ReactNode;
}

export interface DroppableProps {
  droppableId: string;
  children: (provided: any, snapshot: any) => React.ReactNode;
}

export interface DraggableProps {
  draggableId: string;
  index: number;
  children: (provided: any, snapshot: any) => React.ReactNode;
}

// Block types for rich editor
export interface EditorBlock {
  id: string;
  type: 'text' | 'heading' | 'list' | 'quote' | 'divider' | 'code' | 'image' | 'table';
  content: any;
}

export interface EditorContent {
  blocks: EditorBlock[];
}
