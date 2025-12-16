import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useApp } from '../hooks/useApp';
import { useProducts } from '../hooks/useProducts';
import Modal from './Modal';
import Input from './Input';
import Button from './Button';
import AppText from './AppText';
import { Picker } from '@react-native-picker/picker';

interface AddProductModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (productId: string, quantity: string, unit: string) => void;
}

const AddProductModal: React.FC<AddProductModalProps> = ({ visible, onClose, onAdd }) => {
  const { colors, spacing } = useApp();
  const { products } = useProducts();

  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('ml');

  const handleAdd = () => {
    if (!selectedProductId) {
      Alert.alert('Erreur', 'Sélectionnez un produit');
      return;
    }

    if (!quantity.trim()) {
      Alert.alert('Erreur', 'Entrez une quantité');
      return;
    }

    onAdd(selectedProductId, quantity, unit);
    setSelectedProductId('');
    setQuantity('');
    setUnit('ml');
  };

  return (
    <Modal visible={visible} onClose={onClose} title="Ajouter un produit">
      <View>
        <AppText variant="caption" color={colors.textSecondary} style={{ marginBottom: 4 }}>
          Produit
        </AppText>
        <View style={[styles.pickerContainer, { borderColor: colors.border, backgroundColor: colors.card }]}>
          <Picker
            selectedValue={selectedProductId}
            onValueChange={(value: string) => setSelectedProductId(value)}
            style={{ color: colors.text }}
          >
            <Picker.Item label="Sélectionner un produit..." value="" />
            {products.map(p => (
              <Picker.Item 
                key={p.id} 
                label={`${p.name}${p.brand ? ` (${p.brand})` : ''}`} 
                value={p.id} 
              />
            ))}
          </Picker>
        </View>

        <View style={{ flexDirection: 'row', gap: 12, marginTop: spacing.md }}>
          <View style={{ flex: 2 }}>
            <Input
              label="Quantité"
              value={quantity}
              onChangeText={setQuantity}
              placeholder="Ex: 10"
              keyboardType="numeric"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Input
              label="Unité"
              value={unit}
              onChangeText={setUnit}
              placeholder="ml, g..."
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

export default AddProductModal;