import { useState, useEffect } from 'react';
import { supabase } from '../config/supabase';
import { useSupabase } from '../contexts/SupabaseContext';
import { useToast } from './useToast';

export interface Product {
  id: string;
  name: string;
  brand: string | null;
  category: string | null;
  barcode: string | null;
  image_url: string | null;
  average_rating: number | null;
  created_at: string;
  updated_at: string;
}

export interface ProductWithIngredients extends Product {
  product_ingredients?: Array<{
    id: string;
    quantity: string | null;
    percentage: number | null;
    ingredient: {
      id: string;
      name: string;
      risk_level: number | null;
    };
  }>;
}

export interface Ingredient {
  id: string;
  name: string;
  description: string | null;
  risk_level: number | null;
  category: string | null;
  created_at: string;
}

export const useProducts = () => {
  const { user } = useSupabase();
  const { showSuccess, showError } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadProducts();
      loadIngredients();
    }
  }, [user]);

  const loadProducts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setProducts(data);
    }

    setLoading(false);
  };

  const loadProductWithIngredients = async (
    productId: string
  ): Promise<ProductWithIngredients | null> => {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        product_ingredients (
          id,
          quantity,
          percentage,
          ingredient:ingredients (
            id,
            name,
            risk_level
          )
        )
      `)
      .eq('id', productId)
      .single();

    if (error) {
      return null;
    }

    return data as ProductWithIngredients;
  };

  const loadIngredients = async () => {
    const { data, error } = await supabase
      .from('ingredients')
      .select('*')
      .order('name', { ascending: true });

    if (!error && data) {
      setIngredients(data);
    }
  };

  const createProduct = async (
    productData: Partial<Product>,
    ingredientIds?: Array<{ ingredient_id: string; quantity?: string; percentage?: number }>
  ) => {
    const { data, error } = await supabase
      .from('products')
      .insert([productData])
      .select()
      .single();

    if (error) {
      showError('Impossible de créer le produit');
      return { data: null, error };
    }

    if (ingredientIds && ingredientIds.length > 0) {
      const ingredientsData = ingredientIds.map((ing) => ({
        product_id: data.id,
        ingredient_id: ing.ingredient_id,
        quantity: ing.quantity ?? null,
        percentage: ing.percentage ?? null,
      }));

      await supabase
        .from('product_ingredients')
        .insert(ingredientsData);
    }

    showSuccess('Produit créé avec succès !');
    await loadProducts();
    return { data, error: null };
  };

  const updateProduct = async (id: string, updates: Partial<Product>) => {
    const { error } = await supabase.from('products').update(updates).eq('id', id);

    if (error) {
      showError('Impossible de mettre à jour le produit');
      return { error };
    }

    showSuccess('Produit mis à jour !');
    await loadProducts();
    return { error: null };
  };

  const deleteProduct = async (id: string) => {
    const { error } = await supabase.from('products').delete().eq('id', id);

    if (error) {
      showError('Impossible de supprimer le produit');
      return { error };
    }

    showSuccess('Produit supprimé !');
    await loadProducts();
    return { error: null };
  };

  const createIngredient = async (ingredientData: Partial<Ingredient>) => {
    const { data, error } = await supabase
      .from('ingredients')
      .insert([ingredientData])
      .select()
      .single();

    if (error) {
      showError("Impossible de créer l'ingrédient");
      return { data: null, error };
    }

    showSuccess('Ingrédient créé avec succès !');
    await loadIngredients();
    return { data, error: null };
  };

  const searchProducts = async (query: string) => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .ilike('name', `%${query}%`)
      .order('created_at', { ascending: false });

    if (error) {
      return [];
    }

    return data || [];
  };

  return {
    products,
    ingredients,
    loading,
    createProduct,
    updateProduct,
    deleteProduct,
    createIngredient,
    searchProducts,
    loadProductWithIngredients,
    refreshProducts: loadProducts,
    refreshIngredients: loadIngredients,
  };
};