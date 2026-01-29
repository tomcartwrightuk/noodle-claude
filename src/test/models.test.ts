import { describe, it, expect } from 'vitest';
import {
  createNote,
  createFolder,
  extractTitle,
  extractPreview,
  extractTags,
} from '../types/models';

describe('Note model helpers', () => {
  it('should create a new note with default values', () => {
    const note = createNote();

    expect(note.id).toBeDefined();
    expect(note.body).toHaveLength(1);
    expect(note.body[0].type).toBe('text');
    expect(note.folderId).toBeNull();
    expect(note.isPinned).toBe(false);
    expect(note.isLocked).toBe(false);
    expect(note.tags).toEqual([]);
    expect(note.deletedAt).toBeNull();
  });

  it('should create a note in a specific folder', () => {
    const folderId = 'test-folder-id';
    const note = createNote(folderId);

    expect(note.folderId).toBe(folderId);
  });

  it('should extract title from first text block', () => {
    const body = [
      {
        id: '1',
        type: 'text' as const,
        content: [
          {
            type: 'paragraph',
            children: [{ text: 'My Note Title\nSome more content' }],
          },
        ],
      },
    ];

    expect(extractTitle(body)).toBe('My Note Title');
  });

  it('should return "New Note" for empty content', () => {
    const body = [
      {
        id: '1',
        type: 'text' as const,
        content: [
          {
            type: 'paragraph',
            children: [{ text: '' }],
          },
        ],
      },
    ];

    expect(extractTitle(body)).toBe('New Note');
  });

  it('should extract preview text', () => {
    const body = [
      {
        id: '1',
        type: 'text' as const,
        content: [
          {
            type: 'paragraph',
            children: [{ text: 'Title\nThis is preview text' }],
          },
        ],
      },
    ];

    expect(extractPreview(body)).toBe('This is preview text');
  });

  it('should extract tags from text content', () => {
    const body = [
      {
        id: '1',
        type: 'text' as const,
        content: [
          {
            type: 'paragraph',
            children: [{ text: 'Some text with #tag1 and #tag2' }],
          },
        ],
      },
    ];

    const tags = extractTags(body);
    expect(tags).toContain('tag1');
    expect(tags).toContain('tag2');
  });
});

describe('Folder model helpers', () => {
  it('should create a new folder with default values', () => {
    const folder = createFolder('My Folder');

    expect(folder.id).toBeDefined();
    expect(folder.name).toBe('My Folder');
    expect(folder.parentFolderId).toBeNull();
    expect(folder.type).toBe('standard');
  });

  it('should create a subfolder', () => {
    const parentId = 'parent-folder-id';
    const folder = createFolder('Subfolder', parentId);

    expect(folder.parentFolderId).toBe(parentId);
  });
});
