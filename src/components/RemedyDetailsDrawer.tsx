import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useApp } from '../hooks/useApp';
import { useRemedies, RemedyWithDetails } from '../hooks/useRemedies';
import { useProducts } from '../hooks/useProducts';
import Modal from './Modal';
import AppText from './AppText';
import Input from './Input';
import Button from './Button';
import Card from './Card';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';

interface RemedyDetailsDrawerProps {
  visible: boolean;
  remedy: RemedyWithDetails | null;
  onClose: () => void;
}

type ComponentType = 'product' | 'ingredient';

interface ComponentItem {
  type: ComponentType;
  id: string;
  quantity: string;
  unit: string;
  notes?: string;
}

const RemedyDetailsDrawer: React.FC<RemedyDetailsDrawerProps> = ({
  visible,
  remedy,
  onClose
}) => {
  const { colors, spacing } = useApp();
  const { createRemedy, updateRemedy, deleteRemedy } = useRemedies();
  const { ingredients: availableIngredients, products: availableProducts } = useProducts();

  const [mode, setMode] = useState<'view' | 'edit'>('view');
  const [currentStep, setCurrentStep] = useState(1);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [preparation, setPreparation] = useState('');
  const [dosage, setDosage] = useState('');
  const [durationDays, setDurationDays] = useState('');
  const [precautions, setPrecautions] = useState('');
  const [selectedProducts, setSelectedProducts] = useState<ComponentItem[]>([]);
  const [selectedIngredients, setSelectedIngredients] = useState<ComponentItem[]>([]);

  useEffect(() => {
    if (remedy) {
      setName(remedy.name);
      setPreparation(remedy.preparation || '');
      setDosage(remedy.dosage || '');
      setDurationDays(remedy.duration_days?.toString() || '');
      setPrecautions(remedy.precautions || '');
      
      setSelectedProducts(
        remedy.remedy_products?.map(rp => ({
          type: 'product' as ComponentType,
          id: rp.product_id,
          quantity: rp.quantity,
          unit: rp.unit || '',
          notes: rp.notes || '',
        })) || []
      );
      
      setSelectedIngredients(
        remedy.remedy_ingredients?.map(ri => ({
          type: 'ingredient' as ComponentType,
          id: ri.ingredient_id,
          quantity: ri.quantity,
          unit: ri.unit || '',
          notes: ri.notes || '',
        })) || []
      );
      
      setMode('view');
      setCurrentStep(1);
    } else if (visible) {
      setMode('edit');
      setCurrentStep(1);
      resetForm();
    }
  }, [remedy, visible]);

  const resetForm = () => {
    setName('');
    setPreparation('');
    setDosage('');
    setDurationDays('');
    setPrecautions('');
    setSelectedProducts([]);
    setSelectedIngredients([]);
  };

  const addProduct = () => {
    setSelectedProducts([...selectedProducts, {
      type: 'product',
      id: '',
      quantity: '',
      unit: 'ml',
      notes: '',
    }]);
  };

  const removeProduct = (index: number) => {
    setSelectedProducts(selectedProducts.filter((_, i) => i !== index));
  };

  const updateProduct = (index: number, field: string, value: string) => {
    const updated = [...selectedProducts];
    updated[index] = { ...updated[index], [field]: value };
    setSelectedProducts(updated);
  };

  const addIngredient = () => {
    setSelectedIngredients([...selectedIngredients, {
      type: 'ingredient',
      id: '',
      quantity: '',
      unit: 'g',
      notes: '',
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

  const handleNext = () => {
    if (currentStep === 1) {
      if (!name.trim()) {
        Alert.alert('Erreur', 'Le nom est requis');
        return;
      }
    }
    setCurrentStep(currentStep + 1);
  };

  const handlePrevious = () => {
    setCurrentStep(currentStep - 1);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Erreur', 'Le nom est requis');
      return;
    }

    const totalComponents = selectedProducts.length + selectedIngredients.length;
    if (totalComponents === 0) {
      Alert.alert('Erreur', 'Ajoutez au moins un produit ou ingrédient');
      return;
    }

    const validProducts = selectedProducts.filter(p => p.id && p.quantity.trim());
    const validIngredients = selectedIngredients.filter(i => i.id && i.quantity.trim());

    if (validProducts.length === 0 && validIngredients.length === 0) {
      Alert.alert('Erreur', 'Veuillez compléter au moins un composant');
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

    const products = validProducts.map(p => ({
      product_id: p.id,
      quantity: p.quantity,
      unit: p.unit,
      notes: p.notes
    }));

    const ingredients = validIngredients.map(i => ({
      ingredient_id: i.id,
      quantity: i.quantity,
      unit: i.unit,
      notes: i.notes
    }));

    if (remedy) {
      await updateRemedy(remedy.id, remedyData, ingredients, products);
      setMode('view');
      setCurrentStep(1);
    } else {
      const { error } = await createRemedy(remedyData, ingredients, products);
      if (!error) {
        onClose();
      }
    }

    setSaving(false);
  };

  const handleDelete = () => {
    if (!remedy) return;

    Alert.alert(
      'Supprimer le remède',
      'Voulez-vous vraiment supprimer ce remède ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            await deleteRemedy(remedy.id);
            onClose();
          }
        }
      ]
    );
  };

  const getProductName = (id: string) => {
    const product = availableProducts.find(p => p.id === id);
    return product ? `${product.name}${product.brand ? ` (${product.brand})` : ''}` : 'Inconnu';
  };

  const getIngredientName = (id: string) => {
    const ingredient = availableIngredients.find(i => i.id === id);
    return ingredient?.name || 'Inconnu';
  };

  const title = remedy 
    ? (mode === 'view' ? 'Détails du remède' : 'Modifier le remède')
    : 'Nouveau remède';

  const renderStepIndicator = () => (
    <View style={styles.stepIndicator}>
      {[1, 2, 3].map(step => (
        <View key={step} style={{ flex: 1, alignItems: 'center' }}>
          <View style={[
            styles.stepCircle,
            { backgroundColor: currentStep >= step ? colors.primary : colors.border }
          ]}>
            <AppText variant="caption" style={{ color: currentStep >= step ? '#FFFFFF' : colors.textSecondary }}>
              {step}
            </AppText>
          </View>
          <AppText variant="caption" style={{ marginTop: 4, color: currentStep === step ? colors.primary : colors.textSecondary }}>
            {step === 1 ? 'Infos' : step === 2 ? 'Produits' : 'Ingrédients'}
          </AppText>
        </View>
      ))}
    </View>
  );

  return (
    <Modal visible={visible} onClose={onClose} title={title}>
      {mode === 'view' && remedy ? (
        <ScrollView showsVerticalScrollIndicator={false}>
          <Card style={{ marginBottom: spacing.md, alignItems: 'center' }}>
            <View style={[styles.iconContainer, { backgroundColor: colors.primary + '15' }]}>
              <Ionicons name="leaf" size={48} color={colors.primary} />
            </View>
            <AppText variant="h1" style={{ marginTop: spacing.md, textAlign: 'center' }}>
              {remedy.name}
            </AppText>
          </Card>

          {remedy.remedy_products && remedy.remedy_products.length > 0 && (
            <Card style={{ marginBottom: spacing.md }}>
              <AppText variant="h2" style={{ marginBottom: spacing.sm }}>
                Produits ({remedy.remedy_products.length})
              </AppText>
              {remedy.remedy_products.map((rp) => (
                <View key={rp.id} style={[styles.componentItem, { borderBottomColor: colors.border }]}>
                  <Ionicons name="cube" size={20} color={colors.primary} />
                  <View style={{ flex: 1, marginLeft: spacing.sm }}>
                    <AppText variant="body">{rp.product?.name || 'Inconnu'}</AppText>
                    {rp.product?.brand && (
                      <AppText variant="caption" color={colors.textSecondary}>
                        {rp.product.brand}
                      </AppText>
                    )}
                    <AppText variant="caption" color={colors.textSecondary}>
                      {rp.quantity} {rp.unit || ''}
                    </AppText>
                  </View>
                </View>
              ))}
            </Card>
          )}

          {remedy.remedy_ingredients && remedy.remedy_ingredients.length > 0 && (
            <Card style={{ marginBottom: spacing.md }}>
              <AppText variant="h2" style={{ marginBottom: spacing.sm }}>
                Ingrédients bruts ({remedy.remedy_ingredients.length})
              </AppText>
              {remedy.remedy_ingredients.map((ri) => (
                <View key={ri.id} style={[styles.componentItem, { borderBottomColor: colors.border }]}>
                  <Ionicons name="flask" size={20} color="#34C759" />
                  <View style={{ flex: 1, marginLeft: spacing.sm }}>
                    <AppText variant="body">{ri.ingredient?.name || 'Inconnu'}</AppText>
                    <AppText variant="caption" color={colors.textSecondary}>
                      {ri.quantity} {ri.unit || ''}
                    </AppText>
                  </View>
                </View>
              ))}
            </Card>
          )}

          {remedy.preparation && (
            <Card style={{ marginBottom: spacing.md }}>
              <AppText variant="h2" style={{ marginBottom: spacing.sm }}>
                Préparation
              </AppText>
              <AppText variant="body" style={{ lineHeight: 22 }}>
                {remedy.preparation}
              </AppText>
            </Card>
          )}

          {remedy.dosage && (
            <Card style={{ marginBottom: spacing.md }}>
              <AppText variant="h2" style={{ marginBottom: spacing.sm }}>
                Posologie
              </AppText>
              <AppText variant="body">{remedy.dosage}</AppText>
            </Card>
          )}

          {remedy.precautions && (
            <Card style={{ marginBottom: spacing.md, backgroundColor: '#FF950010' }}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                <Ionicons name="warning" size={20} color="#FF9500" />
                <View style={{ flex: 1, marginLeft: spacing.sm }}>
                  <AppText variant="h2" style={{ color: '#FF9500', marginBottom: 8 }}>
                    Précautions
                  </AppText>
                  <AppText variant="body">{remedy.precautions}</AppText>
                </View>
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
        </ScrollView>
      ) : (
        <>
          {renderStepIndicator()}
          
          <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
            {currentStep === 1 && (
              <View>
                <Input
                  label="Nom du remède *"
                  value={name}
                  onChangeText={setName}
                  placeholder="Ex: Tisane digestive"
                />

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
              </View>
            )}

            {currentStep === 2 && (
              <View>
                <Card style={{ marginBottom: spacing.md }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm }}>
                    <AppText variant="h2">Produits commerciaux</AppText>
                    <TouchableOpacity onPress={addProduct}>
                      <Ionicons name="add-circle" size={28} color={colors.primary} />
                    </TouchableOpacity>
                  </View>

                  {selectedProducts.map((prod, index) => (
                    <View key={index} style={[styles.componentForm, { borderColor: colors.primary, backgroundColor: colors.primary + '05' }]}>
                      <View style={[styles.pickerContainer, { borderColor: colors.border, backgroundColor: colors.card }]}>
                        <Picker
                          selectedValue={prod.id}
                          onValueChange={(value: string) => updateProduct(index, 'id', value)}
                          style={{ color: colors.text }}
                        >
                          <Picker.Item label="Sélectionner un produit..." value="" />
                          {availableProducts.map(p => (
                            <Picker.Item 
                              key={p.id} 
                              label={`${p.name}${p.brand ? ` (${p.brand})` : ''}`} 
                              value={p.id} 
                            />
                          ))}
                        </Picker>
                      </View>

                      <View style={{ flexDirection: 'row', gap: 8, marginTop: spacing.sm }}>
                        <View style={{ flex: 2 }}>
                          <Input
                            label="Quantité"
                            value={prod.quantity}
                            onChangeText={(value) => updateProduct(index, 'quantity', value)}
                            placeholder="Ex: 10"
                            keyboardType="numeric"
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Input
                            label="Unité"
                            value={prod.unit}
                            onChangeText={(value) => updateProduct(index, 'unit', value)}
                            placeholder="ml, g..."
                          />
                        </View>
                      </View>

                      <TouchableOpacity
                        onPress={() => removeProduct(index)}
                        style={[styles.removeButton, { backgroundColor: '#FF3B3020' }]}
                      >
                        <Ionicons name="trash" size={20} color="#FF3B30" />
                      </TouchableOpacity>
                    </View>
                  ))}

                  {selectedProducts.length === 0 && (
                    <AppText variant="caption" color={colors.textSecondary} style={{ textAlign: 'center', marginTop: spacing.sm }}>
                      Aucun produit ajouté
                    </AppText>
                  )}
                </Card>
              </View>
            )}

            {currentStep === 3 && (
              <View>
                <Card style={{ marginBottom: spacing.md }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm }}>
                    <AppText variant="h2">Ingrédients bruts</AppText>
                    <TouchableOpacity onPress={addIngredient}>
                      <Ionicons name="add-circle" size={28} color="#34C759" />
                    </TouchableOpacity>
                  </View>

                  {selectedIngredients.map((ing, index) => (
                    <View key={index} style={[styles.componentForm, { borderColor: '#34C759', backgroundColor: '#34C75905' }]}>
                      <View style={[styles.pickerContainer, { borderColor: colors.border, backgroundColor: colors.card }]}>
                        <Picker
                          selectedValue={ing.id}
                          onValueChange={(value: string) => updateIngredient(index, 'id', value)}
                          style={{ color: colors.text }}
                        >
                          <Picker.Item label="Sélectionner un ingrédient..." value="" />
                          {availableIngredients.map(i => (
                            <Picker.Item key={i.id} label={i.name} value={i.id} />
                          ))}
                        </Picker>
                      </View>

                      <View style={{ flexDirection: 'row', gap: 8, marginTop: spacing.sm }}>
                        <View style={{ flex: 2 }}>
                          <Input
                            label="Quantité"
                            value={ing.quantity}
                            onChangeText={(value) => updateIngredient(index, 'quantity', value)}
                            placeholder="Ex: 20"
                            keyboardType="numeric"
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Input
                            label="Unité"
                            value={ing.unit}
                            onChangeText={(value) => updateIngredient(index, 'unit', value)}
                            placeholder="g, ml..."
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
              </View>
            )}
          </ScrollView>

          <View style={styles.navigationButtons}>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              {currentStep > 1 && (
                <Button
                  title="Précédent"
                  onPress={handlePrevious}
                  variant="secondary"
                  style={{ flex: 1 }}
                />
              )}
              
              {currentStep < 3 ? (
                <Button
                  title="Suivant"
                  onPress={handleNext}
                  style={{ flex: 1 }}
                />
              ) : (
                <Button
                  title={remedy ? "Enregistrer" : "Créer"}
                  onPress={handleSave}
                  loading={saving}
                  style={{ flex: 1 }}
                />
              )}
            </View>
          </View>
        </>
      )}
    </Modal>
  );
};

const styles = StyleSheet.create({
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepIndicator: {
    flexDirection: 'row',
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  componentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  componentForm: {
    borderWidth: 2,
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
  navigationButtons: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  actions: {
    marginTop: 8
  }
});

export default RemedyDetailsDrawer;