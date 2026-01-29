import { useState, useRef, useCallback } from 'react';
import type { ImageBlock as ImageBlockType } from '../../../types/models';
import { TrashIcon, XMarkIcon } from '../../common/Icons';

interface ImageBlockProps {
  block: ImageBlockType;
  imageUrl: string | null;
  onChange: (block: ImageBlockType) => void;
  onDelete: () => void;
}

export default function ImageBlockComponent({ block, imageUrl, onChange, onDelete }: ImageBlockProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);
  const startResizeRef = useRef<{ x: number; width: number } | null>(null);

  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    if (!imageRef.current) return;

    setIsResizing(true);
    startResizeRef.current = {
      x: e.clientX,
      width: imageRef.current.offsetWidth,
    };

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!startResizeRef.current) return;

      const delta = moveEvent.clientX - startResizeRef.current.x;
      const newWidth = Math.max(100, startResizeRef.current.width + delta);

      if (imageRef.current) {
        imageRef.current.style.width = `${newWidth}px`;
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      if (imageRef.current) {
        onChange({
          ...block,
          width: imageRef.current.offsetWidth,
        });
      }
      startResizeRef.current = null;
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, [block, onChange]);

  const handleCaptionChange = useCallback((caption: string) => {
    onChange({ ...block, caption });
  }, [block, onChange]);

  if (!imageUrl) {
    return (
      <div className="my-4 p-8 bg-gray-100 rounded-lg text-center text-gray-500">
        Image loading...
      </div>
    );
  }

  return (
    <>
      <div className="my-4 group relative inline-block max-w-full">
        <img
          ref={imageRef}
          src={imageUrl}
          alt={block.caption || 'Attached image'}
          className="max-w-full rounded-lg cursor-pointer"
          style={{ width: block.width }}
          onClick={() => setIsFullscreen(true)}
        />

        {/* Resize handle */}
        <div
          className="absolute right-0 top-0 bottom-0 w-3 cursor-ew-resize opacity-0 group-hover:opacity-100 bg-noodle-500/20 rounded-r-lg"
          onMouseDown={handleResizeStart}
        />

        {/* Overlay controls */}
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
          <button
            onClick={onDelete}
            className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 shadow"
          >
            <TrashIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Caption */}
        <input
          type="text"
          value={block.caption || ''}
          onChange={(e) => handleCaptionChange(e.target.value)}
          placeholder="Add a caption..."
          className="block w-full mt-2 text-sm text-center text-gray-500 bg-transparent focus:outline-none focus:bg-gray-50 rounded px-2 py-1"
        />

        {/* Resize indicator */}
        {isResizing && (
          <div className="absolute inset-0 border-2 border-noodle-500 rounded-lg pointer-events-none" />
        )}
      </div>

      {/* Fullscreen modal */}
      {isFullscreen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center"
          onClick={() => setIsFullscreen(false)}
        >
          <button
            onClick={() => setIsFullscreen(false)}
            className="absolute top-4 right-4 p-2 text-white hover:bg-white/10 rounded-full"
          >
            <XMarkIcon className="w-8 h-8" />
          </button>
          <img
            src={imageUrl}
            alt={block.caption || 'Attached image'}
            className="max-w-[90vw] max-h-[90vh] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          {block.caption && (
            <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white text-center max-w-2xl">
              {block.caption}
            </p>
          )}
        </div>
      )}
    </>
  );
}

// Helper to create an image block
export function createImageBlock(attachmentId: string, width?: number, height?: number): ImageBlockType {
  return {
    id: crypto.randomUUID(),
    type: 'image',
    attachmentId,
    width,
    height,
  };
}
