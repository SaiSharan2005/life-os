import React, { useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useKnowledgeItems, useCreateKnowledge } from '../hooks/useKnowledge';
import { KnowledgeItem } from '../types/knowledge';
import { FileText, Folder, Plus, Search, ChevronRight, Save, Library } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '../lib/utils';

export const KnowledgePage: React.FC = () => {
  const { data: response, isLoading } = useKnowledgeItems();
  const createKnowledge = useCreateKnowledge();
  
  const items = response?.data || [];
  const [activeItem, setActiveItem] = useState<KnowledgeItem | null>(null);
  const [title, setTitle] = useState('');

  const editor = useEditor({
    extensions: [StarterKit],
    content: '<p>Start writing your thoughts here...</p>',
    editorProps: {
      attributes: {
        class: 'prose prose-sm dark:prose-invert sm:prose lg:prose-lg mx-auto focus:outline-none min-h-[500px]',
      },
    },
  });

  const handleSelect = (item: KnowledgeItem) => {
    setActiveItem(item);
    setTitle(item.title);
    if (editor) {
      editor.commands.setContent(item.content);
    }
  };

  const handleCreateNew = () => {
    const newItem = {
      title: 'Untitled Document',
      content: '<p>Start writing...</p>',
      content_type: 'richtext',
    };
    
    createKnowledge.mutate(newItem, {
      onSuccess: (res) => {
        if (res.data) {
          handleSelect(res.data);
        }
      }
    });
  };

  return (
    <div className="flex h-full w-full bg-background overflow-hidden relative">
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shimmer {
          100% { transform: translateX(100%); }
        }
      `}} />
      
      {/* Sidebar: Document List */}
      <div className="w-80 border-r border-border/40 bg-card/40 backdrop-blur-xl flex flex-col shrink-0 shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-10">
        <div className="p-5 border-b border-border/40 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-primary/10 rounded-lg text-primary shadow-inner">
              <Library size={18} />
            </div>
            <h2 className="font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/80">Knowledge</h2>
          </div>
          <button 
            onClick={handleCreateNew}
            className="p-2 bg-secondary/50 hover:bg-primary text-muted-foreground hover:text-primary-foreground rounded-lg transition-all shadow-sm hover:shadow-primary/25 hover:scale-105 active:scale-95"
            title="New Document"
          >
            <Plus size={16} strokeWidth={2.5} />
          </button>
        </div>
        
        <div className="p-4 border-b border-border/40 bg-background/20">
          <div className="relative group">
            <Search className="absolute left-3 top-2.5 text-muted-foreground group-focus-within:text-primary transition-colors" size={16} />
            <input 
              type="text" 
              placeholder="Search documents..." 
              className="w-full bg-secondary/60 text-sm rounded-xl pl-9 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/20 border border-border/50 focus:border-primary/50 transition-all placeholder:text-muted-foreground/70"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-1 custom-scrollbar">
          {isLoading ? (
            <div className="space-y-2 p-1">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-16 bg-secondary/40 rounded-xl animate-pulse"></div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="p-8 text-center flex flex-col items-center justify-center opacity-70">
              <FileText size={32} className="text-muted-foreground mb-3" />
              <p className="text-sm font-medium text-foreground">No documents found.</p>
            </div>
          ) : (
            items.map((item: any, index: number) => (
              <button
                key={item.id}
                onClick={() => handleSelect(item)}
                className={cn(
                  "w-full text-left p-3 rounded-xl flex items-start gap-3 transition-all duration-300 relative group overflow-hidden",
                  activeItem?.id === item.id 
                    ? "bg-primary/10 shadow-sm shadow-primary/5 border border-primary/20" 
                    : "hover:bg-secondary/60 border border-transparent hover:border-border/50"
                )}
                style={{ animation: `fadeInUp 0.4s ease-out ${0.05 * index}s both` }}
              >
                {activeItem?.id === item.id && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary" />
                )}
                
                <div className={cn(
                  "mt-0.5 shrink-0 p-1.5 rounded-lg transition-colors",
                  activeItem?.id === item.id ? "bg-background/50 text-primary" : "bg-secondary text-muted-foreground group-hover:text-foreground"
                )}>
                  <FileText size={16} />
                </div>
                
                <div className="min-w-0 flex-1">
                  <p className={cn(
                    "text-[13px] font-semibold truncate transition-colors",
                    activeItem?.id === item.id ? "text-primary" : "text-foreground group-hover:text-primary"
                  )}>
                    {item.title}
                  </p>
                  <p className="text-[11px] font-medium text-muted-foreground mt-1">
                    {format(new Date(item.updated_at), 'MMM d, yyyy')}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Main Area: Editor */}
      <div className="flex-1 flex flex-col min-w-0 bg-background/50 relative z-0">
        {activeItem ? (
          <div className="flex flex-col h-full animate-[fadeInUp_0.4s_ease-out_both]">
            {/* Editor Header */}
            <div className="h-16 border-b border-border/40 flex items-center justify-between px-6 lg:px-10 shrink-0 bg-card/20 backdrop-blur-sm z-10 shadow-sm">
              <div className="flex items-center gap-2 text-[13px] text-muted-foreground font-medium">
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-secondary/50 border border-border/50">
                  <Folder size={14} />
                  <span>Root</span>
                </div>
                <ChevronRight size={14} className="text-border" />
                <input 
                  type="text" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="bg-transparent border-none text-foreground font-semibold focus:outline-none focus:ring-0 px-2 py-1 rounded-md hover:bg-secondary/30 focus:bg-secondary/50 w-48 lg:w-64 transition-colors"
                />
              </div>
              <div className="flex items-center gap-4">
                <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  {createKnowledge.isPending ? (
                    <><span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span> Saving...</>
                  ) : (
                    <><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Saved</>
                  )}
                </span>
                <button className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-lg shadow-primary/25 hover:scale-105 active:scale-95 flex items-center gap-2">
                  <Save size={16} strokeWidth={2.5} /> Save
                </button>
              </div>
            </div>

            {/* TipTap Editor */}
            <div className="flex-1 overflow-y-auto p-8 lg:p-16 custom-scrollbar">
              <div className="max-w-3xl mx-auto bg-card border border-border/40 rounded-2xl shadow-xl shadow-black/5 p-8 lg:p-12">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="text-4xl lg:text-5xl font-extrabold bg-transparent border-none focus:outline-none focus:ring-0 mb-8 w-full placeholder:text-muted-foreground/50 text-foreground tracking-tight"
                  placeholder="Document Title"
                />
                <div className="min-h-[500px]">
                  <EditorContent editor={editor} className="prose-wrapper" />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center p-8 bg-background/30">
            <div className="max-w-md w-full text-center p-12 border border-border/40 rounded-3xl bg-card/30 backdrop-blur-md shadow-2xl animate-[fadeInUp_0.6s_ease-out_both] flex flex-col items-center">
              <div className="w-24 h-24 rounded-full bg-secondary/50 flex items-center justify-center mb-6 shadow-inner border border-border/50 text-primary">
                <FileText size={40} className="animate-pulse" />
              </div>
              <h3 className="text-3xl font-extrabold text-foreground mb-3 tracking-tight">No Document Selected</h3>
              <p className="text-muted-foreground font-medium mb-8">Select a document from the sidebar to view its contents, or start capturing new knowledge.</p>
              <button 
                onClick={handleCreateNew}
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 rounded-xl font-bold text-sm transition-all shadow-xl shadow-primary/25 hover:scale-105 active:scale-95 flex items-center gap-2"
              >
                <Plus size={18} strokeWidth={3} /> Create Document
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
