import type { ReactNode } from 'react';

interface HeaderProps {
  title: string;
  leftAction?: ReactNode;
  rightAction?: ReactNode;
}

export default function Header({ title, leftAction, rightAction }: HeaderProps) {
  return (
    <header className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-gray-100 safe-top">
      <div className="flex items-center justify-between h-14 px-4">
        <div className="flex items-center min-w-0">
          {leftAction}
          {title && (
            <h1 className="text-lg font-semibold text-gray-900 truncate ml-2">
              {title}
            </h1>
          )}
        </div>
        {rightAction && (
          <div className="flex items-center">
            {rightAction}
          </div>
        )}
      </div>
    </header>
  );
}
