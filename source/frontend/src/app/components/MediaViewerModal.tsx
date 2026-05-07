import { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { Button } from './ui/button';

export interface MediaItem {
  _id: string;
  type: 'image' | 'video';
  url: string;
}

interface MediaViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: MediaItem[];
  currentIndex: number;
  onNavigate: (newIndex: number) => void;
}

export function MediaViewerModal({ isOpen, onClose, items, currentIndex, onNavigate }: MediaViewerModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex, items.length]);

  if (!isOpen || items.length === 0) return null;

  const currentMedia = items[currentIndex];

  const handlePrev = () => {
    if (items.length > 1) {
      onNavigate(currentIndex === 0 ? items.length - 1 : currentIndex - 1);
    }
  };

  const handleNext = () => {
    if (items.length > 1) {
      onNavigate(currentIndex === items.length - 1 ? 0 : currentIndex + 1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm animate-in fade-in duration-200">

      {}
      <div className="absolute top-0 w-full flex justify-between items-center p-4 z-[60]">
         <div className="text-white bg-black/50 px-3 py-1.5 rounded-full text-sm font-medium">
            {currentIndex + 1} / {items.length}
         </div>
         <div className="flex gap-2">
             <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 rounded-full" asChild title="Tải xuống">
                 <a href={currentMedia.url} download target="_blank" rel="noreferrer">
                     <Download className="w-5 h-5" />
                 </a>
             </Button>
             <Button variant="ghost" size="icon" className="text-white hover:bg-red-500/80 hover:text-white rounded-full transition-colors" onClick={onClose} title="Đóng">
                 <X className="w-6 h-6" />
             </Button>
         </div>
      </div>

      {}
      {items.length > 1 && (
         <Button
            variant="ghost"
            size="icon"
            className="absolute left-4 z-[60] text-white hover:bg-white/20 w-12 h-12 rounded-full hidden md:flex"
            onClick={handlePrev}
         >
            <ChevronLeft className="w-8 h-8" />
         </Button>
      )}

      {}
      <div className="relative max-w-[90vw] max-h-[90vh] flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
         {currentMedia.type === 'image' ? (
             <img
                src={currentMedia.url}
                alt="Media Preview"
                className="max-w-full max-h-[85vh] object-contain rounded-md shadow-2xl animate-in zoom-in-95 duration-200"
                draggable={false}
             />
         ) : (
             <video
                src={currentMedia.url}
                controls
                autoPlay
                className="max-w-full max-h-[85vh] rounded-md shadow-2xl animate-in zoom-in-95 duration-200 outline-none ring-0"
             />
         )}
      </div>

      {}
      {items.length > 1 && (
         <Button
            variant="ghost"
            size="icon"
            className="absolute right-4 z-[60] text-white hover:bg-white/20 w-12 h-12 rounded-full hidden md:flex"
            onClick={handleNext}
         >
            <ChevronRight className="w-8 h-8" />
         </Button>
      )}

      {}
      <div className="absolute inset-0 z-40" onClick={onClose} />
    </div>
  );
}
