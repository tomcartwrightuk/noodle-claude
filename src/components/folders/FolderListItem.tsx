import type { ReactNode } from 'react';
import { ChevronRightIcon } from '../common/Icons';

interface FolderListItemProps {
  icon: ReactNode;
  name: string;
  count?: number;
  onClick: () => void;
}

export default function FolderListItem({ icon, name, count, onClick }: FolderListItemProps) {
  return (
    <button
      onClick={onClick}
      className="folder-list-item w-full"
    >
      <div className="flex-shrink-0">
        {icon}
      </div>
      <div className="flex-1 ml-3 text-left">
        <span className="text-gray-900">{name}</span>
      </div>
      <div className="flex items-center gap-2 text-gray-400">
        {count !== undefined && (
          <span className="text-sm">{count}</span>
        )}
        <ChevronRightIcon className="w-5 h-5" />
      </div>
    </button>
  );
}
