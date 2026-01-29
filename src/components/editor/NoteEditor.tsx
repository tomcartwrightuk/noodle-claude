import { useState, useCallback, useMemo } from 'react';
import { createEditor, type Descendant, Editor, Transforms, Element as SlateElement } from 'slate';
import { Slate, Editable, withReact, useSlateStatic, ReactEditor, type RenderElementProps, type RenderLeafProps } from 'slate-react';
import { withHistory } from 'slate-history';
import type { Note, ContentBlock, TextBlock } from '../../types/models';
import EditorToolbar from './EditorToolbar';

interface NoteEditorProps {
  note: Note;
  onSave: (body: ContentBlock[]) => void;
}

// Custom element types for Slate
type CustomElement = {
  type: 'paragraph' | 'heading-one' | 'heading-two' | 'heading-three' | 'bulleted-list' | 'numbered-list' | 'list-item' | 'checklist-item';
  children: CustomText[];
  checked?: boolean;
};

type CustomText = {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  code?: boolean;
};

declare module 'slate' {
  interface CustomTypes {
    Editor: ReturnType<typeof withHistory> & ReturnType<typeof withReact>;
    Element: CustomElement;
    Text: CustomText;
  }
}

// Convert note body to Slate format
function noteBodyToSlate(body: ContentBlock[]): Descendant[] {
  if (body.length === 0) {
    return [{ type: 'paragraph', children: [{ text: '' }] }];
  }

  const descendants: Descendant[] = [];

  for (const block of body) {
    if (block.type === 'text') {
      // Convert existing Slate content
      for (const node of block.content) {
        descendants.push(node as unknown as Descendant);
      }
    } else if (block.type === 'checklist') {
      for (const item of block.items) {
        descendants.push({
          type: 'checklist-item',
          checked: item.checked,
          children: [{ text: item.text }],
        });
      }
    }
  }

  if (descendants.length === 0) {
    return [{ type: 'paragraph', children: [{ text: '' }] }];
  }

  return descendants;
}

// Convert Slate content back to note body
function slateToNoteBody(descendants: Descendant[]): ContentBlock[] {
  const textBlock: TextBlock = {
    id: crypto.randomUUID(),
    type: 'text',
    content: descendants as TextBlock['content'],
  };

  return [textBlock];
}

export default function NoteEditor({ note, onSave }: NoteEditorProps) {
  const editor = useMemo(() => withHistory(withReact(createEditor())), []);

  const [value, setValue] = useState<Descendant[]>(() => noteBodyToSlate(note.body));

  const handleChange = useCallback((newValue: Descendant[]) => {
    setValue(newValue);

    // Check if content actually changed (not just selection)
    const isAstChange = editor.operations.some(
      op => op.type !== 'set_selection'
    );

    if (isAstChange) {
      onSave(slateToNoteBody(newValue));
    }
  }, [editor.operations, onSave]);

  const renderElement = useCallback((props: RenderElementProps) => {
    switch (props.element.type) {
      case 'heading-one':
        return <h1 className="text-2xl font-bold my-4" {...props.attributes}>{props.children}</h1>;
      case 'heading-two':
        return <h2 className="text-xl font-bold my-3" {...props.attributes}>{props.children}</h2>;
      case 'heading-three':
        return <h3 className="text-lg font-bold my-2" {...props.attributes}>{props.children}</h3>;
      case 'bulleted-list':
        return <ul className="list-disc list-inside my-2" {...props.attributes}>{props.children}</ul>;
      case 'numbered-list':
        return <ol className="list-decimal list-inside my-2" {...props.attributes}>{props.children}</ol>;
      case 'list-item':
        return <li {...props.attributes}>{props.children}</li>;
      case 'checklist-item':
        return <ChecklistItemElement {...props} />;
      default:
        return <p className="my-1" {...props.attributes}>{props.children}</p>;
    }
  }, []);

  const renderLeaf = useCallback((props: RenderLeafProps) => {
    let { children } = props;

    if (props.leaf.bold) {
      children = <strong>{children}</strong>;
    }
    if (props.leaf.italic) {
      children = <em>{children}</em>;
    }
    if (props.leaf.underline) {
      children = <u>{children}</u>;
    }
    if (props.leaf.strikethrough) {
      children = <s className="text-gray-400">{children}</s>;
    }
    if (props.leaf.code) {
      children = <code className="px-1 py-0.5 bg-gray-100 rounded font-mono text-sm">{children}</code>;
    }

    return <span {...props.attributes}>{children}</span>;
  }, []);

  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    // Handle keyboard shortcuts
    if (event.ctrlKey || event.metaKey) {
      switch (event.key) {
        case 'b':
          event.preventDefault();
          toggleMark(editor, 'bold');
          break;
        case 'i':
          event.preventDefault();
          toggleMark(editor, 'italic');
          break;
        case 'u':
          event.preventDefault();
          toggleMark(editor, 'underline');
          break;
        case 'z':
          if (event.shiftKey) {
            event.preventDefault();
            editor.redo();
          }
          break;
      }
    }

    // Handle enter key for checklists
    if (event.key === 'Enter') {
      const [match] = Editor.nodes(editor, {
        match: n => SlateElement.isElement(n) && n.type === 'checklist-item',
      });

      if (match) {
        event.preventDefault();
        const text = Editor.string(editor, match[1]);

        if (text === '') {
          // Empty checklist item - convert to paragraph
          Transforms.setNodes(editor, { type: 'paragraph' });
        } else {
          // Insert new checklist item
          Transforms.insertNodes(editor, {
            type: 'checklist-item',
            checked: false,
            children: [{ text: '' }],
          });
        }
      }
    }
  }, [editor]);

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Slate editor={editor} initialValue={value} onChange={handleChange}>
        <EditorToolbar editor={editor} />
        <div className="flex-1 overflow-auto px-4 py-2">
          <Editable
            className="min-h-full outline-none prose prose-sm max-w-none"
            renderElement={renderElement}
            renderLeaf={renderLeaf}
            onKeyDown={handleKeyDown}
            placeholder="Start typing..."
            spellCheck
            autoFocus
          />
        </div>
      </Slate>
    </div>
  );
}

