// Core data models for Noodle Notes

export interface Note {
  id: string;
  body: ContentBlock[];
  createdAt: string;
  updatedAt: string;
  folderId: string | null;
  isPinned: boolean;
  isLocked: boolean;
  lockType: 'webauthn' | 'passcode' | null;
  tags: string[];
  attachmentIds: string[];
  deletedAt: string | null;
}

// Content Block Types
export type ContentBlock =
  | TextBlock
  | ChecklistBlock
  | TableBlock
  | ImageBlock
  | DrawingBlock
  | ScanBlock
  | LinkBlock;

export interface BaseBlock {
  id: string;
  type: string;
}

export interface TextBlock extends BaseBlock {
  type: 'text';
  content: SlateContent;
}

export interface ChecklistBlock extends BaseBlock {
  type: 'checklist';
  items: ChecklistItem[];
}

export interface ChecklistItem {
  id: string;
  text: string;
  checked: boolean;
}

export interface TableBlock extends BaseBlock {
  type: 'table';
  rows: TableRow[];
}

export interface TableRow {
  id: string;
  cells: TableCell[];
}

export interface TableCell {
  id: string;
  content: string;
}

export interface ImageBlock extends BaseBlock {
  type: 'image';
  attachmentId: string;
  width?: number;
  height?: number;
  caption?: string;
}

export interface DrawingBlock extends BaseBlock {
  type: 'drawing';
  data: string; // JSON serialized fabric.js canvas
  width: number;
  height: number;
}

export interface ScanBlock extends BaseBlock {
  type: 'scan';
  pages: ScanPage[];
}

export interface ScanPage {
  id: string;
  attachmentId: string;
  ocrText?: string;
}

export interface LinkBlock extends BaseBlock {
  type: 'link';
  url: string;
  title?: string;
  description?: string;
  imageUrl?: string;
}

// Slate.js content type (simplified)
export type SlateContent = SlateNode[];

export interface SlateNode {
  type?: string;
  children?: SlateNode[];
  text?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  code?: boolean;
}

// Folder types
export interface Folder {
  id: string;
  name: string;
  parentFolderId: string | null;
  type: 'standard' | 'smart';
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface SmartFolder extends Folder {
  type: 'smart';
  rules: SmartFolderRule[];
}

export interface SmartFolderRule {
  field: 'tags' | 'isLocked' | 'hasAttachments' | 'createdAt' | 'updatedAt' | 'folderId';
  operator: 'contains' | 'equals' | 'notEquals' | 'within' | 'before' | 'after';
  value: string | string[] | boolean | number;
}

// Attachment type
export interface Attachment {
  id: string;
  noteId: string;
  type: 'image' | 'scan' | 'drawing';
  mimeType: string;
  data: Blob;
  thumbnail?: Blob;
  createdAt: string;
  width?: number;
  height?: number;
}

// System folder IDs
export const SYSTEM_FOLDERS = {
  ALL_NOTES: 'all-notes',
  RECENTLY_DELETED: 'recently-deleted',
} as const;

// Helper to create a new note
export function createNote(folderId: string | null = null): Note {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    body: [
      {
        id: crypto.randomUUID(),
        type: 'text',
        content: [{ type: 'paragraph', children: [{ text: '' }] }],
      },
    ],
    createdAt: now,
    updatedAt: now,
    folderId,
    isPinned: false,
    isLocked: false,
    lockType: null,
    tags: [],
    attachmentIds: [],
    deletedAt: null,
  };
}

// Helper to create a new folder
export function createFolder(name: string, parentFolderId: string | null = null): Folder {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    name,
    parentFolderId,
    type: 'standard',
    sortOrder: Date.now(),
    createdAt: now,
    updatedAt: now,
  };
}

// Helper to extract title from note body
export function extractTitle(body: ContentBlock[]): string {
  for (const block of body) {
    if (block.type === 'text') {
      const text = extractTextFromSlate(block.content);
      if (text.trim()) {
        // Get first line only
        const firstLine = text.split('\n')[0].trim();
        return firstLine.slice(0, 100) || 'New Note';
      }
    }
    if (block.type === 'checklist' && block.items.length > 0) {
      return block.items[0].text.slice(0, 100) || 'New Note';
    }
  }
  return 'New Note';
}

// Helper to extract preview text from note body
export function extractPreview(body: ContentBlock[], maxLength = 150): string {
  const lines: string[] = [];

  for (const block of body) {
    if (block.type === 'text') {
      lines.push(extractTextFromSlate(block.content));
    } else if (block.type === 'checklist') {
      for (const item of block.items) {
        lines.push(`${item.checked ? '☑' : '☐'} ${item.text}`);
      }
    } else if (block.type === 'table') {
      lines.push('[Table]');
    } else if (block.type === 'image') {
      lines.push('[Image]');
    } else if (block.type === 'drawing') {
      lines.push('[Drawing]');
    } else if (block.type === 'scan') {
      lines.push('[Scanned Document]');
    }
  }

  const fullText = lines.join('\n');
  // Skip the title (first line) for preview
  const previewStart = fullText.indexOf('\n');
  const preview = previewStart > 0 ? fullText.slice(previewStart + 1) : '';

  return preview.slice(0, maxLength).trim();
}

// Helper to extract plain text from Slate content
export function extractTextFromSlate(content: SlateContent): string {
  const texts: string[] = [];

  function traverse(nodes: SlateNode[]) {
    for (const node of nodes) {
      if (node.text !== undefined) {
        texts.push(node.text);
      }
      if (node.children) {
        traverse(node.children);
      }
    }
  }

  traverse(content);
  return texts.join('');
}

// Helper to extract tags from note body
export function extractTags(body: ContentBlock[]): string[] {
  const tagSet = new Set<string>();
  const tagRegex = /#[\w\u0080-\uFFFF]+/g;

  for (const block of body) {
    if (block.type === 'text') {
      const text = extractTextFromSlate(block.content);
      const matches = text.match(tagRegex);
      if (matches) {
        matches.forEach(tag => tagSet.add(tag.slice(1).toLowerCase()));
      }
    }
  }

  return Array.from(tagSet);
}
