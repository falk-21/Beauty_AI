"use client";

import { motion } from "framer-motion";
import { Sparkles, Camera, UploadCloud } from "lucide-react";
import Link from "next/link";

export default function Dashboard() {
  return (
    <div className="space-y-8">
      {/* Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div 
          whileHover={{ y: -5 }}
          className="glass-card p-8 group cursor-pointer relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
            <Camera size={120} />
          </div>
          <div className="relative z-10">
            <div className="w-14 h-14 rounded-full bg-beauty-primary/20 flex items-center justify-center text-beauty-primary mb-6">
              <Camera size={28} />
            </div>
            <h3 className="text-xl font-serif mb-2">Live AI Analysis</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-sm">
              Use your webcam to get instant facial feature extraction and personalized real-time makeup recommendations.
            </p>
            <Link href="/dashboard/live-analysis">
              <button className="px-6 py-2 bg-beauty-primary text-white rounded-full font-medium hover:bg-yellow-600 transition-colors">
                Start Camera
              </button>
            </Link>
          </div>
        </motion.div>

        <motion.div 
          whileHover={{ y: -5 }}
          className="glass-card p-8 group cursor-pointer relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
            <UploadCloud size={120} />
          </div>
          <div className="relative z-10">
            <div className="w-14 h-14 rounded-full bg-beauty-secondary/20 flex items-center justify-center text-beauty-secondary mb-6">
              <UploadCloud size={28} />
            </div>
            <h3 className="text-xl font-serif mb-2">Upload Photo</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-sm">
              Upload a clear photo of your face for deep structural analysis, skin tone matching, and custom looks.
            </p>
            <Link href="/dashboard/upload">
              <button className="px-6 py-2 bg-beauty-secondary text-white rounded-full font-medium hover:bg-pink-500 transition-colors">
                Select Image
              </button>
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Recent Recommendations & Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-8">
          <h3 className="text-xl font-serif mb-6 flex items-center gap-2">
            <Sparkles size={20} className="text-beauty-primary" />
            Your Beauty Profile
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Face Shape", value: "Oval" },
              { label: "Undertone", value: "Cool" },
              { label: "Eye Shape", value: "Almond" },
              { label: "Skin Type", value: "Combination" },
            ].map((stat, i) => (
              <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/10">
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{stat.label}</p>
                <p className="font-medium">{stat.value}</p>
              </div>
            ))}
          </div>
        </div>
        
        <div className="glass-card p-8">
          <h3 className="text-xl font-serif mb-6">Daily Tip</h3>
          <p className="text-gray-600 dark:text-gray-300 italic">
            "Based on your cool undertones, try a plum or berry lipstick today to make your complexion pop naturally."
          </p>
        </div>
      </div>
    </div>
  );
}
