import { useState, useRef, useCallback, useEffect } from 'react';
import { XMarkIcon, PhotoIcon } from '../common/Icons';

interface DocumentScannerProps {
  onCapture: (imageBlob: Blob) => void;
  onClose: () => void;
}

export default function DocumentScanner({ onCapture, onClose }: DocumentScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [capturedImages, setCapturedImages] = useState<Blob[]>([]);
  const [isCapturing, setIsCapturing] = useState(false);

  // Start camera on mount
  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment', // Prefer back camera
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setStream(mediaStream);
      setError(null);
    } catch (err) {
      console.error('Failed to access camera:', err);
      setError('Unable to access camera. Please check permissions or use the file picker.');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const captureImage = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    setIsCapturing(true);

    const video = videoRef.current;
    const canvas = canvasRef.current;

    // Set canvas size to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw current video frame
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);

    // Apply simple image processing for document scanning effect
    // Increase contrast and convert to higher quality
    applyDocumentEffect(ctx, canvas.width, canvas.height);

    // Convert to blob
    canvas.toBlob(
      (blob) => {
        if (blob) {
          setCapturedImages(prev => [...prev, blob]);
        }
        setIsCapturing(false);
      },
      'image/jpeg',
      0.9
    );
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Process selected images
    Array.from(files).forEach(file => {
      // Create a processed version of the image
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.drawImage(img, 0, 0);
        applyDocumentEffect(ctx, canvas.width, canvas.height);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              setCapturedImages(prev => [...prev, blob]);
            }
          },
          'image/jpeg',
          0.9
        );
      };
      img.src = URL.createObjectURL(file);
    });
  }, []);

  const removeImage = useCallback((index: number) => {
    setCapturedImages(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleDone = useCallback(() => {
    // For now, just use the first image
    // In a full implementation, we'd combine them into a PDF
    if (capturedImages.length > 0) {
      onCapture(capturedImages[0]);
    }
    onClose();
  }, [capturedImages, onCapture, onClose]);

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-black/50 text-white">
        <button onClick={onClose} className="p-2 -ml-2">
          <XMarkIcon className="w-6 h-6" />
        </button>
        <h2 className="text-lg font-medium">Scan Document</h2>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="p-2 -mr-2"
        >
          <PhotoIcon className="w-6 h-6" />
        </button>
      </div>

      {/* Camera view */}
      <div className="flex-1 relative">
        {error ? (
          <div className="absolute inset-0 flex items-center justify-center p-8 text-center text-white">
            <div>
              <p className="mb-4">{error}</p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 bg-noodle-500 rounded-lg"
              >
                Select from Photos
              </button>
            </div>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Document guide overlay */}
            <div className="absolute inset-8 border-2 border-white/50 rounded-lg pointer-events-none">
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-white/70 text-sm">
                Align document within frame
              </div>
            </div>

            {/* Flash effect */}
            {isCapturing && (
              <div className="absolute inset-0 bg-white animate-pulse" />
            )}
          </>
        )}
      </div>

      {/* Captured images strip */}
      {capturedImages.length > 0 && (
        <div className="bg-black/80 p-4">
          <div className="flex gap-2 overflow-x-auto">
            {capturedImages.map((blob, index) => (
              <div key={index} className="relative flex-shrink-0">
                <img
                  src={URL.createObjectURL(blob)}
                  alt={`Page ${index + 1}`}
                  className="w-16 h-20 object-cover rounded"
                />
                <button
                  onClick={() => removeImage(index)}
                  className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center"
                >
                  <XMarkIcon className="w-3 h-3 text-white" />
                </button>
                <span className="absolute bottom-0.5 right-0.5 text-xs text-white bg-black/50 px-1 rounded">
                  {index + 1}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="flex items-center justify-center gap-8 p-6 bg-black">
        <button
          onClick={captureImage}
          disabled={!!error || isCapturing}
          className="w-16 h-16 rounded-full border-4 border-white flex items-center justify-center disabled:opacity-50"
        >
          <div className="w-12 h-12 rounded-full bg-white" />
        </button>

        {capturedImages.length > 0 && (
          <button
            onClick={handleDone}
            className="absolute right-4 px-4 py-2 bg-noodle-500 text-white rounded-lg font-medium"
          >
            Done ({capturedImages.length})
          </button>
        )}
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFileSelect}
      />

      {/* Hidden canvas for processing */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}

// Simple document enhancement effect
function applyDocumentEffect(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  // Simple contrast and brightness adjustment
  const contrast = 1.2;
  const brightness = 10;

  for (let i = 0; i < data.length; i += 4) {
    // Apply contrast and brightness
    data[i] = Math.min(255, Math.max(0, ((data[i] - 128) * contrast) + 128 + brightness)); // R
    data[i + 1] = Math.min(255, Math.max(0, ((data[i + 1] - 128) * contrast) + 128 + brightness)); // G
    data[i + 2] = Math.min(255, Math.max(0, ((data[i + 2] - 128) * contrast) + 128 + brightness)); // B
  }

  ctx.putImageData(imageData, 0, 0);
}