// Checklist item component
function ChecklistItemElement({ attributes, children, element }: RenderElementProps) {
  const editor = useSlateStatic();
  const checked = 'checked' in element ? element.checked : false;

  const handleToggle = () => {
    const path = ReactEditor.findPath(editor, element);
    Transforms.setNodes(editor, { checked: !checked }, { at: path });
  };

  return (
    <div className="flex items-start gap-2 my-1" {...attributes}>
      <span contentEditable={false} className="select-none">
        <input
          type="checkbox"
          checked={checked}
          onChange={handleToggle}
          className="mt-1 w-4 h-4 rounded border-gray-300 text-noodle-500 focus:ring-noodle-500"
        />
      </span>
      <span className={checked ? 'text-gray-400 line-through' : ''}>
        {children}
      </span>
    </div>
  );
}

// Helper functions for formatting
export function toggleMark(editor: Editor, format: keyof Omit<CustomText, 'text'>) {
  const isActive = isMarkActive(editor, format);

  if (isActive) {
    Editor.removeMark(editor, format);
  } else {
    Editor.addMark(editor, format, true);
  }
}

export function isMarkActive(editor: Editor, format: keyof Omit<CustomText, 'text'>) {
  const marks = Editor.marks(editor);
  return marks ? marks[format] === true : false;
}

export function toggleBlock(editor: Editor, format: CustomElement['type']) {
  const isActive = isBlockActive(editor, format);
  const isList = format === 'bulleted-list' || format === 'numbered-list';

  Transforms.unwrapNodes(editor, {
    match: n => SlateElement.isElement(n) && ['bulleted-list', 'numbered-list'].includes(n.type),
    split: true,
  });

  const newType = isActive ? 'paragraph' : isList ? 'list-item' : format;
  Transforms.setNodes(editor, { type: newType });

  if (!isActive && isList) {
    const block = { type: format, children: [] };
    Transforms.wrapNodes(editor, block as unknown as CustomElement);
  }
}

export function isBlockActive(editor: Editor, format: CustomElement['type']) {
  const [match] = Editor.nodes(editor, {
    match: n => SlateElement.isElement(n) && n.type === format,
  });
  return !!match;
}

export function insertChecklist(editor: Editor) {
  const [match] = Editor.nodes(editor, {
    match: n => SlateElement.isElement(n) && n.type === 'checklist-item',
  });

  if (match) {
    // Already in checklist, convert to paragraph
    Transforms.setNodes(editor, { type: 'paragraph' });
  } else {
    Transforms.setNodes(editor, { type: 'checklist-item', checked: false });
  }
}
