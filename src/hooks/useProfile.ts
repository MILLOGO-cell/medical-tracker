import { useEffect, useState } from 'react';
import { supabase } from '../config/supabase';
import { useSupabase } from '../contexts/SupabaseContext';

interface UserProfile {
  id: string;
  full_name: string | null;
  specialization: string | null;
  license_number: string | null;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
}

export const useProfile = () => {
  const { user } = useSupabase();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadProfile();
    } else {
      setProfile(null);
      setLoading(false);
    }
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;

    setLoading(true);
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (!error && data) {
      setProfile(data);
    }
    setLoading(false);
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return { error: 'No user' };

    const { error } = await supabase
      .from('user_profiles')
      .update(updates)
      .eq('id', user.id);

    if (!error) {
      await loadProfile();
    }

    return { error };
  };

  return {
    profile,
    loading,
    updateProfile,
    refreshProfile: loadProfile
  };
};
