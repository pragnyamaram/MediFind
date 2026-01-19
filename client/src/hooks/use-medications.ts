import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

export function useMedications() {
  return useQuery({
    queryKey: [api.medications.list.path],
    queryFn: async () => {
      const res = await fetch(api.medications.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch medications");
      return api.medications.list.responses[200].parse(await res.json());
    },
  });
}

export function useMedication(id: number) {
  return useQuery({
    queryKey: [api.medications.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.medications.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch medication");
      return api.medications.get.responses[200].parse(await res.json());
    },
  });
}

export function useSearchMedications(query: string, lat?: number, lng?: number) {
  return useQuery({
    queryKey: [api.medications.search.path, query, lat, lng],
    enabled: !!query && query.length > 0,
    queryFn: async () => {
      const params = new URLSearchParams({ query });
      if (lat) params.append("lat", lat.toString());
      if (lng) params.append("lng", lng.toString());

      const res = await fetch(`${api.medications.search.path}?${params.toString()}`, {
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Search failed");
      
      // Manually parsing because the response type is complex
      // In a strict setup we would use the zod schema from routes
      const data = await res.json();
      return api.medications.search.responses[200].parse(data);
    },
  });
}
