import FlexSearch from 'flexsearch';
import type { Note, ContentBlock, SlateContent } from '../../types/models';

interface SearchDocument {
  id: string;
  title: string;
  content: string;
  tags: string;
  folderId: string;
}

interface SearchFilters {
  folderId: string | null;
  tags: string[];
  dateRange: {
    start: string | null;
    end: string | null;
  };
}

interface SearchResult {
  noteId: string;
  matches: {
    field: string;
    snippet: string;
  }[];
  score: number;
}

// Create FlexSearch index
const index = new FlexSearch.Document<SearchDocument, string[]>({
  document: {
    id: 'id',
    index: ['title', 'content', 'tags'],
    store: ['id', 'title', 'content', 'tags', 'folderId'],
  },
  tokenize: 'forward',
  resolution: 9,
});

// Store for filtering and snippet generation
const documentStore = new Map<string, SearchDocument>();

export async function initializeSearchIndex(notes: Note[]): Promise<void> {
  // Clear existing index
  documentStore.clear();

  for (const note of notes) {
    if (!note.deletedAt) {
      await addToIndex(note);
    }
  }
}

export async function updateSearchIndex(note: Note): Promise<void> {
  if (note.deletedAt) {
    await removeFromSearchIndex(note.id);
  } else {
    // Remove old entry first
    try {
      index.remove(note.id);
    } catch {
      // Ignore if not found
    }
    await addToIndex(note);
  }
}

export async function removeFromSearchIndex(noteId: string): Promise<void> {
  try {
    index.remove(noteId);
    documentStore.delete(noteId);
  } catch {
    // Ignore if not found
  }
}

async function addToIndex(note: Note): Promise<void> {
  const doc: SearchDocument = {
    id: note.id,
    title: extractTitle(note.body),
    content: extractAllText(note.body),
    tags: note.tags.join(' '),
    folderId: note.folderId || '',
  };

  index.add(doc);
  documentStore.set(note.id, doc);
}

export async function searchNotes(query: string, filters?: SearchFilters): Promise<SearchResult[]> {
  if (!query.trim()) {
    return [];
  }

  // Search across all indexed fields
  const searchResults = index.search(query, {
    limit: 50,
    enrich: true,
  });

  // Collect unique note IDs with their scores
  const noteScores = new Map<string, number>();
  const noteFields = new Map<string, Set<string>>();

  for (const fieldResult of searchResults) {
    const field = fieldResult.field;
    for (const result of fieldResult.result) {
      // FlexSearch returns different result types depending on configuration
      const id = typeof result === 'object' && result !== null && 'id' in result
        ? String((result as { id: unknown }).id)
        : String(result);
      noteScores.set(id, (noteScores.get(id) || 0) + 1);

      if (!noteFields.has(id)) {
        noteFields.set(id, new Set());
      }
      noteFields.get(id)!.add(field);
    }
  }

  // Build results with snippets
  const results: SearchResult[] = [];

  for (const [noteId, score] of noteScores) {
    const doc = documentStore.get(noteId);
    if (!doc) continue;

    // Apply filters
    if (filters) {
      if (filters.folderId && doc.folderId !== filters.folderId) {
        continue;
      }
      if (filters.tags.length > 0) {
        const docTags = doc.tags.toLowerCase().split(' ');
        const hasAllTags = filters.tags.every(tag =>
          docTags.includes(tag.toLowerCase())
        );
        if (!hasAllTags) continue;
      }
    }

    const matches: SearchResult['matches'] = [];
    const fields = noteFields.get(noteId) || new Set();

    for (const field of fields) {
      const text = doc[field as keyof SearchDocument] as string;
      const snippet = generateSnippet(text, query);
      if (snippet) {
        matches.push({ field, snippet });
      }
    }

    results.push({
      noteId,
      matches,
      score,
    });
  }

  // Sort by score descending
  results.sort((a, b) => b.score - a.score);

  return results;
}

function generateSnippet(text: string, query: string, maxLength = 150): string {
  const lowerText = text.toLowerCase();
  const lowerQuery = query.toLowerCase();

  const idx = lowerText.indexOf(lowerQuery);
  if (idx === -1) {
    return text.slice(0, maxLength) + (text.length > maxLength ? '...' : '');
  }

  // Get context around the match
  const start = Math.max(0, idx - 40);
  const end = Math.min(text.length, idx + query.length + 60);

  let snippet = text.slice(start, end);
  if (start > 0) snippet = '...' + snippet;
  if (end < text.length) snippet = snippet + '...';

  return snippet;
}

function extractTitle(body: ContentBlock[]): string {
  for (const block of body) {
    if (block.type === 'text') {
      const text = extractTextFromSlate(block.content);
      const firstLine = text.split('\n')[0].trim();
      if (firstLine) return firstLine;
    }
    if (block.type === 'checklist' && block.items.length > 0) {
      return block.items[0].text;
    }
  }
  return 'New Note';
}

function extractAllText(body: ContentBlock[]): string {
  const texts: string[] = [];

  for (const block of body) {
    if (block.type === 'text') {
      texts.push(extractTextFromSlate(block.content));
    } else if (block.type === 'checklist') {
      for (const item of block.items) {
        texts.push(item.text);
      }
    } else if (block.type === 'table') {
      for (const row of block.rows) {
        for (const cell of row.cells) {
          texts.push(cell.content);
        }
      }
    } else if (block.type === 'scan') {
      for (const page of block.pages) {
        if (page.ocrText) {
          texts.push(page.ocrText);
        }
      }
    }
  }

  return texts.join(' ');
}

function extractTextFromSlate(content: SlateContent): string {
  const texts: string[] = [];

  function traverse(nodes: SlateContent) {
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
