"use client";

import { motion } from "framer-motion";
import { useCallback, useRef, useState } from "react";
import Webcam from "react-webcam";
import { Camera, RefreshCw, Sparkles, CheckCircle2 } from "lucide-react";

export default function LiveAnalysisPage() {
  const webcamRef = useRef<Webcam>(null);
  const [capturedImg, setCapturedImg] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setCapturedImg(imageSrc);
      analyzeImage(imageSrc);
    }
  }, [webcamRef]);

  const analyzeImage = (imageSrc: string) => {
    setIsAnalyzing(true);
    // Simulate API call to backend for AI analysis
    setTimeout(() => {
      setIsAnalyzing(false);
      setAnalysisResult({
        faceShape: "Heart",
        undertone: "Warm",
        features: ["High cheekbones", "Almond eyes"],
        recommendedStyle: "Soft Glam",
      });
    }, 2500);
  };

  const retake = () => {
    setCapturedImg(null);
    setAnalysisResult(null);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h2 className="text-3xl font-serif mb-2">Live AI Analysis</h2>
        <p className="text-gray-500 dark:text-gray-400">
          Position your face in the center of the frame in good lighting for the most accurate results.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-card p-4 rounded-2xl overflow-hidden relative">
          {!capturedImg ? (
            <div className="relative rounded-xl overflow-hidden bg-black aspect-video flex items-center justify-center">
              <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                videoConstraints={{ facingMode: "user" }}
                className="w-full h-full object-cover"
              />
              
              {/* Overlay Face Guide */}
              <div className="absolute inset-0 border-[3px] border-dashed border-white/30 rounded-full m-8 pointer-events-none" />
              
              <button 
                onClick={capture}
                className="absolute bottom-6 left-1/2 -translate-x-1/2 w-16 h-16 bg-white/20 backdrop-blur-md border-4 border-white rounded-full flex items-center justify-center hover:bg-white/40 transition-colors"
              >
                <Camera className="text-white drop-shadow-md" />
              </button>
            </div>
          ) : (
            <div className="relative rounded-xl overflow-hidden bg-black aspect-video">
              <img src={capturedImg} alt="Captured face" className="w-full h-full object-cover" />
              <button 
                onClick={retake}
                className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-full backdrop-blur-md hover:bg-black/70 transition-colors"
              >
                <RefreshCw size={20} />
              </button>
            </div>
          )}
        </div>

        <div className="glass-card p-8 flex flex-col justify-center">
          {!capturedImg ? (
            <div className="text-center space-y-4 text-gray-500 dark:text-gray-400">
              <Camera size={48} className="mx-auto opacity-50" />
              <p>Take a photo to begin your personalized AI beauty analysis.</p>
            </div>
          ) : isAnalyzing ? (
            <div className="text-center space-y-6">
              <div className="relative w-24 h-24 mx-auto">
                <div className="absolute inset-0 border-4 border-beauty-primary/20 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-beauty-primary rounded-full border-t-transparent animate-spin"></div>
                <Sparkles className="absolute inset-0 m-auto text-beauty-primary" size={32} />
              </div>
              <h3 className="text-xl font-serif animate-pulse text-beauty-primary">Analyzing Features...</h3>
              <p className="text-sm text-gray-500">Extracting facial landmarks and estimating skin undertones.</p>
            </div>
          ) : analysisResult ? (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <h3 className="text-2xl font-serif flex items-center gap-2">
                <CheckCircle2 className="text-green-500" />
                Analysis Complete
              </h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <span className="text-gray-500">Face Shape</span>
                  <span className="font-medium">{analysisResult.faceShape}</span>
                </div>
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <span className="text-gray-500">Skin Undertone</span>
                  <span className="font-medium">{analysisResult.undertone}</span>
                </div>
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <span className="text-gray-500">Key Features</span>
                  <span className="font-medium text-right">{analysisResult.features.join(", ")}</span>
                </div>
              </div>

              <div className="pt-4">
                <p className="text-sm text-gray-500 mb-2">Recommended Daily Style:</p>
                <div className="text-xl font-serif text-beauty-primary">{analysisResult.recommendedStyle}</div>
              </div>

              <button className="w-full py-3 mt-6 bg-beauty-primary text-white rounded-xl font-medium hover:bg-yellow-600 transition-colors">
                Try On Recommendations
              </button>
            </motion.div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
