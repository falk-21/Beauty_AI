"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Sparkles, Save, Undo, UploadCloud, Loader2, Palette } from "lucide-react";
import { FaceLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";
import { useDropzone } from "react-dropzone";

// Landmark Indices
const FACE_CONTOUR = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
const OUTER_LIP = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40];
const INNER_LIP = [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310, 311, 312, 13, 82, 81, 80];
const LEFT_EYEBROW = [107, 66, 105, 63, 70, 46, 53, 52, 65, 55];
const RIGHT_EYEBROW = [336, 296, 334, 293, 300, 276, 283, 282, 295, 285];
const LEFT_EYESHADOW = [130, 25, 110, 24, 23, 22, 26, 112, 243, 190, 56, 28];
const RIGHT_EYESHADOW = [359, 255, 339, 254, 253, 252, 256, 341, 463, 414, 286, 258];
const LEFT_EYE = [33, 246, 161, 160, 159, 158, 157, 173, 133, 155, 154, 153, 145, 144, 163, 7];
const RIGHT_EYE = [362, 398, 384, 385, 386, 387, 388, 466, 263, 249, 390, 373, 374, 380, 381, 382];
const LEFT_BLUSH = [116, 117, 118, 119, 100, 126, 209, 205, 207, 214, 212, 143];
const RIGHT_BLUSH = [345, 346, 347, 348, 329, 355, 429, 425, 427, 434, 432, 372];
const FOREHEAD = [103, 67, 109, 10, 338, 297, 332, 284, 251, 276, 283, 282, 295, 285, 8, 55, 65, 52, 53, 46];

type MakeupState = {
  foundation: string | null;
  forehead: string | null;
  lips: string | null;
  blush: string | null;
  eyeshadow: string | null;
  eyebrows: string | null;
};

