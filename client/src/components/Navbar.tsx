import { Link, useLocation } from "wouter";
import { Pill, LayoutDashboard, Search, MapPin } from "lucide-react";

export function Navbar() {
  const [location] = useLocation();

  const isActive = (path: string) => location === path;

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-border/50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center space-x-2 group">
            <div className="bg-primary/10 p-2 rounded-xl group-hover:bg-primary/20 transition-colors">
              <Pill className="w-6 h-6 text-primary" />
            </div>
            <span className="font-display font-bold text-xl text-slate-900 tracking-tight">
              Medi<span className="text-primary">Find</span>
            </span>
          </Link>

          <div className="flex items-center space-x-1 sm:space-x-4">
            <Link href="/" className={`
              px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200
              ${isActive('/') 
                ? 'bg-primary/10 text-primary' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}
            `}>
              <span className="flex items-center gap-2">
                <Search className="w-4 h-4" />
                <span className="hidden sm:inline">Search</span>
              </span>
            </Link>

            <Link href="/dashboard" className={`
              px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200
              ${isActive('/dashboard') 
                ? 'bg-primary/10 text-primary' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}
            `}>
              <span className="flex items-center gap-2">
                <LayoutDashboard className="w-4 h-4" />
                <span className="hidden sm:inline">Pharmacist</span>
              </span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
