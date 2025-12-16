import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useApp } from '../hooks/useApp';
import { useRemedies, RemedyWithDetails } from '../hooks/useRemedies';
import { useProducts } from '../hooks/useProducts';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ProductsStackParamList } from '../navigation/types';
import { Ionicons } from '@expo/vector-icons';
import AppText from '../components/AppText';
import Input from '../components/Input';
import Button from '../components/Button';
import Card from '../components/Card';
import AddProductModal from '../components/AddProductModal';
import AddIngredientModal from '../components/AddIngredientModal';

type CreateRemedyScreenRouteProp = RouteProp<ProductsStackParamList, 'CreateRemedy'>;
type CreateRemedyScreenNavigationProp = NativeStackNavigationProp<ProductsStackParamList, 'CreateRemedy'>;

interface ProductItem {
  product_id: string;
  product_name: string;
  product_brand: string | null;
  quantity: string;
  unit: string;
}

interface IngredientItem {
  ingredient_id: string;
  ingredient_name: string;
  quantity: string;
  unit: string;
}

const CreateRemedyScreen = () => {
  const { colors, spacing } = useApp();
  const navigation = useNavigation<CreateRemedyScreenNavigationProp>();
  const route = useRoute<CreateRemedyScreenRouteProp>();
  const { createRemedy, updateRemedy } = useRemedies();
  const { products: availableProducts, ingredients: availableIngredients } = useProducts();

  const remedy = route.params?.remedy;

  const [name, setName] = useState('');
  const [preparation, setPreparation] = useState('');
  const [dosage, setDosage] = useState('');
  const [durationDays, setDurationDays] = useState('');
  const [precautions, setPrecautions] = useState('');
  const [selectedProducts, setSelectedProducts] = useState<ProductItem[]>([]);
  const [selectedIngredients, setSelectedIngredients] = useState<IngredientItem[]>([]);

  const [productModalVisible, setProductModalVisible] = useState(false);
  const [ingredientModalVisible, setIngredientModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (remedy) {
      setName(remedy.name);
      setPreparation(remedy.preparation || '');
      setDosage(remedy.dosage || '');
      setDurationDays(remedy.duration_days?.toString() || '');
      setPrecautions(remedy.precautions || '');

      const products = remedy.remedy_products?.map(rp => ({
        product_id: rp.product_id,
        product_name: rp.product?.name || '',
        product_brand: rp.product?.brand || null,
        quantity: rp.quantity,
        unit: rp.unit || '',
      })) || [];
      setSelectedProducts(products);

      const ingredients = remedy.remedy_ingredients?.map(ri => ({
        ingredient_id: ri.ingredient_id,
        ingredient_name: ri.ingredient?.name || '',
        quantity: ri.quantity,
        unit: ri.unit || '',
      })) || [];
      setSelectedIngredients(ingredients);
    }
  }, [remedy]);

  const handleAddProduct = (productId: string, quantity: string, unit: string) => {
    const product = availableProducts.find(p => p.id === productId);
    if (!product) return;

    setSelectedProducts([...selectedProducts, {
      product_id: productId,
      product_name: product.name,
      product_brand: product.brand,
      quantity,
      unit,
    }]);
    setProductModalVisible(false);
  };

  const handleAddIngredient = (ingredientId: string, quantity: string, unit: string) => {
    const ingredient = availableIngredients.find(i => i.id === ingredientId);
    if (!ingredient) return;

    setSelectedIngredients([...selectedIngredients, {
      ingredient_id: ingredientId,
      ingredient_name: ingredient.name,
      quantity,
      unit,
    }]);
    setIngredientModalVisible(false);
  };

  const removeProduct = (index: number) => {
    setSelectedProducts(selectedProducts.filter((_, i) => i !== index));
  };

  const removeIngredient = (index: number) => {
    setSelectedIngredients(selectedIngredients.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Erreur', 'Le nom est requis');
      return;
    }

    if (selectedProducts.length === 0 && selectedIngredients.length === 0) {
      Alert.alert('Erreur', 'Ajoutez au moins un produit ou ingrédient');
      return;
    }

    setSaving(true);

    const remedyData = {
      name: name.trim(),
      disease_id: null,
      preparation: preparation.trim() || null,
      dosage: dosage.trim() || null,
      duration_days: durationDays ? parseInt(durationDays) : null,
      precautions: precautions.trim() || null,
    };

    const products = selectedProducts.map(p => ({
      product_id: p.product_id,
      quantity: p.quantity,
      unit: p.unit,
    }));

    const ingredients = selectedIngredients.map(i => ({
      ingredient_id: i.ingredient_id,
      quantity: i.quantity,
      unit: i.unit,
    }));

    if (remedy) {
      await updateRemedy(remedy.id, remedyData, ingredients, products);
    } else {
      await createRemedy(remedyData, ingredients, products);
    }

    setSaving(false);
    navigation.goBack();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={{ padding: spacing.md }}>
        <Input
          label="Nom du remède *"
          value={name}
          onChangeText={setName}
          placeholder="Ex: Tisane digestive"
        />

        <Card style={{ marginBottom: spacing.md }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm }}>
            <AppText variant="h2">Produits</AppText>
            <TouchableOpacity onPress={() => setProductModalVisible(true)}>
              <Ionicons name="add-circle" size={28} color={colors.primary} />
            </TouchableOpacity>
          </View>

          {selectedProducts.length === 0 ? (
            <AppText variant="caption" color={colors.textSecondary} style={{ textAlign: 'center', marginTop: spacing.sm }}>
              Aucun produit ajouté
            </AppText>
          ) : (
            selectedProducts.map((prod, index) => (
              <View key={index} style={[styles.listItem, { borderBottomColor: colors.border }]}>
                <Ionicons name="cube" size={20} color={colors.primary} />
                <View style={{ flex: 1, marginLeft: spacing.sm }}>
                  <AppText variant="body">{prod.product_name}</AppText>
                  {prod.product_brand && (
                    <AppText variant="caption" color={colors.textSecondary}>
                      {prod.product_brand}
                    </AppText>
                  )}
                  <AppText variant="caption" color={colors.textSecondary}>
                    {prod.quantity} {prod.unit}
                  </AppText>
                </View>
                <TouchableOpacity onPress={() => removeProduct(index)}>
                  <Ionicons name="trash" size={20} color="#FF3B30" />
                </TouchableOpacity>
              </View>
            ))
          )}
        </Card>

        <Card style={{ marginBottom: spacing.md }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm }}>
            <AppText variant="h2">Ingrédients bruts</AppText>
            <TouchableOpacity onPress={() => setIngredientModalVisible(true)}>
              <Ionicons name="add-circle" size={28} color="#34C759" />
            </TouchableOpacity>
          </View>

          {selectedIngredients.length === 0 ? (
            <AppText variant="caption" color={colors.textSecondary} style={{ textAlign: 'center', marginTop: spacing.sm }}>
              Aucun ingrédient ajouté
            </AppText>
          ) : (
            selectedIngredients.map((ing, index) => (
              <View key={index} style={[styles.listItem, { borderBottomColor: colors.border }]}>
                <Ionicons name="flask" size={20} color="#34C759" />
                <View style={{ flex: 1, marginLeft: spacing.sm }}>
                  <AppText variant="body">{ing.ingredient_name}</AppText>
                  <AppText variant="caption" color={colors.textSecondary}>
                    {ing.quantity} {ing.unit}
                  </AppText>
                </View>
                <TouchableOpacity onPress={() => removeIngredient(index)}>
                  <Ionicons name="trash" size={20} color="#FF3B30" />
                </TouchableOpacity>
              </View>
            ))
          )}
        </Card>

        <Input
          label="Préparation"
          value={preparation}
          onChangeText={setPreparation}
          placeholder="Méthode de préparation..."
          multiline
          numberOfLines={4}
        />

        <Input
          label="Posologie"
          value={dosage}
          onChangeText={setDosage}
          placeholder="Ex: 1 cuillère à soupe 3 fois par jour"
        />

        <Input
          label="Durée (jours)"
          value={durationDays}
          onChangeText={setDurationDays}
          placeholder="Ex: 7"
          keyboardType="numeric"
        />

        <Input
          label="Précautions"
          value={precautions}
          onChangeText={setPrecautions}
          placeholder="Précautions d'usage..."
          multiline
          numberOfLines={3}
        />

        <Button
          title={remedy ? "Enregistrer" : "Créer le remède"}
          onPress={handleSave}
          loading={saving}
          fullWidth
        />
      </ScrollView>

      <AddProductModal
        visible={productModalVisible}
        onClose={() => setProductModalVisible(false)}
        onAdd={handleAddProduct}
      />

      <AddIngredientModal
        visible={ingredientModalVisible}
        onClose={() => setIngredientModalVisible(false)}
        onAdd={handleAddIngredient}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
});

export default CreateRemedyScreen;