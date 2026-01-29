import { useRef, useState, type ReactNode } from 'react';

interface SwipeAction {
  label: string;
  icon?: ReactNode;
  color: string;
  onClick: () => void;
}

interface SwipeableRowProps {
  children: ReactNode;
  leftActions?: SwipeAction[];
  rightActions?: SwipeAction[];
}

export default function SwipeableRow({ children, leftActions = [], rightActions = [] }: SwipeableRowProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const startXRef = useRef<number>(0);
  const currentXRef = useRef<number>(0);
  const [offset, setOffset] = useState(0);
  const [isActive, setIsActive] = useState(false);

  const leftWidth = leftActions.length * 80;
  const rightWidth = rightActions.length * 80;

  const handleTouchStart = (e: React.TouchEvent) => {
    startXRef.current = e.touches[0].clientX;
    currentXRef.current = offset;
    setIsActive(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isActive) return;

    const deltaX = e.touches[0].clientX - startXRef.current;
    let newOffset = currentXRef.current + deltaX;

    // Limit the swipe distance
    if (newOffset > leftWidth) {
      newOffset = leftWidth + (newOffset - leftWidth) * 0.2;
    }
    if (newOffset < -rightWidth) {
      newOffset = -rightWidth + (newOffset + rightWidth) * 0.2;
    }

    setOffset(newOffset);
  };

  const handleTouchEnd = () => {
    setIsActive(false);

    // Snap to actions or back to center
    if (offset > leftWidth / 2 && leftActions.length > 0) {
      setOffset(leftWidth);
    } else if (offset < -rightWidth / 2 && rightActions.length > 0) {
      setOffset(-rightWidth);
    } else {
      setOffset(0);
    }
  };

  const handleActionClick = (action: SwipeAction) => {
    setOffset(0);
    action.onClick();
  };

  return (
    <div className="relative overflow-hidden">
      {/* Left actions */}
      {leftActions.length > 0 && (
        <div
          className="absolute left-0 top-0 bottom-0 flex"
          style={{ transform: `translateX(${Math.min(0, offset - leftWidth)}px)` }}
        >
          {leftActions.map((action, index) => (
            <button
              key={index}
              onClick={() => handleActionClick(action)}
              className="w-20 flex flex-col items-center justify-center text-white text-xs font-medium"
              style={{ backgroundColor: action.color }}
            >
              {action.icon}
              <span className="mt-1">{action.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Right actions */}
      {rightActions.length > 0 && (
        <div
          className="absolute right-0 top-0 bottom-0 flex"
          style={{ transform: `translateX(${Math.max(0, offset + rightWidth)}px)` }}
        >
          {rightActions.map((action, index) => (
            <button
              key={index}
              onClick={() => handleActionClick(action)}
              className="w-20 flex flex-col items-center justify-center text-white text-xs font-medium"
              style={{ backgroundColor: action.color }}
            >
              {action.icon}
              <span className="mt-1">{action.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Main content */}
      <div
        ref={containerRef}
        className="relative bg-white touch-pan-y"
        style={{
          transform: `translateX(${offset}px)`,
          transition: isActive ? 'none' : 'transform 0.2s ease-out',
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {children}
      </div>
    </div>
  );
}
