"use client";

import { motion } from "framer-motion";
import { Sparkles, LayoutDashboard, User, History, Settings, LogOut, Brush } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Virtual Try-On", href: "/dashboard/virtual-try-on", icon: Brush },
    { name: "History", href: "/dashboard/history", icon: History },
    { name: "Profile", href: "/dashboard/profile", icon: User },
    { name: "Settings", href: "/dashboard/settings", icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-beauty-light dark:bg-beauty-darker">
      {/* Sidebar */}
      <aside className="w-64 glass-card border-l-0 border-y-0 border-r rounded-r-none fixed h-full z-20">
        <div className="p-8">
          <Link href="/" className="inline-flex items-center gap-2 text-2xl font-serif text-beauty-primary mb-12">
            <Sparkles size={24} />
            Aura
          </Link>
          
          <nav className="space-y-2">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link key={item.name} href={item.href}>
                  <motion.div
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-colors ${
                      isActive 
                        ? "bg-beauty-primary/10 text-beauty-primary font-medium" 
                        : "text-gray-600 dark:text-gray-400 hover:bg-white/5 hover:text-gray-900 dark:hover:text-white"
                    }`}
                  >
                    <item.icon size={20} />
                    {item.name}
                  </motion.div>
                </Link>
              );
            })}
          </nav>
        </div>
        
        <div className="absolute bottom-8 left-8 right-8">
          <motion.button 
            whileHover={{ x: 4 }}
            className="flex items-center gap-4 px-4 py-3 text-red-500 hover:bg-red-500/10 rounded-xl transition-colors w-full"
          >
            <LogOut size={20} />
            Logout
          </motion.button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8">
        <header className="flex justify-between items-center mb-8 glass-card py-4 px-8">
          <h2 className="text-2xl font-serif">Welcome back, Sarah</h2>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-beauty-primary/20 flex items-center justify-center text-beauty-primary font-serif font-bold">
              S
            </div>
          </div>
        </header>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
