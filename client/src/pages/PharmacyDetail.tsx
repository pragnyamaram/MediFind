import { useRoute, Link } from "wouter";
import { usePharmacy } from "@/hooks/use-pharmacies";
import { Navbar } from "@/components/Navbar";
import { MapPin, Phone, Clock, ArrowLeft, Pill, Search } from "lucide-react";

export default function PharmacyDetail() {
  const [, params] = useRoute("/pharmacy/:id");
  const id = Number(params?.id);
  const { data: pharmacy, isLoading } = usePharmacy(id);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!pharmacy) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold text-slate-900 mb-4">Pharmacy not found</h2>
        <Link href="/" className="text-primary hover:underline">Return Home</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/search?q=" className="inline-flex items-center text-slate-500 hover:text-slate-900 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Search
        </Link>

        {/* Header Card */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200 mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          
          <div className="relative z-10 md:flex justify-between items-start">
            <div>
              <h1 className="text-3xl md:text-4xl font-display font-bold text-slate-900 mb-4">
                {pharmacy.name}
              </h1>
              <div className="space-y-2 text-slate-600">
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary/70" />
                  <span>{pharmacy.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-5 h-5 text-primary/70" />
                  <span>{pharmacy.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary/70" />
                  <span>{pharmacy.hours}</span>
                </div>
              </div>
            </div>
            
            <div className="mt-6 md:mt-0 flex gap-3">
              <button className="bg-primary text-white px-6 py-2.5 rounded-xl font-semibold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all">
                Call Pharmacy
              </button>
              <button className="bg-white border border-slate-200 text-slate-700 px-6 py-2.5 rounded-xl font-semibold hover:bg-slate-50 transition-all">
                Get Directions
              </button>
            </div>
          </div>
        </div>

        {/* Inventory List */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
            <h2 className="text-xl font-bold text-slate-900">Current Inventory</h2>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search inventory..." 
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-semibold">
                <tr>
                  <th className="px-6 py-4">Medication</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(pharmacy as any).inventory?.map((item: any, idx: number) => (
                  <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900">Medication ID: {item.medicationId}</div>
                      <div className="text-xs text-slate-500">Generic Brand</div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                        Prescription
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-900">
                      ${item.price}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {item.inStock ? (
                        <span className="inline-flex items-center gap-1.5 text-green-600 text-sm font-medium bg-green-50 px-3 py-1 rounded-full">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-600" />
                          In Stock ({item.quantity})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-red-600 text-sm font-medium bg-red-50 px-3 py-1 rounded-full">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
                          Out of Stock
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {(!pharmacy as any).inventory?.length && (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                      No inventory data available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
