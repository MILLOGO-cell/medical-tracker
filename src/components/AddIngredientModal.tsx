import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useApp } from '../hooks/useApp';
import { useProducts } from '../hooks/useProducts';
import Modal from './Modal';
import Input from './Input';
import Button from './Button';
import AppText from './AppText';
import { Picker } from '@react-native-picker/picker';

interface AddIngredientModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (ingredientId: string, quantity: string, unit: string) => void;
}

const AddIngredientModal: React.FC<AddIngredientModalProps> = ({ visible, onClose, onAdd }) => {
  const { colors, spacing } = useApp();
  const { ingredients } = useProducts();

  const [selectedIngredientId, setSelectedIngredientId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('g');

  const handleAdd = () => {
    if (!selectedIngredientId) {
      Alert.alert('Erreur', 'Sélectionnez un ingrédient');
      return;
    }

    if (!quantity.trim()) {
      Alert.alert('Erreur', 'Entrez une quantité');
      return;
    }

    onAdd(selectedIngredientId, quantity, unit);
    setSelectedIngredientId('');
    setQuantity('');
    setUnit('g');
  };

  return (
    <Modal visible={visible} onClose={onClose} title="Ajouter un ingrédient">
      <View>
        <AppText variant="caption" color={colors.textSecondary} style={{ marginBottom: 4 }}>
          Ingrédient
        </AppText>
        <View style={[styles.pickerContainer, { borderColor: colors.border, backgroundColor: colors.card }]}>
          <Picker
            selectedValue={selectedIngredientId}
            onValueChange={(value: string) => setSelectedIngredientId(value)}
            style={{ color: colors.text }}
          >
            <Picker.Item label="Sélectionner un ingrédient..." value="" />
            {ingredients.map(i => (
              <Picker.Item key={i.id} label={i.name} value={i.id} />
            ))}
          </Picker>
        </View>

        <View style={{ flexDirection: 'row', gap: 12, marginTop: spacing.md }}>
          <View style={{ flex: 2 }}>
            <Input
              label="Quantité"
              value={quantity}
              onChangeText={setQuantity}
              placeholder="Ex: 20"
              keyboardType="numeric"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Input
              label="Unité"
              value={unit}
              onChangeText={setUnit}
              placeholder="g, ml..."
            />
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 12, marginTop: spacing.md }}>
          <Button
            title="Annuler"
            onPress={onClose}
            variant="secondary"
            style={{ flex: 1 }}
          />
          <Button
            title="Ajouter"
            onPress={handleAdd}
            style={{ flex: 1 }}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  pickerContainer: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
});

export default AddIngredientModal;