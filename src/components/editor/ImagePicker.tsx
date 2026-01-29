import { useRef } from 'react';
import { PhotoIcon, CameraIcon } from '../common/Icons';

interface ImagePickerProps {
  onSelect: (file: File) => void;
  onClose: () => void;
}

export default function ImagePicker({ onSelect, onClose }: ImagePickerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onSelect(file);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      <div className="relative bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-sm shadow-xl">
        <div className="p-4 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-center">Add Image</h3>
        </div>

        <div className="p-4 space-y-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-3 w-full p-4 rounded-lg hover:bg-gray-50"
          >
            <div className="w-10 h-10 rounded-full bg-noodle-100 flex items-center justify-center">
              <PhotoIcon className="w-5 h-5 text-noodle-600" />
            </div>
            <span className="font-medium">Choose from Library</span>
          </button>

          <button
            onClick={() => cameraInputRef.current?.click()}
            className="flex items-center gap-3 w-full p-4 rounded-lg hover:bg-gray-50"
          >
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
              <CameraIcon className="w-5 h-5 text-blue-600" />
            </div>
            <span className="font-medium">Take Photo</span>
          </button>
        </div>

        <div className="p-4 border-t border-gray-100">
          <button
            onClick={onClose}
            className="w-full py-3 text-noodle-500 font-medium hover:bg-gray-50 rounded-lg"
          >
            Cancel
          </button>
        </div>

        {/* Hidden file inputs */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>
    </div>
  );
}
