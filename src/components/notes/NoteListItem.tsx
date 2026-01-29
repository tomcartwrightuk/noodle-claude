import type { Note } from '../../types/models';
import { extractTitle, extractPreview } from '../../types/models';
import { formatRelativeDate } from '../../utils/dateUtils';
import { PinIcon, LockClosedIcon, PhotoIcon } from '../common/Icons';

interface NoteListItemProps {
  note: Note;
  onClick: () => void;
}

export default function NoteListItem({ note, onClick }: NoteListItemProps) {
  const title = extractTitle(note.body);
  const preview = extractPreview(note.body);
  const date = formatRelativeDate(note.updatedAt);
  const hasAttachments = note.attachmentIds.length > 0;

  return (
    <button
      onClick={onClick}
      className="note-list-item w-full text-left"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-medium text-gray-900 truncate">{title}</h3>
            {note.isPinned && (
              <PinIcon className="w-4 h-4 text-noodle-500 flex-shrink-0" />
            )}
            {note.isLocked && (
              <LockClosedIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
            )}
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-sm text-gray-500">{date}</span>
            {preview && (
              <>
                <span className="text-gray-300">·</span>
                <p className="text-sm text-gray-500 truncate">{preview}</p>
              </>
            )}
          </div>
        </div>
        {hasAttachments && (
          <PhotoIcon className="w-5 h-5 text-gray-400 flex-shrink-0" />
        )}
      </div>
    </button>
  );
}