export default function VirtualTryOnPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  
  const [activeCategory, setActiveCategory] = useState<keyof MakeupState>("foundation");
  const [makeup, setMakeup] = useState<MakeupState>({
    foundation: null,
    forehead: null,
    lips: null,
    blush: null,
    eyeshadow: null,
    eyebrows: null
  });
  
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [faceLandmarker, setFaceLandmarker] = useState<FaceLandmarker | null>(null);
  const [landmarks, setLandmarks] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [customColor, setCustomColor] = useState("#ff0000");

  useEffect(() => {
    const initLandmarker = async () => {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
      );
      const landmarker = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
          delegate: "GPU"
        },
        outputFaceBlendshapes: false,
        runningMode: "IMAGE",
        numFaces: 1
      });
      setFaceLandmarker(landmarker);
    };
    initLandmarker();
  }, []);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setImageSrc(URL.createObjectURL(file));
      setLandmarks(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    maxFiles: 1,
  });

  const analyzeImage = async () => {
    if (!imageRef.current || !faceLandmarker) return;
    setIsProcessing(true);
    try {
      const result = await faceLandmarker.detect(imageRef.current);
      if (result.faceLandmarks && result.faceLandmarks.length > 0) {
        setLandmarks(result.faceLandmarks[0]);
      } else {
        alert("No face detected! Please upload a clear photo of a face.");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const tracePath = (ctx: CanvasRenderingContext2D, points: any[], indices: number[], w: number, h: number, reverse: boolean = false) => {
    const iter = reverse ? [...indices].reverse() : indices;
    const start = points[iter[0]];
    ctx.moveTo(start.x * w, start.y * h);
    for (let i = 1; i < iter.length; i++) {
      const pt = points[iter[i]];
      ctx.lineTo(pt.x * w, pt.y * h);
    }
    ctx.lineTo(start.x * w, start.y * h); // close path
  };

  const hexToRgba = (hex: string, alpha: number) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const handleCustomColorApply = () => {
    if (landmarks) {
      let alpha = 0.5;
      if (activeCategory === "foundation") alpha = 0.3;
      if (activeCategory === "forehead") alpha = 0.4;
      if (activeCategory === "blush") alpha = 0.3;
      if (activeCategory === "eyeshadow") alpha = 0.4;
      if (activeCategory === "eyebrows") alpha = 0.6;
      setMakeup(prev => ({ ...prev, [activeCategory]: hexToRgba(customColor, alpha) }));
    }
  };

  const drawMakeup = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const img = imageRef.current;

    if (!canvas || !ctx || !img) return;

    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;
    const w = canvas.width;
    const h = canvas.height;
    
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    if (landmarks) {
      // 0. Foundation (Full Face)
      if (makeup.foundation) {
        ctx.save();
        ctx.globalCompositeOperation = "soft-light";
        ctx.fillStyle = makeup.foundation;
        
        ctx.beginPath();
        tracePath(ctx, landmarks, FACE_CONTOUR, w, h);
        tracePath(ctx, landmarks, LEFT_EYE, w, h, true);
        tracePath(ctx, landmarks, RIGHT_EYE, w, h, true);
        tracePath(ctx, landmarks, OUTER_LIP, w, h, true);
        
        ctx.filter = 'blur(10px)';
        ctx.fill();
        ctx.restore();
      }
      
      // 1. Forehead Makeup
      if (makeup.forehead) {
        ctx.save();
        ctx.globalCompositeOperation = "multiply";
        ctx.fillStyle = makeup.forehead;
        ctx.filter = 'blur(15px)';
        
        ctx.beginPath();
        tracePath(ctx, landmarks, FOREHEAD, w, h);
        ctx.fill();
        ctx.restore();
      }

      // 2. Blush
      if (makeup.blush) {
        ctx.save();
        ctx.globalCompositeOperation = "multiply";
        ctx.fillStyle = makeup.blush;
        ctx.filter = 'blur(12px)';
        
        ctx.beginPath();
        tracePath(ctx, landmarks, LEFT_BLUSH, w, h);
        ctx.fill();
        
        ctx.beginPath();
        tracePath(ctx, landmarks, RIGHT_BLUSH, w, h);
        ctx.fill();
        ctx.restore();
      }

      // 3. Eyeshadow
      if (makeup.eyeshadow) {
        ctx.save();
        ctx.globalCompositeOperation = "multiply";
        ctx.fillStyle = makeup.eyeshadow;
        ctx.filter = 'blur(8px)';
        
        ctx.beginPath();
        tracePath(ctx, landmarks, LEFT_EYESHADOW, w, h);
        ctx.fill();
        
        ctx.beginPath();
        tracePath(ctx, landmarks, RIGHT_EYESHADOW, w, h);
        ctx.fill();
        ctx.restore();
      }

      // 4. Eyebrows
      if (makeup.eyebrows) {
        ctx.save();
        ctx.globalCompositeOperation = "multiply";
        ctx.fillStyle = makeup.eyebrows;
        ctx.filter = 'blur(3px)';
        
        ctx.beginPath();
        tracePath(ctx, landmarks, LEFT_EYEBROW, w, h);
        ctx.fill();
        
        ctx.beginPath();
        tracePath(ctx, landmarks, RIGHT_EYEBROW, w, h);
        ctx.fill();
        ctx.restore();
      }

      // 5. Lips
      if (makeup.lips) {
        ctx.save();
        ctx.globalCompositeOperation = "multiply";
        ctx.fillStyle = makeup.lips;
        
        ctx.beginPath();
        tracePath(ctx, landmarks, OUTER_LIP, w, h);
        tracePath(ctx, landmarks, INNER_LIP, w, h, true);

        ctx.filter = 'blur(3px)';
        ctx.fill();
        ctx.restore();
      }
    }
  };

  useEffect(() => {
    if (imageSrc) drawMakeup();
  }, [makeup, landmarks, imageSrc]);

  // Mass generated palettes with 20+ shades each
  const generateShades = (hexColors: string[], alpha: number) => {
    return hexColors.map((hex, i) => ({
      name: `Shade ${i + 1}`,
      color: hexToRgba(hex, alpha)
    }));
  };

  const palettes: Record<keyof MakeupState, any[]> = {
    foundation: generateShades([
      "#FFF5EE", "#FFEBCD", "#FFE4C4", "#FFDEAD", "#F5DEB3", "#DEB887", "#D2B48C", "#BC8F8F",
      "#F4A460", "#DAA520", "#B8860B", "#CD853F", "#D2691E", "#8B4513", "#A0522D", "#800000",
      "#5C4033", "#4A3219", "#3E2723", "#2A1810", "#1C0F0A"
    ], 0.3),
    forehead: generateShades([
      "#E1C699", "#D2B48C", "#C19A6B", "#A87C4F", "#8B5A2B", "#654321", "#4A3018", "#F5DEB3",
      "#FFCC99", "#FFB366", "#E6994D", "#CC8033", "#B3661A", "#994C00", "#FFD700", "#DAA520",
      "#B8860B", "#8B6508", "#CD5C5C", "#A52A2A", "#800000"
    ], 0.4),
    lips: generateShades([
      "#FF0000", "#DC143C", "#B22222", "#8B0000", "#FF69B4", "#FF1493", "#C71585", "#DB7093",
      "#FFB6C1", "#FFC0CB", "#FFA07A", "#FA8072", "#E9967A", "#F08080", "#CD5C5C", "#8A2BE2",
      "#9400D3", "#9932CC", "#8B4513", "#A0522D", "#D2691E", "#000000", "#000080"
    ], 0.6),
    blush: generateShades([
      "#FFB6C1", "#FFC0CB", "#DC143C", "#FFF0F5", "#DB7093", "#FF69B4", "#FF1493", "#C71585",
      "#FFA07A", "#FA8072", "#E9967A", "#F08080", "#CD5C5C", "#FF4500", "#FF6347", "#FF7F50",
      "#DDA0DD", "#D8BFD8", "#EE82EE", "#DA70D6", "#BA55D3", "#B0C4DE"
    ], 0.3),
    eyeshadow: generateShades([
      "#FFFFFF", "#F5F5DC", "#F0E68C", "#BDB76B", "#DAA520", "#B8860B", "#D2691E", "#8B4513",
      "#A0522D", "#A52A2A", "#800000", "#000000", "#696969", "#808080", "#A9A9A9", "#C0C0C0",
      "#4682B4", "#4169E1", "#000080", "#8A2BE2", "#4B0082", "#2E8B57", "#006400"
    ], 0.5),
    eyebrows: generateShades([
      "#000000", "#1A1A1A", "#2B2B2B", "#3D3D3D", "#4F4F4F", "#3E2723", "#4E342E", "#5D4037",
      "#6D4C41", "#795548", "#8D6E63", "#A1887F", "#BF360C", "#D84315", "#E64A19", "#F4511E",
      "#FF7043", "#F5DEB3", "#DEB887", "#D2B48C", "#BC8F8F"
    ], 0.7)
  };

  const clearMakeup = () => setMakeup({ foundation: null, forehead: null, lips: null, blush: null, eyeshadow: null, eyebrows: null });

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-serif mb-2 text-beauty-primary">Virtual Try-On Studio</h2>
        <p className="text-gray-500 dark:text-gray-400">
          Build your complete custom makeup look with our full-face AI landmark rendering.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-card p-4 rounded-2xl flex flex-col items-center justify-center min-h-[500px]">
          {!imageSrc ? (
            <div 
              {...getRootProps()} 
              className={`w-full h-full border-2 border-dashed rounded-xl p-16 text-center cursor-pointer transition-colors flex flex-col items-center justify-center ${
                isDragActive ? "border-beauty-primary bg-beauty-primary/5" : "border-white/20 hover:border-beauty-primary/50"
              }`}
            >
              <input {...getInputProps()} />
              <UploadCloud size={48} className="mb-4 text-gray-400" />
              <p className="text-gray-500">Drag & Drop or click to upload your face photo</p>
            </div>
          ) : (
            <div className="relative w-full rounded-xl overflow-hidden bg-black/10 flex items-center justify-center">
              <img 
                ref={imageRef} 
                src={imageSrc} 
                alt="Model" 
                className="hidden"
                onLoad={() => { if (faceLandmarker) analyzeImage(); }}
              />
              <canvas 
                ref={canvasRef} 
                className="w-full max-h-[700px] object-contain rounded-lg shadow-2xl"
              />
              
              {isProcessing && (
                <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white backdrop-blur-sm rounded-lg">
                  <Loader2 className="animate-spin mb-4" size={48} />
                  <p className="font-medium tracking-wider uppercase text-sm">Mapping 478 Facial Landmarks...</p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="glass-card p-6 space-y-6 flex flex-col max-h-[800px]">
          <h3 className="text-xl font-serif flex items-center gap-2 shrink-0">
            <Sparkles size={20} className="text-beauty-secondary" />
            Makeup Categories
          </h3>

          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide shrink-0">
            {(Object.keys(palettes) as Array<keyof MakeupState>).map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors capitalize whitespace-nowrap ${
                  activeCategory === cat 
                    ? "bg-beauty-primary text-white" 
                    : "bg-white/10 text-gray-400 hover:bg-white/20"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="space-y-4 pt-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
            <div className="flex justify-between items-center sticky top-0 bg-beauty-darker/90 backdrop-blur pb-2 z-10">
              <label className="text-sm font-medium text-gray-400 capitalize">{activeCategory} Shades ({palettes[activeCategory].length})</label>
            </div>
            
            <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-6 lg:grid-cols-5 xl:grid-cols-6 gap-3">
              {palettes[activeCategory].map((shade, idx) => (
                <button
                  key={`${shade.name}-${idx}`}
                  onClick={() => {
                    if (landmarks) {
                      setMakeup(prev => ({ ...prev, [activeCategory]: shade.color }));
                    }
                  }}
                  className={`aspect-square rounded-full border transition-all hover:scale-125 shadow-lg flex items-center justify-center ${
                    makeup[activeCategory] === shade.color ? 'border-white scale-125 ring-2 ring-beauty-primary ring-offset-2 ring-offset-black z-10' : 'border-white/10'
                  }`}
                  style={{ backgroundColor: shade.color.replace(/[\d.]+\)$/g, '1)') }}
                  title={shade.name}
                />
              ))}
            </div>

            {/* Custom Color Picker */}
            <div className="pt-6 pb-2">
              <label className="text-sm font-medium text-gray-400 mb-2 block">Custom {activeCategory} Color</label>
              <div className="flex items-center gap-4">
                <input 
                  type="color" 
                  value={customColor}
                  onChange={(e) => setCustomColor(e.target.value)}
                  className="w-12 h-12 rounded cursor-pointer bg-transparent border-0 p-0"
                />
                <button 
                  onClick={handleCustomColorApply}
                  disabled={!landmarks}
                  className="flex-1 py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <Palette size={16} />
                  Apply Custom Color
                </button>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 flex flex-col gap-3 shrink-0">
            <div className="flex gap-3">
              <button
                onClick={() => setMakeup(prev => ({ ...prev, [activeCategory]: null }))}
                className={`flex-1 py-3 rounded-xl text-xs sm:text-sm font-medium transition-colors flex items-center justify-center gap-2 border border-white/20 hover:bg-white/10`}
              >
                <Undo size={16} />
                Clear {activeCategory}
              </button>
              <button 
                onClick={clearMakeup}
                disabled={!landmarks}
                className={`flex-1 py-3 rounded-xl text-xs sm:text-sm font-medium transition-colors flex items-center justify-center gap-2 ${!landmarks ? 'bg-gray-700/50 text-gray-500 cursor-not-allowed' : 'bg-red-500/20 text-red-500 hover:bg-red-500/30'}`}
              >
                <Undo size={16} />
                Clear All
              </button>
            </div>

            {imageSrc && (
              <button 
                onClick={() => {
                  setImageSrc(null);
                  setLandmarks(null);
                  clearMakeup();
                }}
                className="w-full py-3 glass-card hover:bg-white/10 transition-colors flex items-center justify-center gap-2 text-gray-400 text-sm"
              >
                <UploadCloud size={18} />
                Upload New Photo
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
