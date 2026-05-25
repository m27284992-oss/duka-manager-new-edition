import React, { useState, useRef, useEffect } from 'react';
import { Camera as CameraIcon, Image as ImageIcon, ZoomIn, RotateCw, Check, X, Crop } from 'lucide-react';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';
import { motion, AnimatePresence } from 'motion/react';

interface ImageCaptureAndCropProps {
  value?: string;
  onChange: (base64: string) => void;
  label?: string;
}

export const ImageCaptureAndCrop: React.FC<ImageCaptureAndCropProps> = ({ 
  value = '', 
  onChange, 
  label = "Product Image" 
}) => {
  const [showCropModal, setShowCropModal] = useState(false);
  const [imgSrc, setImgSrc] = useState<string>('');
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [rotation, setRotation] = useState<0 | 90 | 180 | 270>(0);
  const [isDragging, setIsDragging] = useState(false);
  
  const imgRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dragStart = useRef({ x: 0, y: 0 });
  const startOffset = useRef({ x: 0, y: 0 });

  // Reset offset and zoom when modal opens with new image
  useEffect(() => {
    if (showCropModal) {
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setRotation(0);
    }
  }, [showCropModal]);

  const handleImageSelected = (dataUrl: string) => {
    setImgSrc(dataUrl);
    setShowCropModal(true);
  };

  const selectFromGallery = async () => {
    try {
      if (Capacitor.isNativePlatform()) {
        const photo = await Camera.getPhoto({
          quality: 90,
          allowEditing: false,
          resultType: CameraResultType.DataUrl,
          source: CameraSource.Photos
        });
        if (photo.dataUrl) {
          handleImageSelected(photo.dataUrl);
        }
      } else {
        // Fallback to standard web file input
        fileInputRef.current?.click();
      }
    } catch (err) {
      console.warn("Capacitor camera photo select failed, falling back to web file chooser", err);
      fileInputRef.current?.click();
    }
  };

  const takePhoto = async () => {
    try {
      if (Capacitor.isNativePlatform()) {
        const photo = await Camera.getPhoto({
          quality: 90,
          allowEditing: false,
          resultType: CameraResultType.DataUrl,
          source: CameraSource.Camera
        });
        if (photo.dataUrl) {
          handleImageSelected(photo.dataUrl);
        }
      } else {
        // Fallback standard HTML5 capture on web (usually prompts camera on mobile devices)
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.setAttribute('capture', 'environment');
        input.onchange = (e: any) => {
          const file = e.target.files?.[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
              if (event.target?.result) {
                handleImageSelected(event.target.result as string);
              }
            };
            reader.readAsDataURL(file);
          }
        };
        input.click();
      }
    } catch (err) {
      console.warn("Capacitor camera photo shoot failed, falling back to html capture", err);
      // Fallback web input selector
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = (e: any) => {
        const file = e.target.files?.[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (event) => {
            if (event.target?.result) {
              handleImageSelected(event.target.result as string);
            }
          };
          reader.readAsDataURL(file);
        }
      };
      input.click();
    }
  };

  const handleWebFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          handleImageSelected(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
    // reset input value
    e.target.value = '';
  };

  // Drag pan handlers
  const handleDragStart = (clientX: number, clientY: number) => {
    setIsDragging(true);
    dragStart.current = { x: clientX, y: clientY };
    startOffset.current = { ...offset };
  };

  const handleDragMove = (clientX: number, clientY: number) => {
    if (!isDragging) return;
    const dx = clientX - dragStart.current.x;
    const dy = clientY - dragStart.current.y;
    setOffset({
      x: startOffset.current.x + dx,
      y: startOffset.current.y + dy
    });
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  // Rotate image clock-wise
  const rotateImage = () => {
    setRotation(prev => {
      if (prev === 0) return 90;
      if (prev === 90) return 180;
      if (prev === 180) return 270;
      return 0;
    });
  };

  // Execute Canvas Cropping to output base64 JPG
  const handleCropSave = () => {
    const canvas = document.createElement('canvas');
    const size = 400; // Output dimension (400x400)
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    if (ctx && imgRef.current) {
      const img = imgRef.current;
      ctx.clearRect(0, 0, size, size);
      
      const containerSize = 280; // Size of UI container
      const cropSize = 200; // Size of dashed box in UI
      const R = size / cropSize; // Scale ratio from UI crop box to final canvas

      ctx.save();
      // Center origin in final canvas
      ctx.translate(size / 2, size / 2);
      
      // Apply scale multiplier to match canvas resolution
      ctx.scale(R, R);

      // Rotate canvas center
      ctx.rotate((rotation * Math.PI) / 180);

      // Apply drag panning offsets from UI
      ctx.translate(offset.x, offset.y);
      
      // Apply zoom state
      ctx.scale(zoom, zoom);

      // Determine rendered image dims inside contain
      const naturalWidth = img.naturalWidth;
      const naturalHeight = img.naturalHeight;
      let renderWidth = containerSize;
      let renderHeight = containerSize;

      const imgRatio = naturalWidth / naturalHeight;
      if (imgRatio > 1) {
        renderHeight = containerSize / imgRatio;
      } else {
        renderWidth = containerSize * imgRatio;
      }

      // Draw original image centered
      ctx.drawImage(
        img,
        -renderWidth / 2,
        -renderHeight / 2,
        renderWidth,
        renderHeight
      );

      ctx.restore();

      const croppedBase64 = canvas.toDataURL('image/jpeg', 0.85);
      onChange(croppedBase64);
      setShowCropModal(false);
    }
  };

  return (
    <div className="space-y-3.5">
      <input 
        ref={fileInputRef}
        type="file" 
        accept="image/*" 
        onChange={handleWebFileSelected} 
        className="hidden" 
      />

      <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1.5 p-1 bg-slate-50 dark:bg-slate-800/50 rounded">
        🖼️ {label}
      </label>

      <div className="flex flex-col sm:flex-row gap-4 items-center">
        {/* Preview image */}
        <div className="relative w-24 h-24 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden shrink-0 group">
          {value ? (
            <>
              <img 
                src={value} 
                alt="Product preview" 
                className="w-full h-full object-cover" 
                referrerPolicy="no-referrer"
              />
              <button
                type="button"
                onClick={() => onChange('')}
                className="absolute top-1 right-1 p-1 bg-rose-600 hover:bg-rose-700 text-white rounded-full transition-all scale-100 opacity-90 sm:scale-0 sm:opacity-0 sm:group-hover:scale-100 sm:group-hover:opacity-100"
                title="Remove image"
              >
                <X className="w-3 h-3" />
              </button>
            </>
          ) : (
            <ImageIcon className="w-8 h-8 text-slate-300 dark:text-slate-500" />
          )}
        </div>

        {/* Dynamic Controls Buttons Row */}
        <div className="flex flex-row flex-wrap gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={takePhoto}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 dark:bg-slate-850 text-white border-none rounded-xl text-xs font-black uppercase tracking-wider hover:bg-slate-800 dark:hover:bg-slate-700 active:scale-95 transition-all shadow-sm"
          >
            <CameraIcon className="w-3.5 h-3.5" />
            Camera
          </button>
          
          <button
            type="button"
            onClick={selectFromGallery}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-750 rounded-xl text-xs font-black uppercase tracking-wider hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 transition-all shadow-sm"
          >
            <ImageIcon className="w-3.5 h-3.5 text-teal-600 dark:text-emerald-500" />
            Pick image
          </button>
        </div>
      </div>

      {/* Image Cropping Interactive Overlay Modal */}
      <AnimatePresence>
        {showCropModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[160] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md select-none"
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Crop className="w-4 h-4 text-teal-600 dark:text-emerald-400" />
                  <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">Crop & Center Image</h4>
                </div>
                <button 
                  type="button"
                  onClick={() => setShowCropModal(false)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Crop Stage Area */}
              <div className="p-6 flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950/80">
                <div 
                  className="relative w-[280px] h-[280px] overflow-hidden bg-slate-900 rounded-2xl select-none touch-none cursor-move flex items-center justify-center border border-slate-200 dark:border-slate-800"
                  onMouseDown={(e) => handleDragStart(e.clientX, e.clientY)}
                  onMouseMove={(e) => handleDragMove(e.clientX, e.clientY)}
                  onMouseUp={handleDragEnd}
                  onMouseLeave={handleDragEnd}
                  onTouchStart={(e) => {
                    const touch = e.touches[0];
                    handleDragStart(touch.clientX, touch.clientY);
                  }}
                  onTouchMove={(e) => {
                    const touch = e.touches[0];
                    handleDragMove(touch.clientX, touch.clientY);
                  }}
                  onTouchEnd={handleDragEnd}
                >
                  <img
                    ref={imgRef}
                    src={imgSrc}
                    alt="Source to crop"
                    style={{
                      transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${zoom}) rotate(${rotation}deg)`,
                      transition: isDragging ? 'none' : 'transform 0.15s ease-out'
                    }}
                    className="w-full h-full object-contain pointer-events-none"
                    referrerPolicy="no-referrer"
                  />
                  
                  {/* Square crop selector overlay mask with semi-transparent shadow */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-[200px] h-[200px] border border-white/90 border-dashed rounded-lg shadow-[0_0_0_9999px_rgba(15,23,42,0.7)]" />
                  </div>
                </div>

                <p className="text-[10px] text-slate-400 mt-3 font-semibold uppercase tracking-wider">
                  Drag to pan • Pinch / use slider to zoom
                </p>
              </div>

              {/* Cropping Control Deck */}
              <div className="px-5 py-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800/80 space-y-4">
                {/* Zoom control */}
                <div className="flex items-center gap-3">
                  <ZoomIn className="w-4 h-4 text-slate-400" />
                  <input
                    type="range"
                    min="1"
                    max="3.5"
                    step="0.05"
                    value={zoom}
                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                    className="flex-1 accent-teal-600 dark:accent-emerald-500 bg-slate-200 dark:bg-slate-800 h-1.5 rounded-lg outline-none cursor-pointer"
                  />
                  <span className="text-[10px] font-black text-slate-400 w-8">{zoom.toFixed(1)}x</span>
                </div>

                {/* Rotate button and Actions */}
                <div className="flex items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={rotateImage}
                    className="p-2.5 bg-white dark:bg-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl border border-slate-200 dark:border-slate-750 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider active:scale-95 transition-all shadow-sm"
                    title="Rotate 90 degrees"
                  >
                    <RotateCw className="w-3.5 h-3.5 text-teal-600 dark:text-emerald-500" />
                    Rotate
                  </button>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowCropModal(false)}
                      className="px-4 py-2.5 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 transition-colors uppercase tracking-widest"
                    >
                      Cancel
                    </button>
                    
                    <button
                      type="button"
                      onClick={handleCropSave}
                      className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1 active:scale-95 transition-all shadow-lg shadow-teal-500/15"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Apply
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
