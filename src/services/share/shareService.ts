import type { Note, ContentBlock, SlateContent } from '../../types/models';

// Check if Web Share API is available
export function isShareSupported(): boolean {
  return 'share' in navigator;
}

// Check if sharing files is supported
export function isFileShareSupported(): boolean {
  return isShareSupported() && 'canShare' in navigator;
}

// Extract plain text from note body
function extractPlainText(body: ContentBlock[]): string {
  const lines: string[] = [];

  for (const block of body) {
    if (block.type === 'text') {
      lines.push(extractTextFromSlate(block.content));
    } else if (block.type === 'checklist') {
      for (const item of block.items) {
        lines.push(`${item.checked ? '[x]' : '[ ]'} ${item.text}`);
      }
    } else if (block.type === 'table') {
      for (const row of block.rows) {
        lines.push(row.cells.map(cell => cell.content).join('\t'));
      }
    } else if (block.type === 'link') {
      lines.push(block.url);
    }
  }

  return lines.join('\n');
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

// Extract title from note
function extractTitle(body: ContentBlock[]): string {
  for (const block of body) {
    if (block.type === 'text') {
      const text = extractTextFromSlate(block.content);
      const firstLine = text.split('\n')[0].trim();
      if (firstLine) return firstLine.slice(0, 100);
    }
  }
  return 'Shared Note';
}

// Share a note using Web Share API
export async function shareNote(note: Note): Promise<boolean> {
  if (!isShareSupported()) {
    return false;
  }

  const title = extractTitle(note.body);
  const text = extractPlainText(note.body);

  try {
    await navigator.share({
      title,
      text,
    });
    return true;
  } catch (error) {
    // User cancelled or share failed
    if (error instanceof Error && error.name !== 'AbortError') {
      console.error('Share failed:', error);
    }
    return false;
  }
}

// Share text content
export async function shareText(title: string, text: string): Promise<boolean> {
  if (!isShareSupported()) {
    return false;
  }

  try {
    await navigator.share({ title, text });
    return true;
  } catch (error) {
    if (error instanceof Error && error.name !== 'AbortError') {
      console.error('Share failed:', error);
    }
    return false;
  }
}

// Share a URL
export async function shareUrl(title: string, url: string): Promise<boolean> {
  if (!isShareSupported()) {
    return false;
  }

  try {
    await navigator.share({ title, url });
    return true;
  } catch (error) {
    if (error instanceof Error && error.name !== 'AbortError') {
      console.error('Share failed:', error);
    }
    return false;
  }
}

// Share files (images, PDFs, etc.)
export async function shareFiles(title: string, files: File[]): Promise<boolean> {
  if (!isFileShareSupported()) {
    return false;
  }

  // Check if these files can be shared
  if (!navigator.canShare({ files })) {
    return false;
  }

  try {
    await navigator.share({ title, files });
    return true;
  } catch (error) {
    if (error instanceof Error && error.name !== 'AbortError') {
      console.error('Share failed:', error);
    }
    return false;
  }
}

// Copy text to clipboard (fallback for when share isn't available)
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();

    try {
      document.execCommand('copy');
      return true;
    } catch {
      return false;
    } finally {
      document.body.removeChild(textarea);
    }
  }
}
