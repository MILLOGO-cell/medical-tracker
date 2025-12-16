import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useApp } from '../hooks/useApp';
import { useProducts, Ingredient } from '../hooks/useProducts';
import Modal from './Modal';
import AppText from './AppText';
import Input from './Input';
import Button from './Button';
import Card from './Card';
import { Ionicons } from '@expo/vector-icons';

interface IngredientDetailsDrawerProps {
  visible: boolean;
  ingredient: Ingredient | null;
  onClose: () => void;
}

const IngredientDetailsDrawer: React.FC<IngredientDetailsDrawerProps> = ({
  visible,
  ingredient,
  onClose
}) => {
  const { colors, spacing } = useApp();
  const { createIngredient } = useProducts();

  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [riskLevel, setRiskLevel] = useState('');

  useEffect(() => {
    if (ingredient) {
      setName(ingredient.name);
      setDescription(ingredient.description || '');
      setCategory(ingredient.category || '');
      setRiskLevel(ingredient.risk_level?.toString() || '');
    } else if (visible) {
      resetForm();
    }
  }, [ingredient, visible]);

  const resetForm = () => {
    setName('');
    setDescription('');
    setCategory('');
    setRiskLevel('');
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Erreur', 'Le nom est requis');
      return;
    }

    const risk = riskLevel.trim() ? parseInt(riskLevel) : null;
    if (risk !== null && (isNaN(risk) || risk < 1 || risk > 5)) {
      Alert.alert('Erreur', 'Le niveau de risque doit être entre 1 et 5');
      return;
    }

    setSaving(true);

    const { error } = await createIngredient({
      name: name.trim(),
      description: description.trim() || null,
      category: category.trim() || null,
      risk_level: risk,
    });

    setSaving(false);

    if (!error) {
      onClose();
    }
  };

  const getRiskColor = (level: number | null) => {
    if (!level) return colors.textSecondary;
    if (level <= 2) return '#34C759';
    if (level === 3) return '#FF9500';
    return '#FF3B30';
  };

  return (
    <Modal visible={visible} onClose={onClose} title={ingredient ? "Détails de l'ingrédient" : "Nouvel ingrédient"}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {ingredient ? (
          <>
            <Card style={{ marginBottom: spacing.md, alignItems: 'center' }}>
              <View style={[
                styles.riskBadge, 
                { backgroundColor: getRiskColor(ingredient.risk_level) + '20' }
              ]}>
                <AppText variant="h1" style={{ color: getRiskColor(ingredient.risk_level) }}>
                  {ingredient.risk_level || '?'}
                </AppText>
              </View>
              <AppText variant="h2" style={{ marginTop: spacing.md }}>
                {ingredient.name}
              </AppText>
              {ingredient.category && (
                <View style={[styles.categoryBadge, { backgroundColor: colors.primary + '20', marginTop: spacing.sm }]}>
                  <AppText variant="caption" style={{ color: colors.primary }}>
                    {ingredient.category}
                  </AppText>
                </View>
              )}
            </Card>

            {ingredient.description && (
              <Card style={{ marginBottom: spacing.md }}>
                <AppText variant="caption" color={colors.textSecondary} style={{ marginBottom: 8 }}>
                  Description
                </AppText>
                <AppText variant="body" style={{ lineHeight: 22 }}>
                  {ingredient.description}
                </AppText>
              </Card>
            )}

            <Button
              title="Fermer"
              onPress={onClose}
              variant="secondary"
              fullWidth
            />
          </>
        ) : (
          <>
            <Input
              label="Nom de l'ingrédient *"
              value={name}
              onChangeText={setName}
              placeholder="Ex: Aqua"
            />

            <Input
              label="Catégorie"
              value={category}
              onChangeText={setCategory}
              placeholder="Ex: Solvant"
            />

            <Input
              label="Niveau de risque (1-5)"
              value={riskLevel}
              onChangeText={setRiskLevel}
              placeholder="1 = Faible, 5 = Élevé"
              keyboardType="numeric"
            />

            <Input
              label="Description"
              value={description}
              onChangeText={setDescription}
              placeholder="Description de l'ingrédient..."
              multiline
              numberOfLines={4}
            />

            <Card style={{ backgroundColor: colors.primary + '10', marginBottom: spacing.md }}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                <Ionicons name="information-circle" size={20} color={colors.primary} />
                <View style={{ flex: 1, marginLeft: spacing.sm }}>
                  <AppText variant="caption" style={{ color: colors.primary, lineHeight: 18 }}>
                    Niveau de risque : 1-2 = Faible, 3 = Moyen, 4-5 = Élevé
                  </AppText>
                </View>
              </View>
            </Card>

            <Button
              title="Créer l'ingrédient"
              onPress={handleSave}
              loading={saving}
              fullWidth
            />
          </>
        )}
      </ScrollView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  riskBadge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  }
});

export default IngredientDetailsDrawer;