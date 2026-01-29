import { useState, useCallback, useRef, useEffect } from 'react';
import type { TableBlock as TableBlockType, TableRow, TableCell } from '../../../types/models';
import { PlusIcon, TrashIcon } from '../../common/Icons';

interface TableBlockProps {
  block: TableBlockType;
  onChange: (block: TableBlockType) => void;
  onDelete: () => void;
}

export default function TableBlockComponent({ block, onChange, onDelete }: TableBlockProps) {
  const [focusedCell, setFocusedCell] = useState<{ rowIndex: number; cellIndex: number } | null>(null);

  const updateCell = useCallback((rowIndex: number, cellIndex: number, content: string) => {
    const newRows = [...block.rows];
    newRows[rowIndex] = {
      ...newRows[rowIndex],
      cells: newRows[rowIndex].cells.map((cell, i) =>
        i === cellIndex ? { ...cell, content } : cell
      ),
    };
    onChange({ ...block, rows: newRows });
  }, [block, onChange]);

  const addRow = useCallback(() => {
    const columnCount = block.rows[0]?.cells.length || 2;
    const newRow: TableRow = {
      id: crypto.randomUUID(),
      cells: Array.from({ length: columnCount }, () => ({
        id: crypto.randomUUID(),
        content: '',
      })),
    };
    onChange({ ...block, rows: [...block.rows, newRow] });
  }, [block, onChange]);

  const addColumn = useCallback(() => {
    const newRows = block.rows.map(row => ({
      ...row,
      cells: [...row.cells, { id: crypto.randomUUID(), content: '' }],
    }));
    onChange({ ...block, rows: newRows });
  }, [block, onChange]);

  const deleteRow = useCallback((rowIndex: number) => {
    if (block.rows.length <= 1) return;
    const newRows = block.rows.filter((_, i) => i !== rowIndex);
    onChange({ ...block, rows: newRows });
  }, [block, onChange]);

  const deleteColumn = useCallback((cellIndex: number) => {
    if (block.rows[0]?.cells.length <= 1) return;
    const newRows = block.rows.map(row => ({
      ...row,
      cells: row.cells.filter((_, i) => i !== cellIndex),
    }));
    onChange({ ...block, rows: newRows });
  }, [block, onChange]);

  const handleKeyDown = useCallback((
    e: React.KeyboardEvent,
    rowIndex: number,
    cellIndex: number
  ) => {
    const columnCount = block.rows[0]?.cells.length || 0;
    const rowCount = block.rows.length;

    switch (e.key) {
      case 'Tab':
        e.preventDefault();
        if (e.shiftKey) {
          // Move backwards
          if (cellIndex > 0) {
            setFocusedCell({ rowIndex, cellIndex: cellIndex - 1 });
          } else if (rowIndex > 0) {
            setFocusedCell({ rowIndex: rowIndex - 1, cellIndex: columnCount - 1 });
          }
        } else {
          // Move forward
          if (cellIndex < columnCount - 1) {
            setFocusedCell({ rowIndex, cellIndex: cellIndex + 1 });
          } else if (rowIndex < rowCount - 1) {
            setFocusedCell({ rowIndex: rowIndex + 1, cellIndex: 0 });
          } else {
            // Add a new row and move to first cell
            addRow();
            setFocusedCell({ rowIndex: rowIndex + 1, cellIndex: 0 });
          }
        }
        break;
      case 'Enter':
        if (e.shiftKey) {
          // Allow multiline in cell
          return;
        }
        e.preventDefault();
        if (rowIndex < rowCount - 1) {
          setFocusedCell({ rowIndex: rowIndex + 1, cellIndex });
        } else {
          addRow();
          setFocusedCell({ rowIndex: rowIndex + 1, cellIndex });
        }
        break;
      case 'ArrowUp':
        if (rowIndex > 0) {
          e.preventDefault();
          setFocusedCell({ rowIndex: rowIndex - 1, cellIndex });
        }
        break;
      case 'ArrowDown':
        if (rowIndex < rowCount - 1) {
          e.preventDefault();
          setFocusedCell({ rowIndex: rowIndex + 1, cellIndex });
        }
        break;
    }
  }, [block.rows, addRow]);

  return (
    <div className="my-4 overflow-x-auto">
      <div className="inline-block min-w-full border border-gray-200 rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <tbody className="divide-y divide-gray-200">
            {block.rows.map((row, rowIndex) => (
              <tr key={row.id} className="group">
                {row.cells.map((cell, cellIndex) => (
                  <TableCellComponent
                    key={cell.id}
                    cell={cell}
                    rowIndex={rowIndex}
                    cellIndex={cellIndex}
                    isFocused={focusedCell?.rowIndex === rowIndex && focusedCell?.cellIndex === cellIndex}
                    onFocus={() => setFocusedCell({ rowIndex, cellIndex })}
                    onChange={(content) => updateCell(rowIndex, cellIndex, content)}
                    onKeyDown={(e) => handleKeyDown(e, rowIndex, cellIndex)}
                  />
                ))}
                <td className="w-8 p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => deleteRow(rowIndex)}
                    className="p-1 text-gray-400 hover:text-red-500 rounded"
                    title="Delete row"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Column delete buttons */}
        <div className="flex border-t border-gray-200">
          {block.rows[0]?.cells.map((_, cellIndex) => (
            <div
              key={cellIndex}
              className="flex-1 flex justify-center p-1 opacity-0 hover:opacity-100 transition-opacity"
            >
              <button
                onClick={() => deleteColumn(cellIndex)}
                className="p-1 text-gray-400 hover:text-red-500 rounded"
                title="Delete column"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          ))}
          <div className="w-8" />
        </div>
      </div>

      {/* Add row/column buttons */}
      <div className="flex gap-2 mt-2">
        <button
          onClick={addRow}
          className="flex items-center gap-1 px-2 py-1 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded"
        >
          <PlusIcon className="w-4 h-4" />
          Add row
        </button>
        <button
          onClick={addColumn}
          className="flex items-center gap-1 px-2 py-1 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded"
        >
          <PlusIcon className="w-4 h-4" />
          Add column
        </button>
        <button
          onClick={onDelete}
          className="flex items-center gap-1 px-2 py-1 text-sm text-red-500 hover:text-red-700 hover:bg-red-50 rounded ml-auto"
        >
          <TrashIcon className="w-4 h-4" />
          Delete table
        </button>
      </div>
    </div>
  );
}

function TableCellComponent({
  cell,
  rowIndex,
  cellIndex,
  isFocused,
  onFocus,
  onChange,
  onKeyDown,
}: {
  cell: TableCell;
  rowIndex: number;
  cellIndex: number;
  isFocused: boolean;
  onFocus: () => void;
  onChange: (content: string) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
}) {
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isFocused && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isFocused]);

  return (
    <td className="border-r border-gray-200 last:border-r-0">
      <textarea
        ref={inputRef}
        value={cell.content}
        onChange={(e) => onChange(e.target.value)}
        onFocus={onFocus}
        onKeyDown={onKeyDown}
        className="w-full min-w-[100px] p-2 resize-none focus:outline-none focus:bg-blue-50 transition-colors"
        rows={1}
        placeholder={rowIndex === 0 ? `Column ${cellIndex + 1}` : ''}
      />
    </td>
  );
}

// Helper to create a default table
export function createDefaultTable(): TableBlockType {
  return {
    id: crypto.randomUUID(),
    type: 'table',
    rows: [
      {
        id: crypto.randomUUID(),
        cells: [
          { id: crypto.randomUUID(), content: '' },
          { id: crypto.randomUUID(), content: '' },
        ],
      },
      {
        id: crypto.randomUUID(),
        cells: [
          { id: crypto.randomUUID(), content: '' },
          { id: crypto.randomUUID(), content: '' },
        ],
      },
    ],
  };
}
