import { useEffect, useState } from "react";
import { useLocation, useSearch } from "wouter";
import { Navbar } from "@/components/Navbar";
import { useSearchMedications } from "@/hooks/use-medications";
import MapView from "@/components/MapView";
import { MapPin, AlertCircle, CheckCircle2, XCircle, ChevronRight, Filter } from "lucide-react";
import { Link } from "wouter";

export default function SearchResults() {
  const [location] = useLocation();
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const query = params.get("q") || "";
  
  // Default SF
  const defaultCenter: [number, number] = [37.7749, -122.4194];
  const [userLocation, setUserLocation] = useState<[number, number]>(defaultCenter);

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLocation([pos.coords.latitude, pos.coords.longitude]),
        () => console.log("Location access denied, using default")
      );
    }
  }, []);

  const { data: results, isLoading, error } = useSearchMedications(
    query, 
    userLocation[0], 
    userLocation[1]
  );

  const pharmacies = results?.map(r => ({
    ...r.pharmacy,
    inStock: r.inStock,
    price: r.price
  })) || [];

  return (
    <div className="h-screen flex flex-col bg-slate-50 overflow-hidden">
      <Navbar />
      
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Sidebar - List View */}
        <div className="w-full lg:w-[450px] flex flex-col border-r border-slate-200 bg-white z-10 shadow-xl lg:shadow-none">
          {/* Header */}
          <div className="p-6 border-b border-slate-100 bg-white">
            <h1 className="text-2xl font-display font-bold text-slate-900">
              Results for "{query}"
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              {results?.length || 0} pharmacies found nearby
            </p>
            
            <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
              <button className="px-3 py-1.5 rounded-full border border-slate-200 text-xs font-medium text-slate-600 hover:border-primary hover:text-primary transition-colors flex items-center gap-1">
                <Filter className="w-3 h-3" /> Filters
              </button>
              <button className="px-3 py-1.5 rounded-full border border-slate-200 text-xs font-medium text-slate-600 hover:border-primary hover:text-primary transition-colors">
                In Stock Only
              </button>
              <button className="px-3 py-1.5 rounded-full border border-slate-200 text-xs font-medium text-slate-600 hover:border-primary hover:text-primary transition-colors">
                Open Now
              </button>
            </div>
          </div>

          {/* List Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {isLoading ? (
              // Skeleton loading
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-white border border-slate-100 rounded-xl p-4 animate-pulse">
                  <div className="h-5 bg-slate-100 rounded w-2/3 mb-3"></div>
                  <div className="h-4 bg-slate-100 rounded w-1/2 mb-2"></div>
                  <div className="h-10 bg-slate-100 rounded w-full mt-4"></div>
                </div>
              ))
            ) : error ? (
              <div className="text-center py-10 text-red-500">
                <AlertCircle className="w-10 h-10 mx-auto mb-2 opacity-50" />
                <p>Failed to load results. Please try again.</p>
              </div>
            ) : results?.length === 0 ? (
              <div className="text-center py-10 text-slate-500">
                <p>No pharmacies found with this medication in stock.</p>
              </div>
            ) : (
              results?.map((item) => (
                <div 
                  key={item.pharmacy.id}
                  className="group bg-white rounded-xl border border-slate-200 p-5 hover:border-primary/50 hover:shadow-lg transition-all duration-200 relative overflow-hidden"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-bold text-slate-900">{item.pharmacy.name}</h3>
                      <div className="flex items-center text-sm text-slate-500 mt-1">
                        <MapPin className="w-3 h-3 mr-1" />
                        <span>{item.distance ? `${item.distance.toFixed(1)} miles` : item.pharmacy.address}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="block text-lg font-bold text-slate-900">${item.price}</span>
                      <span className="text-xs text-slate-400">per unit</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    <div className={`flex items-center gap-1.5 text-sm font-medium ${item.inStock ? 'text-green-600' : 'text-red-500'}`}>
                      {item.inStock ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>In Stock ({item.quantity} left)</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" />
                          <span>Out of Stock</span>
                        </>
                      )}
                    </div>

                    <Link href={`/pharmacy/${item.pharmacy.id}`}>
                      <a className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-900 text-sm font-medium rounded-lg transition-colors inline-flex items-center">
                        Details <ChevronRight className="w-4 h-4 ml-1 opacity-50" />
                      </a>
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right - Map View */}
        <div className="hidden lg:block flex-1 bg-slate-200 relative">
          <MapView 
            pharmacies={pharmacies} 
            center={userLocation}
          />
        </div>
      </div>
    </div>
  );
}
