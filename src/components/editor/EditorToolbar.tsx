import type { Editor } from 'slate';
import { useSlate } from 'slate-react';
import {
  toggleMark,
  toggleBlock,
  insertChecklist,
  isMarkActive,
  isBlockActive,
} from './NoteEditor';
import {
  BoldIcon,
  ItalicIcon,
  UnderlineIcon,
  StrikethroughIcon,
  CodeBracketIcon,
  ListBulletIcon,
  NumberedListIcon,
  ChecklistIcon,
  UndoIcon,
  RedoIcon,
} from '../common/Icons';

interface EditorToolbarProps {
  editor: Editor;
}

export default function EditorToolbar({ editor: _editor }: EditorToolbarProps) {
  const editor = useSlate();

  return (
    <div className="flex items-center gap-1 px-4 py-2 border-b border-gray-100 bg-white overflow-x-auto">
      {/* Undo/Redo */}
      <ToolbarButton
        onClick={() => editor.undo()}
        disabled={editor.history.undos.length === 0}
        title="Undo (Ctrl+Z)"
      >
        <UndoIcon className="w-5 h-5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.redo()}
        disabled={editor.history.redos.length === 0}
        title="Redo (Ctrl+Shift+Z)"
      >
        <RedoIcon className="w-5 h-5" />
      </ToolbarButton>

      <div className="w-px h-6 bg-gray-200 mx-1" />

      {/* Text Formatting */}
      <MarkButton format="bold" title="Bold (Ctrl+B)">
        <BoldIcon className="w-5 h-5" />
      </MarkButton>
      <MarkButton format="italic" title="Italic (Ctrl+I)">
        <ItalicIcon className="w-5 h-5" />
      </MarkButton>
      <MarkButton format="underline" title="Underline (Ctrl+U)">
        <UnderlineIcon className="w-5 h-5" />
      </MarkButton>
      <MarkButton format="strikethrough" title="Strikethrough">
        <StrikethroughIcon className="w-5 h-5" />
      </MarkButton>
      <MarkButton format="code" title="Code">
        <CodeBracketIcon className="w-5 h-5" />
      </MarkButton>

      <div className="w-px h-6 bg-gray-200 mx-1" />

      {/* Block Formatting */}
      <BlockButton format="heading-one" title="Heading 1">
        <span className="text-sm font-bold">H1</span>
      </BlockButton>
      <BlockButton format="heading-two" title="Heading 2">
        <span className="text-sm font-bold">H2</span>
      </BlockButton>
      <BlockButton format="heading-three" title="Heading 3">
        <span className="text-sm font-bold">H3</span>
      </BlockButton>

      <div className="w-px h-6 bg-gray-200 mx-1" />

      {/* Lists */}
      <BlockButton format="bulleted-list" title="Bulleted List">
        <ListBulletIcon className="w-5 h-5" />
      </BlockButton>
      <BlockButton format="numbered-list" title="Numbered List">
        <NumberedListIcon className="w-5 h-5" />
      </BlockButton>
      <ChecklistButton />
    </div>
  );
}

function ToolbarButton({
  onClick,
  disabled,
  active,
  title,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`p-2 rounded transition-colors ${
        active
          ? 'bg-noodle-100 text-noodle-700'
          : disabled
          ? 'text-gray-300 cursor-not-allowed'
          : 'text-gray-600 hover:bg-gray-100'
      }`}
    >
      {children}
    </button>
  );
}

function MarkButton({
  format,
  title,
  children,
}: {
  format: 'bold' | 'italic' | 'underline' | 'strikethrough' | 'code';
  title?: string;
  children: React.ReactNode;
}) {
  const editor = useSlate();
  const isActive = isMarkActive(editor, format);

  return (
    <ToolbarButton
      onClick={() => toggleMark(editor, format)}
      active={isActive}
      title={title}
    >
      {children}
    </ToolbarButton>
  );
}

function BlockButton({
  format,
  title,
  children,
}: {
  format: 'heading-one' | 'heading-two' | 'heading-three' | 'bulleted-list' | 'numbered-list';
  title?: string;
  children: React.ReactNode;
}) {
  const editor = useSlate();
  const isActive = isBlockActive(editor, format);

  return (
    <ToolbarButton
      onClick={() => toggleBlock(editor, format)}
      active={isActive}
      title={title}
    >
      {children}
    </ToolbarButton>
  );
}

function ChecklistButton() {
  const editor = useSlate();
  const isActive = isBlockActive(editor, 'checklist-item');

  return (
    <ToolbarButton
      onClick={() => insertChecklist(editor)}
      active={isActive}
      title="Checklist"
    >
      <ChecklistIcon className="w-5 h-5" />
    </ToolbarButton>
  );
}
