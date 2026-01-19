import { useState } from "react";
import { useLocation } from "wouter";
import { Search, MapPin, Loader2 } from "lucide-react";

export function SearchHero() {
  const [, setLocation] = useLocation();
  const [query, setQuery] = useState("");
  const [isLocating, setIsLocating] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    
    // Default to SF coords if we don't have location yet, 
    // real app would prompt first or persist location state
    setLocation(`/search?q=${encodeURIComponent(query)}`);
  };

  const handleLocateMe = () => {
    setIsLocating(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setIsLocating(false);
          // In a real app we'd save this to context/store
          // For now we'll just focus the search bar to prompt query
          const searchInput = document.getElementById("hero-search");
          searchInput?.focus();
        },
        () => {
          setIsLocating(false);
          // Default fallback (silently fail or show toast)
        }
      );
    } else {
      setIsLocating(false);
    }
  };

  return (
    <div className="relative py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-primary/5 to-transparent">
      <div className="max-w-4xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-primary/20 shadow-sm text-primary text-sm font-medium mb-8 animate-fade-in">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
          </span>
          Live inventory tracking across 500+ pharmacies
        </div>

        <h1 className="text-4xl md:text-6xl font-display font-bold text-slate-900 tracking-tight mb-6 animate-fade-in" style={{ animationDelay: "100ms" }}>
          Find your medication <br className="hidden md:block" />
          <span className="text-primary bg-clip-text text-transparent bg-gradient-to-r from-primary to-teal-500">
            instantly & nearby
          </span>
        </h1>

        <p className="text-lg text-slate-600 mb-10 max-w-2xl mx-auto animate-fade-in" style={{ animationDelay: "200ms" }}>
          Don't call around. Check real-time stock availability, compare prices, 
          and find the nearest pharmacy with the medication you need.
        </p>

        <form onSubmit={handleSearch} className="max-w-2xl mx-auto relative animate-fade-in z-10" style={{ animationDelay: "300ms" }}>
          <div className="relative group">
            <div className="absolute inset-0 bg-primary/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative flex items-center bg-white rounded-2xl shadow-xl shadow-primary/5 border border-border p-2 focus-within:ring-4 focus-within:ring-primary/10 focus-within:border-primary transition-all">
              <Search className="w-6 h-6 text-slate-400 ml-4" />
              <input
                id="hero-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for Amoxicillin, Lisinopril..."
                className="w-full px-4 py-4 text-lg bg-transparent border-none focus:outline-none placeholder:text-slate-400 text-slate-900"
              />
              <div className="flex items-center gap-2 pr-2">
                <button
                  type="button"
                  onClick={handleLocateMe}
                  className="p-3 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-xl transition-colors"
                  title="Use my location"
                >
                  {isLocating ? <Loader2 className="w-5 h-5 animate-spin" /> : <MapPin className="w-5 h-5" />}
                </button>
                <button
                  type="submit"
                  className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-xl font-semibold shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
                >
                  Search
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
