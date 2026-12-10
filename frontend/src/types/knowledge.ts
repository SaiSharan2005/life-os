export interface KnowledgeFolder {
  id: number;
  name: string;
  parent_folder_id: number | null;
  user_id: number;
  created_at: string;
  updated_at: string;
}

export interface KnowledgeItem {
  id: number;
  title: string;
  content: string;
  content_type: 'markdown' | 'richtext';
  folder_id: number | null;
  is_pinned: boolean;
  current_version: number;
  user_id: number;
  created_at: string;
  updated_at: string;
}

export interface KnowledgeItemCreate {
  title: string;
  content: string;
  content_type?: string;
  folder_id?: number;
}

export interface KnowledgeItemUpdate extends Partial<KnowledgeItemCreate> {
  is_pinned?: boolean;
}
