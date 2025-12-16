import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useApp } from '../hooks/useApp';
import { Card } from '../components';

const ExploreScreen = () => {
  const { colors, spacing, fontSize, borderRadius } = useApp();

  const categories = [
    { id: 1, title: 'Technology', icon: '💻', color: '#007AFF' },
    { id: 2, title: 'Design', icon: '🎨', color: '#5856D6' },
    { id: 3, title: 'Business', icon: '💼', color: '#34C759' },
    { id: 4, title: 'Health', icon: '❤️', color: '#FF3B30' },
    { id: 5, title: 'Travel', icon: '✈️', color: '#FF9500' },
    { id: 6, title: 'Food', icon: '🍕', color: '#FF2D55' }
  ];

  const items = [
    { id: 1, title: 'React Native Tips', description: 'Learn advanced techniques', category: 'Technology' },
    { id: 2, title: 'UI/UX Trends 2024', description: 'Latest design patterns', category: 'Design' },
    { id: 3, title: 'Startup Guide', description: 'Build your business', category: 'Business' }
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={{ padding: spacing.md }} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.text, fontSize: fontSize.xxl }]}>Explore</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary, fontSize: fontSize.md }]}>Discover new content</Text>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text, fontSize: fontSize.lg, marginBottom: spacing.sm }]}>Categories</Text>
        <View style={styles.categoriesGrid}>
          {categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[styles.categoryCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: borderRadius.lg }]}
              onPress={() => alert(`Category: ${category.title}`)}
            >
              <Text style={{ fontSize: 32, marginBottom: spacing.xs }}>{category.icon}</Text>
              <Text style={[styles.categoryTitle, { color: colors.text, fontSize: fontSize.sm }]}>{category.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text, fontSize: fontSize.lg, marginTop: spacing.lg, marginBottom: spacing.sm }]}>Popular</Text>
        {items.map((item) => (
          <Card key={item.id} style={{ marginBottom: spacing.sm }}>
            <TouchableOpacity onPress={() => alert(`Item: ${item.title}`)}>
              <Text style={[styles.itemTitle, { color: colors.text, fontSize: fontSize.md }]}>{item.title}</Text>
              <Text style={[styles.itemDescription, { color: colors.textSecondary, fontSize: fontSize.sm }]}>{item.description}</Text>
              <View style={[styles.itemCategory, { backgroundColor: colors.primary + '20', borderRadius: borderRadius.sm, marginTop: spacing.xs }]}>
                <Text style={[styles.itemCategoryText, { color: colors.primary, fontSize: fontSize.xs }]}>{item.category}</Text>
              </View>
            </TouchableOpacity>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { marginBottom: 24 },
  headerTitle: { marginBottom: 4 },
  headerSubtitle: { lineHeight: 22 },
  sectionTitle: {},
  categoriesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 8 },
  categoryCard: { width: '30%', minWidth: 100, aspectRatio: 1, justifyContent: 'center', alignItems: 'center', borderWidth: 1 },
  categoryTitle: { textAlign: 'center' },
  itemTitle: { marginBottom: 4 },
  itemDescription: { lineHeight: 20 },
  itemCategory: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4 },
  itemCategoryText: {}
});

export default ExploreScreen;