import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { usePharmacy } from "@/hooks/use-pharmacies";
import { useUpdateInventory } from "@/hooks/use-inventory";
import { Loader2, Save, Package, DollarSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Mock pharmacist logged in as Pharmacy ID 1 for demo
const PHARMACY_ID = 1;

export default function Dashboard() {
  const { data: pharmacy, isLoading } = usePharmacy(PHARMACY_ID);
  const updateInventory = useUpdateInventory();
  const { toast } = useToast();
  
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValues, setEditValues] = useState({ quantity: 0, price: "0" });

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    setEditValues({ quantity: item.quantity, price: item.price });
  };

  const handleSave = async (id: number) => {
    try {
      await updateInventory.mutateAsync({
        id,
        updates: {
          quantity: Number(editValues.quantity),
          price: editValues.price,
          inStock: Number(editValues.quantity) > 0
        }
      });
      setEditingId(null);
      toast({
        title: "Inventory Updated",
        description: "Stock levels and pricing have been updated successfully.",
      });
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: "Could not update inventory. Please try again.",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-slate-900">Pharmacist Dashboard</h1>
            <p className="text-slate-500 mt-1">Manage inventory for <span className="font-semibold text-slate-700">{pharmacy?.name}</span></p>
          </div>
          <div className="bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm text-sm">
            <span className="text-slate-500">System Status:</span> <span className="text-green-600 font-medium">● Online</span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Medication ID</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Current Stock</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Unit Price</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(pharmacy as any)?.inventory?.map((item: any) => (
                  <tr key={item.id} className="group hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-slate-900">
                      #{item.medicationId}
                    </td>
                    <td className="px-6 py-4">
                      {editingId === item.id ? (
                        <div className="flex items-center gap-2">
                          <Package className="w-4 h-4 text-slate-400" />
                          <input
                            type="number"
                            value={editValues.quantity}
                            onChange={(e) => setEditValues({ ...editValues, quantity: parseInt(e.target.value) || 0 })}
                            className="w-20 px-2 py-1 rounded border border-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                          />
                        </div>
                      ) : (
                        <span className="text-slate-600">{item.quantity} units</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {editingId === item.id ? (
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-slate-400" />
                          <input
                            type="text"
                            value={editValues.price}
                            onChange={(e) => setEditValues({ ...editValues, price: e.target.value })}
                            className="w-20 px-2 py-1 rounded border border-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                          />
                        </div>
                      ) : (
                        <span className="text-slate-600">${item.price}</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        item.inStock ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {item.inStock ? 'In Stock' : 'Out of Stock'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {editingId === item.id ? (
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleSave(item.id)}
                            disabled={updateInventory.isPending}
                            className="text-white bg-primary hover:bg-primary/90 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1"
                          >
                            {updateInventory.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                            Save
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="text-slate-600 hover:bg-slate-100 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleEdit(item)}
                          className="text-primary hover:bg-primary/10 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                        >
                          Edit Stock
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
