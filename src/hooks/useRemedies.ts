import { useState, useEffect } from 'react';
import { supabase } from '../config/supabase';
import { useSupabase } from '../contexts/SupabaseContext';
import { useToast } from './useToast';

export interface Remedy {
  id: string;
  name: string;
  disease_id: string | null;
  preparation: string | null;
  dosage: string | null;
  duration_days: number | null;
  precautions: string | null;
  created_by: string | null;
  created_at: string;
}

export interface RemedyIngredient {
  id: string;
  remedy_id: string;
  ingredient_id: string;
  quantity: string;
  unit: string | null;
  notes: string | null;
  ingredient?: {
    id: string;
    name: string;
    risk_level: number | null;
  };
}

export interface RemedyProduct {
  id: string;
  remedy_id: string;
  product_id: string;
  quantity: string;
  unit: string | null;
  notes: string | null;
  product?: {
    id: string;
    name: string;
    brand: string | null;
  };
}

export interface RemedyWithDetails extends Remedy {
  remedy_ingredients: RemedyIngredient[];
  remedy_products: RemedyProduct[];
}

export const useRemedies = () => {
  const { user } = useSupabase();
  const { showSuccess, showError } = useToast();
  const [remedies, setRemedies] = useState<RemedyWithDetails[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadRemedies();
    }
  }, [user]);

  const loadRemedies = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('remedies')
      .select(`
        *,
        remedy_ingredients (
          id,
          remedy_id,
          ingredient_id,
          quantity,
          unit,
          notes,
          ingredient:ingredients (
            id,
            name,
            risk_level
          )
        ),
        remedy_products (
          id,
          remedy_id,
          product_id,
          quantity,
          unit,
          notes,
          product:products (
            id,
            name,
            brand
          )
        )
      `)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setRemedies(data as any);
    }
    setLoading(false);
  };

  const createRemedy = async (
    remedyData: Omit<Remedy, 'id' | 'created_at' | 'created_by'>,
    ingredients: Array<{ ingredient_id: string; quantity: string; unit: string; notes?: string }>,
    products: Array<{ product_id: string; quantity: string; unit: string; notes?: string }>
  ) => {
    if (!user) {
      showError('Utilisateur non authentifié');
      return { data: null, error: 'No user' };
    }

    const { data: remedy, error: remedyError } = await supabase
      .from('remedies')
      .insert([{ ...remedyData, created_by: user.id }])
      .select()
      .single();

    if (remedyError) {
      showError('Impossible de créer le remède');
      return { data: null, error: remedyError };
    }

    if (ingredients.length > 0) {
      const ingredientsData = ingredients.map((ing) => ({
        remedy_id: remedy.id,
        ingredient_id: ing.ingredient_id,
        quantity: ing.quantity,
        unit: ing.unit,
        notes: ing.notes || null,
      }));

      const { error: ingredientsError } = await supabase
        .from('remedy_ingredients')
        .insert(ingredientsData);

      if (ingredientsError) {
        showError("Erreur lors de l'ajout des ingrédients");
      }
    }

    if (products.length > 0) {
      const productsData = products.map((prod) => ({
        remedy_id: remedy.id,
        product_id: prod.product_id,
        quantity: prod.quantity,
        unit: prod.unit,
        notes: prod.notes || null,
      }));

      const { error: productsError } = await supabase
        .from('remedy_products')
        .insert(productsData);

      if (productsError) {
        showError("Erreur lors de l'ajout des produits");
      }
    }

    showSuccess('Remède créé avec succès !');
    await loadRemedies();
    return { data: remedy, error: null };
  };

  const updateRemedy = async (
    id: string,
    updates: Partial<Remedy>,
    ingredients?: Array<{ ingredient_id: string; quantity: string; unit: string; notes?: string }>,
    products?: Array<{ product_id: string; quantity: string; unit: string; notes?: string }>
  ) => {
    const { error } = await supabase
      .from('remedies')
      .update(updates)
      .eq('id', id);

    if (error) {
      showError('Impossible de mettre à jour le remède');
      return { error };
    }

    if (ingredients !== undefined) {
      await supabase
        .from('remedy_ingredients')
        .delete()
        .eq('remedy_id', id);

      if (ingredients.length > 0) {
        const ingredientsData = ingredients.map((ing) => ({
          remedy_id: id,
          ingredient_id: ing.ingredient_id,
          quantity: ing.quantity,
          unit: ing.unit,
          notes: ing.notes || null,
        }));

        const { error: ingredientsError } = await supabase
          .from('remedy_ingredients')
          .insert(ingredientsData);

        if (ingredientsError) {
        }
      }
    }

    if (products !== undefined) {
      await supabase
        .from('remedy_products')
        .delete()
        .eq('remedy_id', id);

      if (products.length > 0) {
        const productsData = products.map((prod) => ({
          remedy_id: id,
          product_id: prod.product_id,
          quantity: prod.quantity,
          unit: prod.unit,
          notes: prod.notes || null,
        }));

        const { error: productsError } = await supabase
          .from('remedy_products')
          .insert(productsData);

        if (productsError) {
        }
      }
    }

    showSuccess('Remède mis à jour !');
    await loadRemedies();
    return { error: null };
  };

  const deleteRemedy = async (id: string) => {
    const { error } = await supabase
      .from('remedies')
      .delete()
      .eq('id', id);

    if (error) {
      showError('Impossible de supprimer le remède');
      return { error };
    }

    showSuccess('Remède supprimé !');
    await loadRemedies();
    return { error: null };
  };

  const searchRemedies = async (query: string) => {
    const { data, error } = await supabase
      .from('remedies')
      .select(`
        *,
        remedy_ingredients (
          id,
          ingredient_id,
          quantity,
          unit,
          ingredient:ingredients (
            id,
            name,
            risk_level
          )
        ),
        remedy_products (
          id,
          product_id,
          quantity,
          unit,
          product:products (
            id,
            name,
            brand
          )
        )
      `)
      .ilike('name', `%${query}%`)
      .order('created_at', { ascending: false });

    if (error) {
      return [];
    }

    return data || [];
  };

  return {
    remedies,
    loading,
    createRemedy,
    updateRemedy,
    deleteRemedy,
    searchRemedies,
    refreshRemedies: loadRemedies,
  };
};
