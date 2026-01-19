import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type UpdateInventoryRequest } from "@shared/routes";

export function useUpdateInventory() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: UpdateInventoryRequest }) => {
      const url = buildUrl(api.inventory.update.path, { id });
      const res = await fetch(url, {
        method: api.inventory.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 404) throw new Error("Inventory item not found");
        throw new Error("Failed to update inventory");
      }
      return api.inventory.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.pharmacies.get.path] });
      queryClient.invalidateQueries({ queryKey: [api.medications.search.path] });
    },
  });
}
