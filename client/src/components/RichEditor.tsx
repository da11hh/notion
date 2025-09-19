import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { 
  Bold, 
  Italic, 
  Underline, 
  Heading1, 
  List, 
  Quote, 
  Image, 
  Table,
  Plus,
  GripVertical
} from "lucide-react";

interface Block {
  id: string;
  type: 'text' | 'heading' | 'list' | 'quote' | 'divider' | 'code' | 'image' | 'table';
  content: any;
}

interface RichEditorProps {
  content: { blocks: Block[] };
  onChange: (content: { blocks: Block[] }) => void;
  placeholder?: string;
}

export default function RichEditor({ content, onChange, placeholder = "Start writing..." }: RichEditorProps) {
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);

  const addBlock = (type: Block['type']) => {
    const newBlock: Block = {
      id: Date.now().toString(),
      type,
      content: getDefaultContent(type)
    };

    const newBlocks = [...content.blocks, newBlock];
    onChange({ blocks: newBlocks });
  };

  const updateBlock = (blockId: string, newContent: any) => {
    const newBlocks = content.blocks.map(block => 
      block.id === blockId ? { ...block, content: newContent } : block
    );
    onChange({ blocks: newBlocks });
  };

  const removeBlock = (blockId: string) => {
    const newBlocks = content.blocks.filter(block => block.id !== blockId);
    onChange({ blocks: newBlocks });
  };

  const getDefaultContent = (type: Block['type']) => {
    switch (type) {
      case 'text':
        return { text: '' };
      case 'heading':
        return { text: 'Heading', level: 1 };
      case 'list':
        return { items: [''] };
      case 'quote':
        return { text: '' };
      case 'divider':
        return {};
      case 'code':
        return { code: '', language: 'javascript' };
      case 'image':
        return { url: '', alt: '', caption: '' };
      case 'table':
        return { 
          rows: [
            ['Header 1', 'Header 2'],
            ['Cell 1', 'Cell 2']
          ]
        };
      default:
        return { text: '' };
    }
  };

  const renderBlock = (block: Block, index: number) => {
    const isSelected = selectedBlockId === block.id;

    return (
      <div
        key={block.id}
        className={`group relative ${isSelected ? 'ring-2 ring-primary rounded-lg' : ''}`}
        onClick={() => setSelectedBlockId(block.id)}
      >
        <div className="flex items-start gap-3">
          <button
            className="opacity-0 group-hover:opacity-100 mt-1 p-1 hover:bg-accent rounded transition-opacity"
            data-testid={`drag-handle-${block.id}`}
          >
            <GripVertical className="h-4 w-4 text-muted-foreground" />
          </button>
          
          <div className="flex-1">
            {renderBlockContent(block)}
          </div>
        </div>
      </div>
    );
  };

  const renderBlockContent = (block: Block) => {
    switch (block.type) {
      case 'text':
        return (
          <div
            contentEditable
            className="min-h-[1.5rem] outline-none focus:ring-0 focus:border-none"
            dangerouslySetInnerHTML={{ __html: block.content.text || '' }}
            onBlur={(e) => updateBlock(block.id, { text: e.currentTarget.innerHTML })}
            data-testid={`text-block-${block.id}`}
          />
        );

      case 'heading':
        return (
          <h1
            contentEditable
            className="text-2xl font-bold outline-none focus:ring-0 focus:border-none"
            dangerouslySetInnerHTML={{ __html: block.content.text || 'Heading' }}
            onBlur={(e) => updateBlock(block.id, { ...block.content, text: e.currentTarget.innerHTML })}
            data-testid={`heading-block-${block.id}`}
          />
        );

      case 'quote':
        return (
          <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground bg-muted p-4 rounded-r-lg">
            <div
              contentEditable
              className="outline-none focus:ring-0 focus:border-none"
              dangerouslySetInnerHTML={{ __html: block.content.text || '' }}
              onBlur={(e) => updateBlock(block.id, { text: e.currentTarget.innerHTML })}
              data-testid={`quote-block-${block.id}`}
            />
          </blockquote>
        );

      case 'divider':
        return (
          <Separator className="my-6" data-testid={`divider-block-${block.id}`} />
        );

      case 'code':
        return (
          <pre className="bg-muted p-4 rounded-lg text-sm font-mono overflow-x-auto">
            <code
              contentEditable
              className="outline-none focus:ring-0 focus:border-none"
              dangerouslySetInnerHTML={{ __html: block.content.code || '' }}
              onBlur={(e) => updateBlock(block.id, { ...block.content, code: e.currentTarget.innerHTML })}
              data-testid={`code-block-${block.id}`}
            />
          </pre>
        );

      case 'list':
        return (
          <ul className="list-disc pl-6 space-y-1">
            {block.content.items?.map((item: string, index: number) => (
              <li key={index}>
                <div
                  contentEditable
                  className="outline-none focus:ring-0 focus:border-none inline-block w-full"
                  dangerouslySetInnerHTML={{ __html: item }}
                  onBlur={(e) => {
                    const newItems = [...block.content.items];
                    newItems[index] = e.currentTarget.innerHTML;
                    updateBlock(block.id, { items: newItems });
                  }}
                  data-testid={`list-item-${block.id}-${index}`}
                />
              </li>
            )) || (
              <li>
                <div
                  contentEditable
                  className="outline-none focus:ring-0 focus:border-none inline-block w-full"
                  onBlur={(e) => updateBlock(block.id, { items: [e.currentTarget.innerHTML] })}
                  data-testid={`list-item-${block.id}-0`}
                />
              </li>
            )}
          </ul>
        );

      case 'table':
        return (
          <div className="overflow-x-auto">
            <table className="w-full border border-border rounded-lg overflow-hidden" data-testid={`table-block-${block.id}`}>
              <thead className="bg-muted">
                <tr>
                  {block.content.rows?.[0]?.map((cell: string, index: number) => (
                    <th key={index} className="px-4 py-2 text-left font-medium border-r border-border last:border-r-0">
                      <div
                        contentEditable
                        className="outline-none focus:ring-0 focus:border-none"
                        dangerouslySetInnerHTML={{ __html: cell }}
                        onBlur={(e) => {
                          const newRows = [...block.content.rows];
                          newRows[0][index] = e.currentTarget.innerHTML;
                          updateBlock(block.id, { rows: newRows });
                        }}
                      />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.content.rows?.slice(1).map((row: string[], rowIndex: number) => (
                  <tr key={rowIndex + 1} className="border-t border-border">
                    {row.map((cell: string, cellIndex: number) => (
                      <td key={cellIndex} className="px-4 py-2 border-r border-border last:border-r-0">
                        <div
                          contentEditable
                          className="outline-none focus:ring-0 focus:border-none"
                          dangerouslySetInnerHTML={{ __html: cell }}
                          onBlur={(e) => {
                            const newRows = [...block.content.rows];
                            newRows[rowIndex + 1][cellIndex] = e.currentTarget.innerHTML;
                            updateBlock(block.id, { rows: newRows });
                          }}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <Card className="sticky top-4 z-10 p-2 flex items-center gap-1 bg-card/80 backdrop-blur-sm">
        <Button 
          size="sm" 
          variant="ghost" 
          className="font-bold" 
          onClick={() => document.execCommand('bold')}
          data-testid="button-bold"
        >
          <Bold className="h-4 w-4" />
        </Button>
        <Button 
          size="sm" 
          variant="ghost" 
          className="italic" 
          onClick={() => document.execCommand('italic')}
          data-testid="button-italic"
        >
          <Italic className="h-4 w-4" />
        </Button>
        <Button 
          size="sm" 
          variant="ghost" 
          className="underline" 
          onClick={() => document.execCommand('underline')}
          data-testid="button-underline"
        >
          <Underline className="h-4 w-4" />
        </Button>
        
        <Separator orientation="vertical" className="mx-1 h-6" />
        
        <Button 
          size="sm" 
          variant="ghost" 
          onClick={() => addBlock('heading')}
          data-testid="button-heading"
        >
          <Heading1 className="h-4 w-4" />
        </Button>
        <Button 
          size="sm" 
          variant="ghost" 
          onClick={() => addBlock('list')}
          data-testid="button-list"
        >
          <List className="h-4 w-4" />
        </Button>
        <Button 
          size="sm" 
          variant="ghost" 
          onClick={() => addBlock('quote')}
          data-testid="button-quote"
        >
          <Quote className="h-4 w-4" />
        </Button>
        
        <Separator orientation="vertical" className="mx-1 h-6" />
        
        <Button 
          size="sm" 
          variant="ghost" 
          onClick={() => addBlock('image')}
          data-testid="button-image"
        >
          <Image className="h-4 w-4" />
        </Button>
        <Button 
          size="sm" 
          variant="ghost" 
          onClick={() => addBlock('table')}
          data-testid="button-table"
        >
          <Table className="h-4 w-4" />
        </Button>
      </Card>

      {/* Content Blocks */}
      <div className="space-y-6">
        {content.blocks && content.blocks.length > 0 ? (
          content.blocks.map((block, index) => renderBlock(block, index))
        ) : (
          <div
            className="min-h-[200px] flex items-center justify-center text-muted-foreground cursor-text"
            onClick={() => addBlock('text')}
            data-testid="empty-editor"
          >
            <p>{placeholder}</p>
          </div>
        )}

        {/* Add Block Button */}
        <div className="flex items-center gap-2 pt-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => addBlock('text')}
            className="text-muted-foreground"
            data-testid="button-add-block"
          >
            <Plus className="h-4 w-4 mr-2" />
            Adicionar bloco
          </Button>
        </div>
      </div>
    </div>
  );
}
