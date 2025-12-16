import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useApp } from '../hooks/useApp';
import { useProducts, Product, Ingredient } from '../hooks/useProducts';
import { useRemedies, RemedyWithDetails } from '../hooks/useRemedies';
import { Ionicons } from '@expo/vector-icons';
import AppText from '../components/AppText';
import Input from '../components/Input';
import Card from '../components/Card';
import ProductDetailsDrawer from '../components/ProductDetailsDrawer';
import IngredientDetailsDrawer from '../components/IngredientDetailsDrawer';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { ProductsStackParamList } from '../navigation/types';

type ProductsScreenNavigationProp = NativeStackNavigationProp<ProductsStackParamList, 'ProductsMain'>;

const ProductsScreen = () => {
  const { colors, spacing, borderRadius } = useApp();
  const { products, ingredients, loading: productsLoading, refreshProducts, refreshIngredients, searchProducts } = useProducts();
  const { remedies, loading: remediesLoading, refreshRemedies } = useRemedies();
  const navigation = useNavigation<ProductsScreenNavigationProp>();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredProducts, setFilteredProducts] = useState(products);
  const [selectedTab, setSelectedTab] = useState<'products' | 'ingredients' | 'remedies'>('products');

  const [productDrawerVisible, setProductDrawerVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [ingredientDrawerVisible, setIngredientDrawerVisible] = useState(false);
  const [selectedIngredient, setSelectedIngredient] = useState<Ingredient | null>(null);

  const loading = productsLoading || remediesLoading;

  useEffect(() => {
    setFilteredProducts(products);
  }, [products]);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.trim() === '') {
      setFilteredProducts(products);
    } else {
      const results = await searchProducts(query);
      setFilteredProducts(results);
    }
  };

  const onRefresh = () => {
    if (selectedTab === 'products') {
      refreshProducts();
    } else if (selectedTab === 'ingredients') {
      refreshIngredients();
    } else if (selectedTab === 'remedies') {
      refreshRemedies();
    }
  };

  const handleAddButton = () => {
    if (selectedTab === 'products') {
      setSelectedProduct(null);
      setProductDrawerVisible(true);
    } else if (selectedTab === 'ingredients') {
      setSelectedIngredient(null);
      setIngredientDrawerVisible(true);
    } else if (selectedTab === 'remedies') {
      navigation.navigate('CreateRemedy');
    }
  };

  const handleProductPress = (product: Product) => {
    setSelectedProduct(product);
    setProductDrawerVisible(true);
  };

  const handleIngredientPress = (ingredient: Ingredient) => {
    setSelectedIngredient(ingredient);
    setIngredientDrawerVisible(true);
  };

  const handleRemedyPress = (remedy: RemedyWithDetails) => {
    navigation.navigate('CreateRemedy', { remedy });
  };

  const handleCloseProductDrawer = () => {
    setProductDrawerVisible(false);
    setTimeout(() => setSelectedProduct(null), 300);
  };

  const handleCloseIngredientDrawer = () => {
    setIngredientDrawerVisible(false);
    setTimeout(() => setSelectedIngredient(null), 300);
  };

  const getRemedyComponentsCount = (remedy: RemedyWithDetails) => {
    const productsCount = remedy.remedy_products?.length || 0;
    const ingredientsCount = remedy.remedy_ingredients?.length || 0;
    return productsCount + ingredientsCount;
  };

  const getRemedyComponentsLabel = (remedy: RemedyWithDetails) => {
    const productsCount = remedy.remedy_products?.length || 0;
    const ingredientsCount = remedy.remedy_ingredients?.length || 0;
    const total = productsCount + ingredientsCount;
    
    if (total === 0) return 'Aucun composant';
    
    const parts = [];
    if (productsCount > 0) parts.push(`${productsCount} produit${productsCount > 1 ? 's' : ''}`);
    if (ingredientsCount > 0) parts.push(`${ingredientsCount} ingrédient${ingredientsCount > 1 ? 's' : ''}`);
    
    return parts.join(', ');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <AppText variant="h1">Catalogue</AppText>
        <TouchableOpacity 
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={handleAddButton}
        >
          <Ionicons name="add" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <View style={[styles.tabs, { backgroundColor: colors.card }]}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'products' && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
          onPress={() => setSelectedTab('products')}
        >
          <AppText style={{ color: selectedTab === 'products' ? colors.primary : colors.textSecondary }}>
            Produits ({products.length})
          </AppText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'ingredients' && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
          onPress={() => setSelectedTab('ingredients')}
        >
          <AppText style={{ color: selectedTab === 'ingredients' ? colors.primary : colors.textSecondary }}>
            Ingrédients ({ingredients.length})
          </AppText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'remedies' && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
          onPress={() => setSelectedTab('remedies')}
        >
          <AppText style={{ color: selectedTab === 'remedies' ? colors.primary : colors.textSecondary }}>
            Remèdes ({remedies.length})
          </AppText>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: spacing.md }}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={onRefresh} tintColor={colors.primary} />
        }
      >
        {selectedTab === 'products' && (
          <Input
            placeholder="Rechercher un produit..."
            value={searchQuery}
            onChangeText={handleSearch}
            leftIcon={<Ionicons name="search" size={20} color={colors.textSecondary} />}
          />
        )}

        {selectedTab === 'products' && (
          <>
            {filteredProducts.length === 0 ? (
              <Card style={{ padding: spacing.xl, alignItems: 'center', marginTop: spacing.md }}>
                <Ionicons name="cube-outline" size={48} color={colors.textSecondary} />
                <AppText variant="h2" style={{ marginTop: spacing.md, textAlign: 'center' }}>
                  {searchQuery ? 'Aucun produit trouvé' : 'Aucun produit'}
                </AppText>
                <AppText variant="body" color={colors.textSecondary} style={{ marginTop: spacing.sm, textAlign: 'center' }}>
                  {searchQuery ? 'Essayez une autre recherche' : 'Ajoutez votre premier produit'}
                </AppText>
              </Card>
            ) : (
              filteredProducts.map((product) => (
                <TouchableOpacity key={product.id} onPress={() => handleProductPress(product)}>
                  <Card style={{ marginBottom: spacing.sm }}>
                    <View style={styles.productRow}>
                      <View style={[styles.productImage, { backgroundColor: colors.primary + '20', borderRadius: borderRadius.md }]}>
                        <Ionicons name="cube" size={32} color={colors.primary} />
                      </View>
                      
                      <View style={{ flex: 1, marginLeft: spacing.md }}>
                        <AppText variant="h2">{product.name}</AppText>
                        {product.brand && (
                          <AppText variant="caption" color={colors.textSecondary}>
                            {product.brand}
                          </AppText>
                        )}
                        <View style={styles.ratingRow}>
                          {product.average_rating && (
                            <>
                              <Ionicons name="star" size={16} color="#FFD700" />
                              <AppText variant="caption" style={{ marginLeft: 4 }}>
                                {product.average_rating}/5
                              </AppText>
                            </>
                          )}
                          {product.category && (
                            <View style={[styles.badge, { backgroundColor: colors.primary + '20', marginLeft: 8 }]}>
                              <AppText variant="caption" style={{ color: colors.primary }}>
                                {product.category}
                              </AppText>
                            </View>
                          )}
                        </View>
                      </View>

                      <Ionicons name="chevron-forward" size={24} color={colors.textSecondary} />
                    </View>
                  </Card>
                </TouchableOpacity>
              ))
            )}
          </>
        )}

        {selectedTab === 'ingredients' && (
          <>
            {ingredients.length === 0 ? (
              <Card style={{ padding: spacing.xl, alignItems: 'center' }}>
                <Ionicons name="flask-outline" size={48} color={colors.textSecondary} />
                <AppText variant="h2" style={{ marginTop: spacing.md, textAlign: 'center' }}>
                  Aucun ingrédient
                </AppText>
                <AppText variant="body" color={colors.textSecondary} style={{ marginTop: spacing.sm, textAlign: 'center' }}>
                  Ajoutez votre premier ingrédient
                </AppText>
              </Card>
            ) : (
              ingredients.map((ingredient) => (
                <TouchableOpacity key={ingredient.id} onPress={() => handleIngredientPress(ingredient)}>
                  <Card style={{ marginBottom: spacing.sm }}>
                    <View style={styles.productRow}>
                      <View 
                        style={[
                          styles.riskBadge, 
                          { 
                            backgroundColor: ingredient.risk_level 
                              ? ingredient.risk_level <= 2 ? '#34C75920' 
                              : ingredient.risk_level === 3 ? '#FF950020' 
                              : '#FF3B3020'
                              : colors.border
                          }
                        ]}
                      >
                        <AppText 
                          variant="h2" 
                          style={{ 
                            color: ingredient.risk_level 
                              ? ingredient.risk_level <= 2 ? '#34C759' 
                              : ingredient.risk_level === 3 ? '#FF9500' 
                              : '#FF3B30'
                              : colors.textSecondary
                          }}
                        >
                          {ingredient.risk_level || '?'}
                        </AppText>
                      </View>
                      
                      <View style={{ flex: 1, marginLeft: spacing.md }}>
                        <AppText variant="h2">{ingredient.name}</AppText>
                        {ingredient.description && (
                          <AppText variant="caption" color={colors.textSecondary} numberOfLines={2}>
                            {ingredient.description}
                          </AppText>
                        )}
                        {ingredient.category && (
                          <View style={[styles.badge, { backgroundColor: colors.primary + '20', marginTop: 4, alignSelf: 'flex-start' }]}>
                            <AppText variant="caption" style={{ color: colors.primary }}>
                              {ingredient.category}
                            </AppText>
                          </View>
                        )}
                      </View>

                      <Ionicons name="chevron-forward" size={24} color={colors.textSecondary} />
                    </View>
                  </Card>
                </TouchableOpacity>
              ))
            )}
          </>
        )}

        {selectedTab === 'remedies' && (
          <>
            {remedies.length === 0 ? (
              <Card style={{ padding: spacing.xl, alignItems: 'center' }}>
                <Ionicons name="leaf-outline" size={48} color={colors.textSecondary} />
                <AppText variant="h2" style={{ marginTop: spacing.md, textAlign: 'center' }}>
                  Aucun remède
                </AppText>
                <AppText variant="body" color={colors.textSecondary} style={{ marginTop: spacing.sm, textAlign: 'center' }}>
                  Créez votre premier remède traditionnel
                </AppText>
              </Card>
            ) : (
              remedies.map((remedy) => (
                <TouchableOpacity key={remedy.id} onPress={() => handleRemedyPress(remedy)}>
                  <Card style={{ marginBottom: spacing.sm }}>
                    <View style={styles.productRow}>
                      <View style={[styles.productImage, { backgroundColor: '#34C75920', borderRadius: borderRadius.md }]}>
                        <Ionicons name="leaf" size={32} color="#34C759" />
                      </View>
                      
                      <View style={{ flex: 1, marginLeft: spacing.md }}>
                        <AppText variant="h2">{remedy.name}</AppText>
                        {getRemedyComponentsCount(remedy) > 0 && (
                          <AppText variant="caption" color={colors.textSecondary}>
                            {getRemedyComponentsLabel(remedy)}
                          </AppText>
                        )}
                        {remedy.duration_days && (
                          <View style={[styles.badge, { backgroundColor: colors.primary + '20', marginTop: 4, alignSelf: 'flex-start' }]}>
                            <AppText variant="caption" style={{ color: colors.primary }}>
                              {remedy.duration_days} jours
                            </AppText>
                          </View>
                        )}
                      </View>

                      <Ionicons name="chevron-forward" size={24} color={colors.textSecondary} />
                    </View>
                  </Card>
                </TouchableOpacity>
              ))
            )}
          </>
        )}
      </ScrollView>

      <ProductDetailsDrawer
        visible={productDrawerVisible}
        product={selectedProduct}
        onClose={handleCloseProductDrawer}
      />

      <IngredientDetailsDrawer
        visible={ingredientDrawerVisible}
        ingredient={selectedIngredient}
        onClose={handleCloseIngredientDrawer}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, marginTop: 16 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center'
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 16
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center'
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  productImage: {
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center'
  },
  riskBadge: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center'
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12
  }
});

export default ProductsScreen;