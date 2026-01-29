import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../store';
import type { Note } from '../../types/models';

export const selectNotesState = (state: RootState) => state.notes;

export const selectAllNotes = createSelector(
  [selectNotesState],
  (notes) => notes.allIds.map(id => notes.byId[id]).filter(Boolean)
);

export const selectActiveNotes = createSelector(
  [selectAllNotes],
  (notes) => notes.filter(note => !note.deletedAt)
);

export const selectDeletedNotes = createSelector(
  [selectAllNotes],
  (notes) => notes.filter(note => note.deletedAt)
);

export const selectNoteById = (id: string) => createSelector(
  [selectNotesState],
  (notes) => notes.byId[id]
);

export const selectNotesByFolder = (folderId: string | null) => createSelector(
  [selectActiveNotes],
  (notes) => {
    if (folderId === 'all-notes') {
      return notes;
    }
    return notes.filter(note => note.folderId === folderId);
  }
);

export const selectNotesByFolderSorted = (folderId: string | null, sortBy: 'updatedAt' | 'createdAt' | 'title' = 'updatedAt') => createSelector(
  [selectNotesByFolder(folderId)],
  (notes) => {
    const sorted = [...notes];

    // Separate pinned and unpinned
    const pinned = sorted.filter(n => n.isPinned);
    const unpinned = sorted.filter(n => !n.isPinned);

    const sortFn = (a: Note, b: Note) => {
      if (sortBy === 'title') {
        const titleA = extractFirstLine(a);
        const titleB = extractFirstLine(b);
        return titleA.localeCompare(titleB);
      }
      return new Date(b[sortBy]).getTime() - new Date(a[sortBy]).getTime();
    };

    pinned.sort(sortFn);
    unpinned.sort(sortFn);

    return [...pinned, ...unpinned];
  }
);

export const selectNotesCount = createSelector(
  [selectActiveNotes],
  (notes) => notes.length
);

export const selectDeletedNotesCount = createSelector(
  [selectDeletedNotes],
  (notes) => notes.length
);

export const selectFolderNotesCount = (folderId: string | null) => createSelector(
  [selectNotesByFolder(folderId)],
  (notes) => notes.length
);

export const selectAllTags = createSelector(
  [selectActiveNotes],
  (notes) => {
    const tagCounts = new Map<string, number>();
    for (const note of notes) {
      for (const tag of note.tags) {
        tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
      }
    }
    return Array.from(tagCounts.entries())
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count);
  }
);

export const selectNotesByTag = (tag: string) => createSelector(
  [selectActiveNotes],
  (notes) => notes.filter(note => note.tags.includes(tag))
);

// Helper to extract first line for title
function extractFirstLine(note: Note): string {
  const body = note.body;
  if (body.length === 0) return 'New Note';

  const firstBlock = body[0];
  if (firstBlock.type === 'text' && firstBlock.content) {
    const text = extractText(firstBlock.content);
    const firstLine = text.split('\n')[0].trim();
    return firstLine || 'New Note';
  }
  return 'New Note';
}

function extractText(content: unknown[]): string {
  const texts: string[] = [];
  function traverse(nodes: unknown[]) {
    for (const node of nodes) {
      if (typeof node === 'object' && node !== null) {
        const n = node as Record<string, unknown>;
        if (typeof n.text === 'string') {
          texts.push(n.text);
        }
        if (Array.isArray(n.children)) {
          traverse(n.children);
        }
      }
    }
  }
  traverse(content);
  return texts.join('');
}
