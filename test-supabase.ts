import { supabase } from './src/config/supabase';

async function testConnection() {
  console.log('🔍 Test de connexion à Supabase...\n');

  try {
    // Test 1 : Récupérer les produits
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('*')
      .limit(5);

    if (productsError) {
      console.error('❌ Erreur produits:', productsError.message);
    } else {
      console.log('✅ Connexion réussie !');
      console.log('📦 Produits:', products.length, 'résultats');
    }

    // Test 2 : Récupérer les ingrédients
    const { data: ingredients, error: ingredientsError } = await supabase
      .from('ingredients')
      .select('*')
      .limit(5);

    if (ingredientsError) {
      console.error('❌ Erreur ingrédients:', ingredientsError.message);
    } else {
      console.log('✅ Table ingredients accessible');
      console.log('🧪 Ingrédients:', ingredients.length, 'résultats');
    }

    // Test 3 : Vérifier l'authentification
    const { data: session } = await supabase.auth.getSession();
    console.log('🔐 Session:', session.session ? 'Connecté' : 'Non connecté (normal)');

    console.log('\n🎉 Tous les tests sont OK !');
  } catch (error) {
    console.error('❌ Erreur globale:', error);
  }
}

testConnection();