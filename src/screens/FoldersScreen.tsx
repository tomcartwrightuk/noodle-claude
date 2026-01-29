import { useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { selectRootFolders, selectSmartFolders } from '../features/folders/foldersSelectors';
import { selectNotesCount, selectDeletedNotesCount, selectFolderNotesCount } from '../features/notes/notesSelectors';
import { createFolder } from '../features/folders/foldersSlice';
import { createFolder as createNewFolder } from '../types/models';
import Header from '../components/common/Header';
import FolderListItem from '../components/folders/FolderListItem';
import { FolderIcon, TrashIcon, MagnifyingGlassIcon, PlusIcon, DocumentTextIcon } from '../components/common/Icons';

export default function FoldersScreen() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const folders = useAppSelector(selectRootFolders);
  const smartFolders = useAppSelector(selectSmartFolders);
  const totalNotesCount = useAppSelector(selectNotesCount);
  const deletedCount = useAppSelector(selectDeletedNotesCount);

  const handleCreateFolder = () => {
    const name = prompt('Enter folder name:');
    if (name?.trim()) {
      dispatch(createFolder(createNewFolder(name.trim())));
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <Header
        title="Folders"
        rightAction={
          <button
            onClick={handleCreateFolder}
            className="p-2 -mr-2 text-noodle-500 hover:text-noodle-600"
            aria-label="Create folder"
          >
            <PlusIcon className="w-6 h-6" />
          </button>
        }
      />

      <div className="flex-1 overflow-auto">
        {/* Search */}
        <button
          onClick={() => navigate('/search')}
          className="w-full px-4 py-3 flex items-center gap-3 bg-white border-b border-gray-100 text-gray-500 hover:bg-gray-50"
        >
          <MagnifyingGlassIcon className="w-5 h-5" />
          <span>Search Notes</span>
        </button>

        {/* System Folders */}
        <div className="mt-4">
          <h2 className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
            All Notes
          </h2>

          <FolderListItem
            icon={<DocumentTextIcon className="w-6 h-6 text-noodle-500" />}
            name="All Notes"
            count={totalNotesCount}
            onClick={() => navigate('/folders/all-notes')}
          />
        </div>

        {/* User Folders */}
        {folders.length > 0 && (
          <div className="mt-4">
            <h2 className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Folders
            </h2>

            {folders.map(folder => (
              <FolderListItemWithCount
                key={folder.id}
                folder={folder}
                onClick={() => navigate(`/folders/${folder.id}`)}
              />
            ))}
          </div>
        )}

        {/* Smart Folders */}
        {smartFolders.length > 0 && (
          <div className="mt-4">
            <h2 className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Smart Folders
            </h2>

            {smartFolders.map(folder => (
              <FolderListItem
                key={folder.id}
                icon={<FolderIcon className="w-6 h-6 text-purple-500" />}
                name={folder.name}
                onClick={() => navigate(`/folders/${folder.id}`)}
              />
            ))}
          </div>
        )}

        {/* Recently Deleted */}
        <div className="mt-4 mb-8">
          <FolderListItem
            icon={<TrashIcon className="w-6 h-6 text-gray-400" />}
            name="Recently Deleted"
            count={deletedCount}
            onClick={() => navigate('/recently-deleted')}
          />
        </div>
      </div>
    </div>
  );
}

function FolderListItemWithCount({ folder, onClick }: { folder: { id: string; name: string }; onClick: () => void }) {
  const count = useAppSelector(selectFolderNotesCount(folder.id));

  return (
    <FolderListItem
      icon={<FolderIcon className="w-6 h-6 text-noodle-500" />}
      name={folder.name}
      count={count}
      onClick={onClick}
    />
  );
}
