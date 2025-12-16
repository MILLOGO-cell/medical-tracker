import { useState, useEffect } from 'react';
import { supabase } from '../config/supabase';
import { useSupabase } from '../contexts/SupabaseContext';
import { useToast } from './useToast';

export interface Client {
  id: string;
  practitioner_id: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  email: string | null;
  date_of_birth: string | null;
  gender: string | null;
  address: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export const useClients = () => {
  const { user } = useSupabase();
  const { showSuccess, showError } = useToast();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadClients();
    }
  }, [user]);

  const loadClients = async () => {
    if (!user) return;

    setLoading(true);
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('practitioner_id', user.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setClients(data);
    }

    setLoading(false);
  };

  const createClient = async (
    clientData: Omit<Client, 'id' | 'practitioner_id' | 'created_at' | 'updated_at'>
  ) => {
    if (!user) return { data: null, error: 'No user' };

    const { data, error } = await supabase
      .from('clients')
      .insert([
        {
          ...clientData,
          practitioner_id: user.id
        }
      ])
      .select()
      .single();

    if (error) {
      showError('Impossible de créer le client', 'Erreur');
      return { data: null, error };
    }

    showSuccess('Client créé avec succès !');
    await loadClients();
    return { data, error: null };
  };

  const updateClient = async (id: string, updates: Partial<Client>) => {
    const { error } = await supabase
      .from('clients')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (error) {
      showError('Impossible de mettre à jour le client', 'Erreur');
      return { error };
    }

    showSuccess('Client mis à jour !');
    await loadClients();
    return { error: null };
  };

  const deleteClient = async (id: string) => {
    const { error } = await supabase.from('clients').delete().eq('id', id);

    if (error) {
      showError('Impossible de supprimer le client', 'Erreur');
      return { error };
    }

    showSuccess('Client supprimé !');
    await loadClients();
    return { error: null };
  };

  const getClientById = async (id: string) => {
    const { data, error } = await supabase.from('clients').select('*').eq('id', id).single();

    if (error) {
      return null;
    }

    return data;
  };

  const searchClients = async (query: string) => {
    if (!user) return [];

    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('practitioner_id', user.id)
      .or(`first_name.ilike.%${query}%,last_name.ilike.%${query}%,phone.ilike.%${query}%`)
      .order('created_at', { ascending: false });

    if (error) {
      return [];
    }

    return data || [];
  };

  const getActiveClientsCount = () => {
    return clients.length;
  };

  return {
    clients,
    loading,
    createClient,
    updateClient,
    deleteClient,
    getClientById,
    searchClients,
    getActiveClientsCount,
    refreshClients: loadClients
  };
};
