import Dexie, { type Table } from 'dexie';
import type { Note, Folder, Attachment } from '../../types/models';

export class NoodleDatabase extends Dexie {
  notes!: Table<Note>;
  folders!: Table<Folder>;
  attachments!: Table<Attachment>;

  constructor() {
    super('NoodleNotesDB');

    this.version(1).stores({
      notes: 'id, folderId, createdAt, updatedAt, deletedAt, isPinned, isLocked, *tags',
      folders: 'id, parentFolderId, type, sortOrder',
      attachments: 'id, noteId, type, createdAt',
    });
  }
}

export const db = new NoodleDatabase();

// Helper functions for common operations
export async function getNoteById(id: string): Promise<Note | undefined> {
  return db.notes.get(id);
}

export async function getAllNotes(): Promise<Note[]> {
  return db.notes.toArray();
}

export async function getActiveNotes(): Promise<Note[]> {
  return db.notes.filter(note => !note.deletedAt).toArray();
}

export async function getDeletedNotes(): Promise<Note[]> {
  return db.notes.filter(note => !!note.deletedAt).toArray();
}

export async function getNotesByFolder(folderId: string | null): Promise<Note[]> {
  return db.notes
    .filter(note => !note.deletedAt && note.folderId === folderId)
    .toArray();
}

export async function saveNote(note: Note): Promise<void> {
  await db.notes.put(note);
}

export async function deleteNotePermanently(id: string): Promise<void> {
  await db.notes.delete(id);
  // Also delete associated attachments
  await db.attachments.where('noteId').equals(id).delete();
}

export async function getFolderById(id: string): Promise<Folder | undefined> {
  return db.folders.get(id);
}

export async function getAllFolders(): Promise<Folder[]> {
  return db.folders.toArray();
}

export async function saveFolder(folder: Folder): Promise<void> {
  await db.folders.put(folder);
}

export async function deleteFolderPermanently(id: string): Promise<void> {
  await db.folders.delete(id);
}

export async function getAttachmentById(id: string): Promise<Attachment | undefined> {
  return db.attachments.get(id);
}

export async function getAttachmentsByNote(noteId: string): Promise<Attachment[]> {
  return db.attachments.where('noteId').equals(noteId).toArray();
}

export async function saveAttachment(attachment: Attachment): Promise<void> {
  await db.attachments.put(attachment);
}

export async function deleteAttachment(id: string): Promise<void> {
  await db.attachments.delete(id);
}

// Cleanup expired deleted notes (30 days)
export async function cleanupDeletedNotes(): Promise<number> {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const expiredNotes = await db.notes
    .filter(note => {
      if (!note.deletedAt) return false;
      return new Date(note.deletedAt) < thirtyDaysAgo;
    })
    .toArray();

  for (const note of expiredNotes) {
    await deleteNotePermanently(note.id);
  }

  return expiredNotes.length;
}
