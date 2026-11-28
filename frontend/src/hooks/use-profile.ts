import { useQuery } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

export function profileQuery(userId: string) {
  return {
    queryKey: ["profile", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, display_name, is_guest, created_at")
        .eq("id", userId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  };
}

export function useProfile(userId: string | undefined) {
  return useQuery({ ...profileQuery(userId ?? ""), enabled: !!userId });
}
