"use client";

import { motion } from "framer-motion";
import { Camera, Sparkles, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center">
      {/* Background gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-beauty-primary/20 blur-[120px] mix-blend-screen" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-beauty-secondary/20 blur-[120px] mix-blend-screen" />

      <div className="container mx-auto px-6 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="text-center max-w-4xl mx-auto"
        >
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-8 text-sm uppercase tracking-widest text-beauty-primary"
          >
            <Sparkles size={16} />
            <span>AI-Powered Beauty</span>
          </motion.div>

          <h1 className="text-6xl md:text-8xl font-serif mb-6 leading-tight">
            Discover Your <br />
            <span className="text-gradient-gold">Perfect Aura</span>
          </h1>

          <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 mb-12 max-w-2xl mx-auto font-light">
            Experience the future of personalized beauty. Our advanced AI analyzes your unique facial features, skin tone, and style preferences to recommend the ultimate makeup looks just for you.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link href="/dashboard" className="w-full sm:w-auto">
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-full px-8 py-4 bg-beauty-darker dark:bg-white dark:text-beauty-darker text-white rounded-full font-medium flex items-center justify-center gap-3 transition-colors hover:bg-beauty-primary dark:hover:bg-beauty-primary dark:hover:text-white group"
              >
                <Camera size={20} className="group-hover:animate-pulse" />
                Analyze My Face
                <ArrowRight size={20} />
              </motion.button>
            </Link>
            
            <Link href="/about" className="w-full sm:w-auto">
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-full px-8 py-4 glass-card font-medium flex items-center justify-center gap-3 hover:bg-white/10 transition-colors"
              >
                Learn More
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
