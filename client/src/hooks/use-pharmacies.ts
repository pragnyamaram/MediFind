import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function usePharmacies() {
  return useQuery({
    queryKey: [api.pharmacies.list.path],
    queryFn: async () => {
      const res = await fetch(api.pharmacies.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch pharmacies");
      return api.pharmacies.list.responses[200].parse(await res.json());
    },
  });
}

export function usePharmacy(id: number) {
  return useQuery({
    queryKey: [api.pharmacies.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.pharmacies.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch pharmacy");
      return api.pharmacies.get.responses[200].parse(await res.json());
    },
  });
}
