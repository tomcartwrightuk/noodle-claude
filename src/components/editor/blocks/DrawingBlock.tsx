import { useRef, useEffect, useState, useCallback } from 'react';
import * as fabric from 'fabric';
import type { DrawingBlock as DrawingBlockType } from '../../../types/models';
import { PencilIcon, TrashIcon, XMarkIcon } from '../../common/Icons';

interface DrawingBlockProps {
  block: DrawingBlockType;
  onChange: (block: DrawingBlockType) => void;
  onDelete: () => void;
}

type Tool = 'pen' | 'marker' | 'eraser' | 'select';

const COLORS = [
  '#000000', // Black
  '#1f2937', // Gray
  '#dc2626', // Red
  '#ea580c', // Orange
  '#f59e0b', // Amber/Noodle
  '#16a34a', // Green
  '#2563eb', // Blue
  '#7c3aed', // Purple
];

const STROKE_WIDTHS = [2, 4, 8, 16];

export default function DrawingBlockComponent({ block, onChange, onDelete }: DrawingBlockProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [tool, setTool] = useState<Tool>('pen');
  const [color, setColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(4);

  // Initialize fabric canvas
  useEffect(() => {
    if (!canvasRef.current || fabricCanvasRef.current) return;

    const canvas = new fabric.Canvas(canvasRef.current, {
      width: block.width,
      height: block.height,
      backgroundColor: '#ffffff',
      isDrawingMode: true,
    });

    fabricCanvasRef.current = canvas;

    // Load existing data
    if (block.data) {
      try {
        canvas.loadFromJSON(JSON.parse(block.data)).then(() => {
          canvas.renderAll();
        });
      } catch {
        // Ignore invalid JSON
      }
    }

    // Save on changes
    canvas.on('object:added', saveCanvas);
    canvas.on('object:modified', saveCanvas);
    canvas.on('object:removed', saveCanvas);

    return () => {
      canvas.dispose();
      fabricCanvasRef.current = null;
    };
  }, []);

  const saveCanvas = useCallback(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const data = JSON.stringify(canvas.toJSON());
    onChange({ ...block, data });
  }, [block, onChange]);

  // Update brush settings
  useEffect(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    if (tool === 'eraser') {
      canvas.isDrawingMode = true;
      canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
      canvas.freeDrawingBrush.color = '#ffffff';
      canvas.freeDrawingBrush.width = strokeWidth * 4;
    } else if (tool === 'select') {
      canvas.isDrawingMode = false;
    } else {
      canvas.isDrawingMode = true;
      canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
      canvas.freeDrawingBrush.color = color;
      canvas.freeDrawingBrush.width = tool === 'marker' ? strokeWidth * 2 : strokeWidth;
    }
  }, [tool, color, strokeWidth]);

  const handleClear = useCallback(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    if (confirm('Clear the entire drawing?')) {
      canvas.clear();
      canvas.backgroundColor = '#ffffff';
      canvas.renderAll();
      saveCanvas();
    }
  }, [saveCanvas]);

  const handleUndo = useCallback(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const objects = canvas.getObjects();
    if (objects.length > 0) {
      canvas.remove(objects[objects.length - 1]);
      canvas.renderAll();
    }
  }, []);

  if (!isEditing) {
    // Show preview
    return (
      <div className="my-4 group relative inline-block">
        <div
          className="border border-gray-200 rounded-lg overflow-hidden cursor-pointer"
          onClick={() => setIsEditing(true)}
          style={{ width: block.width, height: block.height }}
        >
          <canvas
            ref={canvasRef}
            className="w-full h-full"
          />
        </div>
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
          <button
            onClick={() => setIsEditing(true)}
            className="p-2 bg-noodle-500 text-white rounded-lg hover:bg-noodle-600 shadow"
          >
            <PencilIcon className="w-4 h-4" />
          </button>
          <button
            onClick={onDelete}
            className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 shadow"
          >
            <TrashIcon className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // Full editor
  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col">
      {/* Toolbar */}
      <div className="flex items-center gap-4 p-4 border-b border-gray-200">
        <button
          onClick={() => setIsEditing(false)}
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <XMarkIcon className="w-6 h-6" />
        </button>

        <div className="h-6 w-px bg-gray-200" />

        {/* Tools */}
        <div className="flex gap-1">
          {(['pen', 'marker', 'eraser', 'select'] as Tool[]).map((t) => (
            <button
              key={t}
              onClick={() => setTool(t)}
              className={`px-3 py-2 rounded-lg capitalize ${
                tool === t ? 'bg-noodle-100 text-noodle-700' : 'hover:bg-gray-100'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="h-6 w-px bg-gray-200" />

        {/* Colors */}
        <div className="flex gap-1">
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className={`w-8 h-8 rounded-full border-2 ${
                color === c ? 'border-noodle-500' : 'border-transparent'
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>

        <div className="h-6 w-px bg-gray-200" />

        {/* Stroke widths */}
        <div className="flex gap-1 items-center">
          {STROKE_WIDTHS.map((w) => (
            <button
              key={w}
              onClick={() => setStrokeWidth(w)}
              className={`p-2 rounded-lg ${
                strokeWidth === w ? 'bg-noodle-100' : 'hover:bg-gray-100'
              }`}
            >
              <div
                className="rounded-full bg-current"
                style={{ width: w * 2, height: w * 2 }}
              />
            </button>
          ))}
        </div>

        <div className="h-6 w-px bg-gray-200" />

        {/* Actions */}
        <button
          onClick={handleUndo}
          className="px-3 py-2 hover:bg-gray-100 rounded-lg"
        >
          Undo
        </button>
        <button
          onClick={handleClear}
          className="px-3 py-2 text-red-500 hover:bg-red-50 rounded-lg"
        >
          Clear
        </button>
      </div>

      {/* Canvas */}
      <div className="flex-1 overflow-auto flex items-center justify-center bg-gray-50 p-4">
        <div className="border border-gray-200 shadow-lg rounded-lg overflow-hidden bg-white">
          <canvas
            ref={canvasRef}
          />
        </div>
      </div>
    </div>
  );
}

// Helper to create a drawing block
export function createDrawingBlock(width = 600, height = 400): DrawingBlockType {
  return {
    id: crypto.randomUUID(),
    type: 'drawing',
    data: '',
    width,
    height,
  };
}
