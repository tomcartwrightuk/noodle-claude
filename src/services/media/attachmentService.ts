import { db } from '../persistence/database';
import type { Attachment } from '../../types/models';

// Generate a thumbnail from an image blob
async function generateThumbnail(blob: Blob, maxSize = 200): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(blob);

    img.onload = () => {
      URL.revokeObjectURL(url);

      // Calculate dimensions
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxSize) {
          height = (height * maxSize) / width;
          width = maxSize;
        }
      } else {
        if (height > maxSize) {
          width = (width * maxSize) / height;
          height = maxSize;
        }
      }

      // Draw to canvas
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);

      // Convert to blob
      canvas.toBlob(
        (thumbnailBlob) => {
          if (thumbnailBlob) {
            resolve(thumbnailBlob);
          } else {
            reject(new Error('Could not generate thumbnail'));
          }
        },
        'image/jpeg',
        0.8
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not load image'));
    };

    img.src = url;
  });
}

// Get image dimensions from a blob
async function getImageDimensions(blob: Blob): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(blob);

    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: img.width, height: img.height });
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not load image'));
    };

    img.src = url;
  });
}

// Save an image attachment
export async function saveImageAttachment(
  noteId: string,
  file: File | Blob,
  mimeType?: string
): Promise<Attachment> {
  const dimensions = await getImageDimensions(file);
  const thumbnail = await generateThumbnail(file);

  const attachment: Attachment = {
    id: crypto.randomUUID(),
    noteId,
    type: 'image',
    mimeType: mimeType || (file instanceof File ? file.type : 'image/png'),
    data: file,
    thumbnail,
    createdAt: new Date().toISOString(),
    width: dimensions.width,
    height: dimensions.height,
  };

  await db.attachments.put(attachment);
  return attachment;
}

// Save a drawing attachment (from fabric.js canvas)
export async function saveDrawingAttachment(
  noteId: string,
  dataUrl: string
): Promise<Attachment> {
  // Convert data URL to blob
  const response = await fetch(dataUrl);
  const blob = await response.blob();

  const dimensions = await getImageDimensions(blob);
  const thumbnail = await generateThumbnail(blob);

  const attachment: Attachment = {
    id: crypto.randomUUID(),
    noteId,
    type: 'drawing',
    mimeType: 'image/png',
    data: blob,
    thumbnail,
    createdAt: new Date().toISOString(),
    width: dimensions.width,
    height: dimensions.height,
  };

  await db.attachments.put(attachment);
  return attachment;
}

// Save a scanned document attachment
export async function saveScanAttachment(
  noteId: string,
  blob: Blob
): Promise<Attachment> {
  const dimensions = await getImageDimensions(blob);
  const thumbnail = await generateThumbnail(blob);

  const attachment: Attachment = {
    id: crypto.randomUUID(),
    noteId,
    type: 'scan',
    mimeType: 'image/jpeg',
    data: blob,
    thumbnail,
    createdAt: new Date().toISOString(),
    width: dimensions.width,
    height: dimensions.height,
  };

  await db.attachments.put(attachment);
  return attachment;
}

// Get attachment by ID
export async function getAttachment(id: string): Promise<Attachment | undefined> {
  return db.attachments.get(id);
}

// Get all attachments for a note
export async function getAttachmentsForNote(noteId: string): Promise<Attachment[]> {
  return db.attachments.where('noteId').equals(noteId).toArray();
}

// Delete an attachment
export async function deleteAttachment(id: string): Promise<void> {
  await db.attachments.delete(id);
}

// Delete all attachments for a note
export async function deleteAttachmentsForNote(noteId: string): Promise<void> {
  await db.attachments.where('noteId').equals(noteId).delete();
}

// Get attachment URL (creates object URL from blob)
export function getAttachmentUrl(attachment: Attachment): string {
  return URL.createObjectURL(attachment.data);
}

// Get thumbnail URL
export function getThumbnailUrl(attachment: Attachment): string | null {
  if (!attachment.thumbnail) return null;
  return URL.createObjectURL(attachment.thumbnail);
}

// Revoke attachment URL (cleanup)
export function revokeAttachmentUrl(url: string): void {
  URL.revokeObjectURL(url);
}
