import { useState, useEffect } from "react";
import { supabase } from "../config/supabase";
import { useSupabase } from "../contexts/SupabaseContext";
import { useToast } from "./useToast";
import { treatmentRemindersService } from "../services/treatmentRemindersService";

export interface Treatment {
  id: string;
  client_id: string;
  disease_id: string | null;
  remedy_id: string | null;
  start_date: string;
  end_date: string;
  duration_days: number;
  dosage_times: string[];
  status: "active" | "completed" | "cancelled";
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface TreatmentWithClient extends Treatment {
  client: {
    id: string;
    first_name: string;
    last_name: string;
    phone: string | null;
  };
}

export const useTreatments = () => {
  const { user } = useSupabase();
  const { showSuccess, showError } = useToast();
  const [treatments, setTreatments] = useState<TreatmentWithClient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadTreatments();
    }
  }, [user]);

  const loadTreatments = async () => {
    if (!user) return;

    setLoading(true);
    const { data, error } = await supabase
      .from("treatments")
      .select(
        `
        *,
        client:clients (
          id,
          first_name,
          last_name,
          phone
        )
      `
      )
      .order("created_at", { ascending: false });

    if (!error && data) {
      setTreatments(data as any);
    }

    setLoading(false);
  };

  const createTreatment = async (
    treatmentData: Omit<Treatment, "id" | "created_at" | "updated_at">
  ) => {
    const { data, error } = await supabase
      .from("treatments")
      .insert([treatmentData])
      .select(
        `
        *,
        client:clients (
          id,
          first_name,
          last_name,
          phone
        )
      `
      )
      .single();

    if (error) {
      showError("Impossible de créer le traitement", "Erreur");
      return { data: null, error };
    }

    if (
      data &&
      treatmentData.dosage_times &&
      treatmentData.dosage_times.length > 0
    ) {
      const treatmentWithClient = data as any;
      const clientName = `${treatmentWithClient.client.first_name} ${treatmentWithClient.client.last_name}`;

      try {
        await treatmentRemindersService.scheduleTreatmentReminders(
          treatmentWithClient.id,
          clientName,
          treatmentData.dosage_times,
          treatmentData.start_date,
          treatmentData.end_date,
          treatmentData.notes
        );
      } catch (notifError) {
      }
    }

    showSuccess("Traitement créé avec succès !");
    await loadTreatments();
    return { data, error: null };
  };

  const updateTreatment = async (id: string, updates: Partial<Treatment>) => {
    try {
      const treatmentToUpdate = treatments.find((t) => t.id === id);
      if (!treatmentToUpdate) {
        showError("Traitement non trouvé");
        return { error: "Treatment not found" };
      }

      await treatmentRemindersService.cancelTreatmentReminders(id);

      const { data, error } = await supabase
        .from("treatments")
        .update(updates)
        .eq("id", id)
        .select(`*, client:clients(*)`)
        .single();

      if (error) {
        showError("Erreur lors de la modification");
        return { error };
      }

      if (
        data &&
        data.status === "active" &&
        data.dosage_times &&
        data.dosage_times.length > 0
      ) {
        try {
          await treatmentRemindersService.scheduleTreatmentReminders(
            data.id,
            `${data.client.first_name} ${data.client.last_name}`,
            data.dosage_times,
            data.start_date,
            data.end_date,
            data.notes
          );
        } catch (notifError) {
        }
      }

      await loadTreatments();
      showSuccess("Traitement modifié avec succès");
      return { data, error: null };
    } catch (err) {
      showError("Erreur lors de la modification");
      return { error: err };
    }
  };

  const deleteTreatment = async (id: string) => {
    try {
      await treatmentRemindersService.cancelTreatmentReminders(id);
    } catch (notifError) {
    }

    const { error } = await supabase.from("treatments").delete().eq("id", id);

    if (error) {
      showError("Impossible de supprimer le traitement", "Erreur");
      return { error };
    }

    showSuccess("Traitement supprimé !");
    await loadTreatments();
    return { error: null };
  };

  const completeTreatment = async (id: string) => {
    try {
      await treatmentRemindersService.cancelTreatmentReminders(id);
    } catch (notifError) {
    }

    return updateTreatment(id, { status: "completed" });
  };

  const cancelTreatment = async (id: string) => {
    try {
      await treatmentRemindersService.cancelTreatmentReminders(id);
    } catch (notifError) {
    }

    return updateTreatment(id, { status: "cancelled" });
  };

  const getActiveTreatments = () => {
    return treatments.filter((t) => t.status === "active");
  };

  const getCompletedTreatments = () => {
    return treatments.filter((t) => t.status === "completed");
  };

  const getTreatmentsByClient = (clientId: string) => {
    return treatments.filter((t) => t.client_id === clientId);
  };

  const getActiveTreatmentsCount = () => {
    return getActiveTreatments().length;
  };

  return {
    treatments,
    loading,
    createTreatment,
    updateTreatment,
    deleteTreatment,
    completeTreatment,
    cancelTreatment,
    getActiveTreatments,
    getCompletedTreatments,
    getTreatmentsByClient,
    getActiveTreatmentsCount,
    refreshTreatments: loadTreatments,
  };
};
