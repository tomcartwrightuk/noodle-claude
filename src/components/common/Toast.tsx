import { useEffect } from 'react';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { selectToasts } from '../../features/ui/uiSelectors';
import { removeToast } from '../../features/ui/uiSlice';
import { CheckIcon, XMarkIcon } from './Icons';

export default function ToastContainer() {
  const toasts = useAppSelector(selectToasts);
  const dispatch = useAppDispatch();

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          id={toast.id}
          message={toast.message}
          type={toast.type}
          onDismiss={() => dispatch(removeToast(toast.id))}
        />
      ))}
    </div>
  );
}

interface ToastProps {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
  onDismiss: () => void;
}

function Toast({ id, message, type, onDismiss }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 4000);
    return () => clearTimeout(timer);
  }, [id, onDismiss]);

  const bgColor = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    info: 'bg-gray-800',
  }[type];

  const icon = {
    success: <CheckIcon className="w-5 h-5" />,
    error: <XMarkIcon className="w-5 h-5" />,
    info: null,
  }[type];

  return (
    <div
      className={`${bgColor} text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 pointer-events-auto animate-slide-up`}
    >
      {icon}
      <span className="flex-1">{message}</span>
      <button
        onClick={onDismiss}
        className="p-1 hover:bg-white/20 rounded"
      >
        <XMarkIcon className="w-4 h-4" />
      </button>
    </div>
  );
}
