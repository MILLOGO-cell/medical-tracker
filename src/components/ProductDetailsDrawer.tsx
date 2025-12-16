import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useApp } from '../hooks/useApp';
import { useProducts, Product, ProductWithIngredients } from '../hooks/useProducts';
import { supabase } from '../config/supabase';
import Modal from './Modal';
import AppText from './AppText';
import Input from './Input';
import Button from './Button';
import Card from './Card';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';

interface ProductDetailsDrawerProps {
  visible: boolean;
  product: Product | null;
  onClose: () => void;
}

interface ProductIngredientItem {
  ingredient_id: string;
  quantity: string;
  percentage: string;
}

const ProductDetailsDrawer: React.FC<ProductDetailsDrawerProps> = ({
  visible,
  product,
  onClose
}) => {
  const { colors, spacing } = useApp();
  const { createProduct, updateProduct, deleteProduct, loadProductWithIngredients, ingredients: availableIngredients } = useProducts();

  const [mode, setMode] = useState<'view' | 'edit'>('view');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [productWithIngredients, setProductWithIngredients] = useState<ProductWithIngredients | null>(null);

  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('');
  const [barcode, setBarcode] = useState('');
  const [selectedIngredients, setSelectedIngredients] = useState<ProductIngredientItem[]>([]);

  useEffect(() => {
    if (product && visible) {
      setName(product.name);
      setBrand(product.brand || '');
      setCategory(product.category || '');
      setBarcode(product.barcode || '');
      setMode('view');
      loadProductDetails();
    } else if (visible) {
      setMode('edit');
      resetForm();
    }
  }, [product, visible]);

  const loadProductDetails = async () => {
    if (!product) return;
    setLoading(true);
    const data = await loadProductWithIngredients(product.id);
    if (data) {
      setProductWithIngredients(data);
      if (data.product_ingredients) {
        setSelectedIngredients(
          data.product_ingredients.map(pi => ({
            ingredient_id: pi.ingredient.id,
            quantity: pi.quantity || '',
            percentage: pi.percentage?.toString() || '',
          }))
        );
      }
    }
    setLoading(false);
  };

  const resetForm = () => {
    setName('');
    setBrand('');
    setCategory('');
    setBarcode('');
    setProductWithIngredients(null);
    setSelectedIngredients([]);
  };

  const addIngredient = () => {
    setSelectedIngredients([...selectedIngredients, {
      ingredient_id: '',
      quantity: '',
      percentage: '',
    }]);
  };

  const removeIngredient = (index: number) => {
    setSelectedIngredients(selectedIngredients.filter((_, i) => i !== index));
  };

  const updateIngredient = (index: number, field: string, value: string) => {
    const updated = [...selectedIngredients];
    updated[index] = { ...updated[index], [field]: value };
    setSelectedIngredients(updated);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Erreur', 'Le nom est requis');
      return;
    }

    setSaving(true);

    const productData = {
      name: name.trim(),
      brand: brand.trim() || null,
      category: category.trim() || null,
      barcode: barcode.trim() || null,
    };

    const validIngredients = selectedIngredients
      .filter(ing => ing.ingredient_id && (ing.quantity || ing.percentage))
      .map(ing => ({
        ingredient_id: ing.ingredient_id,
        quantity: ing.quantity || undefined,
        percentage: ing.percentage ? parseFloat(ing.percentage) : undefined,
      }));

    if (product) {
      await updateProduct(product.id, productData);
      
      await supabase
        .from('product_ingredients')
        .delete()
        .eq('product_id', product.id);
      
      if (validIngredients.length > 0) {
        await supabase
          .from('product_ingredients')
          .insert(
            validIngredients.map(ing => ({
              product_id: product.id,
              ingredient_id: ing.ingredient_id,
              quantity: ing.quantity ?? null,
              percentage: ing.percentage ?? null,
            }))
          );
      }
      
      setMode('view');
      await loadProductDetails();
    } else {
      const { error } = await createProduct(productData, validIngredients);
      if (!error) {
        onClose();
      }
    }

    setSaving(false);
  };

  const handleDelete = () => {
    if (!product) return;

    Alert.alert(
      'Supprimer le produit',
      'Voulez-vous vraiment supprimer ce produit ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            await deleteProduct(product.id);
            onClose();
          }
        }
      ]
    );
  };

  const getRiskColor = (level: number | null) => {
    if (!level) return colors.textSecondary;
    if (level <= 2) return '#34C759';
    if (level === 3) return '#FF9500';
    return '#FF3B30';
  };

  const title = product 
    ? (mode === 'view' ? 'Détails du produit' : 'Modifier le produit')
    : 'Nouveau produit';

  return (
    <Modal visible={visible} onClose={onClose} title={title}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {mode === 'view' && product ? (
          <>
            <Card style={{ marginBottom: spacing.md }}>
              <View style={[styles.imageContainer, { backgroundColor: colors.primary + '15' }]}>
                <Ionicons name="cube" size={48} color={colors.primary} />
              </View>
              <AppText variant="h1" style={{ marginTop: spacing.md, textAlign: 'center' }}>
                {product.name}
              </AppText>
              {product.brand && (
                <AppText variant="body" color={colors.textSecondary} style={{ textAlign: 'center', marginTop: 4 }}>
                  {product.brand}
                </AppText>
              )}
            </Card>

            <Card style={{ marginBottom: spacing.md }}>
              {product.category && (
                <InfoRow icon="pricetag" label="Catégorie" value={product.category} />
              )}
              {product.barcode && (
                <InfoRow icon="barcode" label="Code-barres" value={product.barcode} />
              )}
              {product.average_rating && (
                <InfoRow icon="star" label="Note moyenne" value={`${product.average_rating}/5`} />
              )}
            </Card>

            {loading ? (
              <Card style={{ padding: spacing.lg, alignItems: 'center' }}>
                <ActivityIndicator size="large" color={colors.primary} />
                <AppText variant="caption" color={colors.textSecondary} style={{ marginTop: spacing.sm }}>
                  Chargement des ingrédients...
                </AppText>
              </Card>
            ) : productWithIngredients?.product_ingredients && productWithIngredients.product_ingredients.length > 0 ? (
              <Card style={{ marginBottom: spacing.md }}>
                <AppText variant="h2" style={{ marginBottom: spacing.sm }}>
                  Ingrédients ({productWithIngredients.product_ingredients.length})
                </AppText>
                {productWithIngredients.product_ingredients.map((pi, index) => (
                  <View 
                    key={pi.id} 
                    style={[
                      styles.ingredientItem, 
                      { borderBottomColor: colors.border },
                      index === productWithIngredients.product_ingredients!.length - 1 && { borderBottomWidth: 0 }
                    ]}
                  >
                    <View 
                      style={[
                        styles.riskDot, 
                        { backgroundColor: getRiskColor(pi.ingredient.risk_level) }
                      ]} 
                    />
                    <View style={{ flex: 1, marginLeft: spacing.sm }}>
                      <AppText variant="body">{pi.ingredient.name}</AppText>
                      {(pi.quantity || pi.percentage) && (
                        <AppText variant="caption" color={colors.textSecondary}>
                          {pi.quantity && `${pi.quantity}`}
                          {pi.percentage && ` (${pi.percentage}%)`}
                        </AppText>
                      )}
                    </View>
                    {pi.ingredient.risk_level && (
                      <View style={[styles.riskBadge, { backgroundColor: getRiskColor(pi.ingredient.risk_level) + '20' }]}>
                        <AppText 
                          variant="caption" 
                          style={{ color: getRiskColor(pi.ingredient.risk_level), fontWeight: '600' }}
                        >
                          {pi.ingredient.risk_level}
                        </AppText>
                      </View>
                    )}
                  </View>
                ))}
              </Card>
            ) : (
              <Card style={{ marginBottom: spacing.md, backgroundColor: colors.primary + '10' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name="information-circle" size={20} color={colors.primary} />
                  <AppText variant="caption" style={{ color: colors.primary, marginLeft: spacing.sm }}>
                    Aucun ingrédient enregistré pour ce produit
                  </AppText>
                </View>
              </Card>
            )}

            <View style={styles.actions}>
              <Button
                title="Modifier"
                onPress={() => setMode('edit')}
                variant="secondary"
                icon={<Ionicons name="create" size={20} color={colors.primary} />}
                fullWidth
                style={{ marginBottom: 12 }}
              />
              <Button
                title="Supprimer"
                onPress={handleDelete}
                variant="danger"
                icon={<Ionicons name="trash" size={20} color="#FFFFFF" />}
                fullWidth
              />
            </View>
          </>
        ) : (
          <>
            <Input
              label="Nom du produit *"
              value={name}
              onChangeText={setName}
              placeholder="Ex: Huile essentielle de lavande"
            />

            <Input
              label="Marque"
              value={brand}
              onChangeText={setBrand}
              placeholder="Ex: Pranarom"
            />

            <Input
              label="Catégorie"
              value={category}
              onChangeText={setCategory}
              placeholder="Ex: Huile essentielle"
            />

            <Input
              label="Code-barres"
              value={barcode}
              onChangeText={setBarcode}
              placeholder="Ex: 5425000000000"
              keyboardType="numeric"
            />

            <Card style={{ marginBottom: spacing.md }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm }}>
                <AppText variant="h2">Composition</AppText>
                <TouchableOpacity onPress={addIngredient}>
                  <Ionicons name="add-circle" size={28} color={colors.primary} />
                </TouchableOpacity>
              </View>

              {selectedIngredients.map((ing, index) => (
                <View key={index} style={[styles.ingredientForm, { borderColor: colors.border }]}>
                  <View style={{ flex: 1 }}>
                    <AppText variant="caption" color={colors.textSecondary} style={{ marginBottom: 4 }}>
                      Ingrédient
                    </AppText>
                    <View style={[styles.pickerContainer, { borderColor: colors.border, backgroundColor: colors.card }]}>
                      <Picker
                        selectedValue={ing.ingredient_id}
                        onValueChange={(value: string) => updateIngredient(index, 'ingredient_id', value)}
                        style={{ color: colors.text }}
                      >
                        <Picker.Item label="Sélectionner..." value="" />
                        {availableIngredients.map(avail => (
                          <Picker.Item key={avail.id} label={avail.name} value={avail.id} />
                        ))}
                      </Picker>
                    </View>
                  </View>

                  <View style={{ flexDirection: 'row', gap: 8, marginTop: spacing.sm }}>
                    <View style={{ flex: 1 }}>
                      <Input
                        label="Quantité"
                        value={ing.quantity}
                        onChangeText={(value) => updateIngredient(index, 'quantity', value)}
                        placeholder="Ex: 10g"
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Input
                        label="Pourcentage"
                        value={ing.percentage}
                        onChangeText={(value) => updateIngredient(index, 'percentage', value)}
                        placeholder="Ex: 45"
                        keyboardType="numeric"
                      />
                    </View>
                  </View>

                  <TouchableOpacity
                    onPress={() => removeIngredient(index)}
                    style={[styles.removeButton, { backgroundColor: '#FF3B3020' }]}
                  >
                    <Ionicons name="trash" size={20} color="#FF3B30" />
                  </TouchableOpacity>
                </View>
              ))}

              {selectedIngredients.length === 0 && (
                <AppText variant="caption" color={colors.textSecondary} style={{ textAlign: 'center', marginTop: spacing.sm }}>
                  Aucun ingrédient ajouté
                </AppText>
              )}
            </Card>

            <View style={{ flexDirection: 'row', gap: 12, marginTop: spacing.md }}>
              {product && (
                <Button
                  title="Annuler"
                  onPress={() => {
                    setMode('view');
                    if (product) {
                      setName(product.name);
                      setBrand(product.brand || '');
                      setCategory(product.category || '');
                      setBarcode(product.barcode || '');
                    }
                  }}
                  variant="secondary"
                  style={{ flex: 1 }}
                />
              )}
              <Button
                title={product ? "Enregistrer" : "Créer"}
                onPress={handleSave}
                loading={saving}
                style={{ flex: 1 }}
              />
            </View>
          </>
        )}
      </ScrollView>
    </Modal>
  );
};

const InfoRow: React.FC<{ icon: string; label: string; value: string }> = ({ icon, label, value }) => {
  const { colors, spacing } = useApp();

  return (
    <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
      <View style={styles.iconWrapper}>
        <Ionicons name={icon as any} size={20} color={colors.textSecondary} />
      </View>
      <View style={{ flex: 1 }}>
        <AppText variant="caption" color={colors.textSecondary} style={{ marginBottom: 4 }}>
          {label}
        </AppText>
        <AppText variant="body" style={{ fontWeight: '500' }}>
          {value}
        </AppText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  imageContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1
  },
  iconWrapper: {
    width: 40,
    justifyContent: 'center'
  },
  ingredientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  ingredientForm: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    position: 'relative',
  },
  pickerContainer: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  removeButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    padding: 8,
    borderRadius: 20,
  },
  riskDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  riskBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    minWidth: 28,
    alignItems: 'center',
  },
  actions: {
    marginTop: 8
  }
});

export default ProductDetailsDrawer;