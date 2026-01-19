import { Navbar } from "@/components/Navbar";
import { SearchHero } from "@/components/SearchHero";
import { useMedications } from "@/hooks/use-medications";
import { Pill, ArrowRight, ShieldCheck, Clock, Map } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { data: medications, isLoading } = useMedications();

  const features = [
    {
      icon: <Clock className="w-6 h-6 text-primary" />,
      title: "Real-time Availability",
      desc: "Live inventory updates directly from pharmacy management systems."
    },
    {
      icon: <Map className="w-6 h-6 text-primary" />,
      title: "Smart Location",
      desc: "Find the closest pharmacy that actually has your prescription in stock."
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-primary" />,
      title: "Verified Sources",
      desc: "We only partner with licensed, verified pharmacies and distributors."
    }
  ];

  return (
    <div className="min-h-screen bg-background font-sans">
      <Navbar />
      
      <main>
        <SearchHero />

        {/* Features Grid */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
            {features.map((feature, idx) => (
              <div key={idx} className="p-6 rounded-2xl bg-slate-50 border border-slate-100 hover:shadow-lg transition-all duration-300">
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Common Medications */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50 border-t border-slate-200">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-end mb-10">
              <div>
                <h2 className="text-3xl font-display font-bold text-slate-900">Common Medications</h2>
                <p className="text-slate-600 mt-2">Frequently searched prescriptions in your area</p>
              </div>
              <Link href="/search?q=" className="hidden sm:flex items-center text-primary font-medium hover:text-primary/80 transition-colors">
                View all <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="h-40 bg-white rounded-2xl animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {medications?.slice(0, 8).map((med) => (
                  <Link key={med.id} href={`/search?q=${encodeURIComponent(med.name)}`}>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md hover:border-primary/20 hover:-translate-y-1 transition-all duration-300 cursor-pointer h-full group">
                      <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary/10 transition-colors">
                        <Pill className="w-5 h-5 text-blue-500 group-hover:text-primary" />
                      </div>
                      <h3 className="font-bold text-slate-900 mb-1 group-hover:text-primary transition-colors">{med.name}</h3>
                      <p className="text-xs text-slate-500 uppercase tracking-wider font-medium">{med.category}</p>
                      <p className="text-sm text-slate-600 mt-2 line-clamp-2">{med.description}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
            
            <div className="mt-8 text-center sm:hidden">
              <Link href="/search?q=" className="inline-flex items-center text-primary font-medium">
                View all medications <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-slate-200 py-12 px-4">
        <div className="max-w-7xl mx-auto text-center text-slate-500 text-sm">
          <p>&copy; {new Date().getFullYear()} MediFind. Making medication access simple.</p>
        </div>
      </footer>
    </div>
  );
}
