import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export const useFavorites = () => {
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchFavorites();
    } else {
      setFavorites(new Set());
      setLoading(false);
    }
  }, [user]);

  const fetchFavorites = async () => {
    try {
      const { data, error } = await supabase
        .from("user_favorite_services")
        .select("service_code");

      if (error) throw error;

      const favSet = new Set(data.map((f) => f.service_code));
      setFavorites(favSet);
    } catch (error) {
      console.error("Error fetching favorites:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async (serviceCode: string) => {
    if (!user) {
      toast({
        title: "Login necessário",
        description: "Faça login para adicionar favoritos",
        variant: "destructive",
      });
      return;
    }

    const isFavorite = favorites.has(serviceCode);

    try {
      if (isFavorite) {
        // Remove favorite
        const { error } = await supabase
          .from("user_favorite_services")
          .delete()
          .eq("service_code", serviceCode)
          .eq("user_id", user.id);

        if (error) throw error;

        const newFavorites = new Set(favorites);
        newFavorites.delete(serviceCode);
        setFavorites(newFavorites);
      } else {
        // Add favorite - first update local state optimistically
        const newFavorites = new Set(favorites);
        newFavorites.add(serviceCode);
        setFavorites(newFavorites);

        const { error } = await supabase
          .from("user_favorite_services")
          .insert({
            service_code: serviceCode,
            user_id: user.id,
          });

        // If error and it's not a duplicate, revert and show error
        if (error) {
          if (error.code === '23505') {
            // Duplicate key error - already exists, just keep it in state
            return;
          }
          // Other error - revert state
          const revertedFavorites = new Set(favorites);
          revertedFavorites.delete(serviceCode);
          setFavorites(revertedFavorites);
          throw error;
        }
      }
    } catch (error: any) {
      toast({
        title: "Erro ao atualizar favorito",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const isFavorite = (serviceCode: string) => favorites.has(serviceCode);

  return {
    favorites,
    loading,
    toggleFavorite,
    isFavorite,
  };
};
