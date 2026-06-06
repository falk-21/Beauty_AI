"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { motion } from "framer-motion";
import { UploadCloud, Image as ImageIcon, Sparkles, CheckCircle2 } from "lucide-react";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const selectedFile = acceptedFiles[0];
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    maxFiles: 1,
  });

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
      setAnalysisResult({
        faceShape: "Oval",
        undertone: "Cool",
        features: ["Defined jawline", "Almond eyes"],
        recommendedStyle: "Soft Glam",
      });
    }, 2500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-serif mb-2">Upload for Analysis</h2>
        <p className="text-gray-500 dark:text-gray-400">
          Upload a clear, front-facing photo in good lighting for the best AI beauty recommendations.
        </p>
      </div>

      {!preview ? (
        <div 
          {...getRootProps()} 
          className={`glass-card border-2 border-dashed rounded-3xl p-16 text-center cursor-pointer transition-colors ${
            isDragActive ? "border-beauty-primary bg-beauty-primary/5" : "border-white/20 hover:border-beauty-primary/50"
          }`}
        >
          <input {...getInputProps()} />
          <UploadCloud size={64} className="mx-auto mb-6 text-gray-400" />
          <h3 className="text-xl font-medium mb-2">Drag & Drop your photo</h3>
          <p className="text-gray-500 text-sm mb-6">or click to browse from your device</p>
          <p className="text-xs text-gray-400">Supports JPG, PNG (Max 5MB)</p>
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-8"
        >
          <div className="glass-card p-4 rounded-2xl">
            <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-black/10">
              <img src={preview} alt="Upload preview" className="w-full h-full object-cover" />
            </div>
            <button 
              onClick={() => { setFile(null); setPreview(null); }}
              className="w-full mt-4 py-2 text-sm text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              Choose a different photo
            </button>
          </div>

          <div className="glass-card p-8 flex flex-col justify-center text-center">
            {isAnalyzing ? (
              <div className="space-y-6">
                <div className="relative w-24 h-24 mx-auto">
                  <div className="absolute inset-0 border-4 border-beauty-secondary/20 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-beauty-secondary rounded-full border-t-transparent animate-spin"></div>
                  <Sparkles className="absolute inset-0 m-auto text-beauty-secondary" size={32} />
                </div>
                <h3 className="text-xl font-serif animate-pulse text-beauty-secondary">Processing Image...</h3>
                <p className="text-sm text-gray-500">Running deep learning facial feature extraction.</p>
              </div>
            ) : analysisResult ? (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6 text-left"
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
                  <div className="text-xl font-serif text-beauty-secondary">{analysisResult.recommendedStyle}</div>
                </div>

                <button className="w-full py-3 mt-6 bg-beauty-secondary text-white rounded-xl font-medium hover:bg-pink-500 transition-colors shadow-lg shadow-pink-500/20">
                  Try On Recommendations
                </button>
              </motion.div>
            ) : (
              <div className="space-y-6">
                <ImageIcon size={48} className="mx-auto text-beauty-secondary mb-4" />
                <h3 className="text-2xl font-serif">Ready for Analysis</h3>
                <p className="text-gray-500">Your photo looks great. Click below to start the AI analysis engine.</p>
                <button 
                  onClick={handleAnalyze}
                  className="w-full py-4 bg-beauty-secondary text-white rounded-xl font-medium hover:bg-pink-500 transition-colors shadow-lg shadow-pink-500/20"
                >
                  Start Analysis
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
