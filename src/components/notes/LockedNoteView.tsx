import { useAppDispatch } from '../../store/hooks';
import { unlockNote } from '../../features/auth/authSlice';
import { LockClosedIcon } from '../common/Icons';

interface LockedNoteViewProps {
  noteId: string;
}

export default function LockedNoteView({ noteId }: LockedNoteViewProps) {
  const dispatch = useAppDispatch();

  const handleUnlock = async () => {
    // For now, simple unlock. WebAuthn will be added later.
    const passcode = prompt('Enter passcode to unlock:');
    if (passcode) {
      // TODO: Verify passcode
      dispatch(unlockNote(noteId));
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
      <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
        <LockClosedIcon className="w-8 h-8 text-gray-400" />
      </div>
      <h2 className="text-lg font-medium text-gray-900 mb-2">This Note is Locked</h2>
      <p className="text-sm text-gray-500 mb-6">
        Authenticate to view the contents of this note.
      </p>
      <button
        onClick={handleUnlock}
        className="px-6 py-2 bg-noodle-500 text-white rounded-lg hover:bg-noodle-600 transition-colors"
      >
        View Note
      </button>
    </div>
  );
}
