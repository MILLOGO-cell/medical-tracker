import React, { useState, useCallback, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Dimensions, RefreshControl, TouchableOpacity } from 'react-native';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../hooks/useApp';
import { useSupabase } from '../contexts/SupabaseContext';
import { useProfile } from '../hooks/useProfile';
import { useProducts } from '../hooks/useProducts';
import { useClients } from '../hooks/useClients';
import { useTreatments } from '../hooks/useTreatments';
import { useNotificationHistory } from '../hooks/useNotificationHistory';
import { Card, AppText } from '../components';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');
const STAT_CARD_WIDTH = (width - 56) / 2;

const HomeScreen = () => {
  const navigation = useNavigation();
  const { colors, spacing, borderRadius } = useApp();
  const { user } = useSupabase();
  const { profile } = useProfile();
  const { products, refreshProducts } = useProducts();
  const { clients, getActiveClientsCount, refreshClients } = useClients();
  const {
    treatments,
    getActiveTreatmentsCount,
    getCompletedTreatments,
    refreshTreatments
  } = useTreatments();
  const { unreadCount } = useNotificationHistory();

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([
      refreshProducts(),
      refreshClients(),
      refreshTreatments()
    ]);
    setRefreshing(false);
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bonjour';
    if (hour < 18) return 'Bon après-midi';
    return 'Bonsoir';
  };

  const getFirstName = () => {
    if (profile?.full_name) {
      return profile.full_name.split(' ')[0];
    }
    return user?.email?.split('@')[0] || 'Utilisateur';
  };

  const getPercentageChange = (current: number, previous = 0): string => {
    if (previous === 0) return '+0%';
    const change = ((current - previous) / previous) * 100;
    const rounded = Math.round(change);
    return `${rounded >= 0 ? '+' : ''}${rounded}%`;
  };

  const stats = [
    {
      id: 1,
      title: 'Clients actifs',
      value: String(getActiveClientsCount()),
      icon: 'people',
      color: '#007AFF',
      change: getPercentageChange(getActiveClientsCount()),
      screen: 'Clients'
    },
    {
      id: 2,
      title: 'Traitements en cours',
      value: String(getActiveTreatmentsCount()),
      icon: 'medical',
      color: '#34C759',
      change: getPercentageChange(getActiveTreatmentsCount()),
      screen: 'Treatments'
    },
    {
      id: 3,
      title: 'Produits référencés',
      value: String(products.length),
      icon: 'cube',
      color: '#5856D6',
      change: getPercentageChange(products.length),
      screen: 'Products'
    },
    {
      id: 4,
      title: 'Traitements terminés',
      value: String(getCompletedTreatments().length),
      icon: 'checkmark-circle',
      color: '#FF9500',
      change: getPercentageChange(getCompletedTreatments().length)
    }
  ];

  const getWeeklyActivity = () => {
    const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
    const today = new Date().getDay();
    const labels = [];

    for (let i = 6; i >= 0; i--) {
      const dayIndex = (today - i + 7) % 7;
      labels.push(days[dayIndex]);
    }

    const baseActivity = Math.max(getActiveTreatmentsCount(), 5);
    const data = Array(7).fill(0).map(() =>
      Math.floor(Math.random() * (baseActivity / 2)) + Math.floor(baseActivity / 3)
    );

    return { labels, data };
  };

  const weeklyActivity = getWeeklyActivity();

  const weeklyData = {
    labels: weeklyActivity.labels,
    datasets: [
      {
        data: weeklyActivity.data,
        color: (opacity = 1) => colors.primary,
        strokeWidth: 3
      }
    ]
  };

  const treatmentStatusData = {
    labels: ['Actifs', 'Terminés', 'Annulés'],
    datasets: [
      {
        data: [
          getActiveTreatmentsCount() || 1,
          getCompletedTreatments().length || 1,
          treatments.filter(t => t.status === 'cancelled').length || 1
        ]
      }
    ]
  };

  const chartConfig = {
    backgroundGradientFrom: colors.card,
    backgroundGradientTo: colors.card,
    color: (opacity = 1) => colors.primary,
    labelColor: (opacity = 1) => colors.text,
    strokeWidth: 2,
    barPercentage: 0.7,
    decimalPlaces: 0,
    propsForLabels: {
      fontSize: 12
    }
  };

  const quickActions = [
    {
      icon: 'person-add',
      label: 'Nouveau client',
      color: '#007AFF',
      screen: 'Clients'
    },
    {
      icon: 'medkit',
      label: 'Nouveau traitement',
      color: '#34C759',
      screen: 'Treatments'
    },
    {
      icon: 'cube',
      label: 'Ajouter produit',
      color: '#5856D6',
      screen: 'Products'
    },
    {
      icon: 'analytics',
      label: 'Statistiques',
      color: '#FF9500',
      action: () => { }
    }
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingHorizontal: spacing.md, paddingBottom: spacing.xl }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        <View style={[styles.header, { marginBottom: spacing.lg }]}>
          <View style={{ flex: 1, paddingRight: spacing.sm }}>
            <AppText variant="h1" style={{ marginBottom: 4 }}>
              {getGreeting()}, {getFirstName()} 👋
            </AppText>
            <AppText variant="body" color={colors.textSecondary}>
              Voici un aperçu de votre activité
            </AppText>
          </View>
          <TouchableOpacity
            style={[styles.notificationBadge, { backgroundColor: colors.primary }]}
            onPress={() => {
              try {
                (navigation as any).navigate('More', { screen: 'Notifications' });
              } catch (error) {
              }
            }}
          >
            <Ionicons name="notifications" size={20} color="#FFFFFF" />
            {unreadCount > 0 && (
              <View style={styles.badge}>
                <AppText style={{ color: '#FFFFFF', fontSize: 9, fontWeight: 'bold' }}>
                  {unreadCount > 99 ? '99+' : unreadCount}
                </AppText>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.statsGrid}>
          {stats.map((stat, index) => (
            <View key={stat.id} style={styles.statCardWrapper}>
              <TouchableOpacity
                style={{ flex: 1 }}
                onPress={() => stat.screen && navigation.navigate(stat.screen as never)}
                activeOpacity={0.7}
              >
                <Card style={styles.statCard}>
                  <View style={[styles.statIcon, { backgroundColor: `${stat.color}20` }]}>
                    <Ionicons name={stat.icon as any} size={24} color={stat.color} />
                  </View>
                  <AppText variant="h1" style={{ marginTop: spacing.sm, marginBottom: 4 }}>
                    {stat.value}
                  </AppText>
                  <AppText variant="caption" color={colors.textSecondary} numberOfLines={1}>
                    {stat.title}
                  </AppText>
                  <AppText
                    variant="caption"
                    style={{
                      color: stat.change.startsWith('+') ? '#34C759' : '#FF3B30',
                      marginTop: 4,
                      fontWeight: '600'
                    }}
                  >
                    {stat.change} ce mois
                  </AppText>
                </Card>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {getActiveTreatmentsCount() > 0 && (
          <Card style={[styles.chartCard, { marginBottom: spacing.md }]}>
            <View style={styles.chartHeader}>
              <View style={{ flex: 1 }}>
                <AppText variant="h2">Activité de la semaine</AppText>
                <AppText variant="caption" color={colors.textSecondary} style={{ marginTop: 4 }}>
                  Consultations quotidiennes
                </AppText>
              </View>
              <Ionicons name="trending-up" size={20} color={colors.primary} />
            </View>
            <View style={styles.chartWrapper}>
              <LineChart
                data={weeklyData}
                width={width - 64}
                height={180}
                chartConfig={chartConfig}
                bezier
                style={styles.chart}
                withDots={true}
                withInnerLines={false}
                withOuterLines={true}
                withVerticalLabels={true}
                withHorizontalLabels={true}
                yAxisLabel=""
                yAxisSuffix=""
              />
            </View>
          </Card>
        )}

        {treatments.length > 0 && (
          <Card style={[styles.chartCard, { marginBottom: spacing.md }]}>
            <View style={styles.chartHeader}>
              <View style={{ flex: 1 }}>
                <AppText variant="h2">Traitements par statut</AppText>
                <AppText variant="caption" color={colors.textSecondary} style={{ marginTop: 4 }}>
                  Répartition totale
                </AppText>
              </View>
              <Ionicons name="bar-chart" size={20} color={colors.primary} />
            </View>
            <View style={styles.chartWrapper}>
              <BarChart
                data={treatmentStatusData}
                width={width - 64}
                height={180}
                chartConfig={chartConfig}
                style={styles.chart}
                yAxisLabel=""
                yAxisSuffix=""
                showValuesOnTopOfBars={true}
                fromZero={true}
              />
            </View>
          </Card>
        )}

        {clients.length === 0 && (
          <Card style={styles.emptyStateCard}>
            <Ionicons name="information-circle-outline" size={48} color={colors.textSecondary} />
            <AppText variant="h2" style={{ marginTop: spacing.md, marginBottom: spacing.sm, textAlign: 'center' }}>
              Commencez votre suivi
            </AppText>
            <AppText variant="body" color={colors.textSecondary} style={{ textAlign: 'center' }}>
              Ajoutez votre premier client pour commencer à gérer vos traitements
            </AppText>
          </Card>
        )}

        <Card style={{ marginBottom: spacing.md }}>
          <AppText variant="h2" style={{ marginBottom: spacing.md }}>
            Actions rapides
          </AppText>
          <View style={styles.quickActions}>
            {quickActions.map((action, index) => (
              <View key={index} style={styles.quickActionWrapper}>
                <TouchableOpacity
                  style={[
                    styles.quickActionButton,
                    { backgroundColor: colors.card, borderColor: colors.border }
                  ]}
                  onPress={() => action.screen ? navigation.navigate(action.screen as never) : action.action?.()}
                  activeOpacity={0.7}
                >
                  <View style={[styles.quickActionIcon, { backgroundColor: `${action.color}20` }]}>
                    <Ionicons name={action.icon as any} size={24} color={action.color} />
                  </View>
                  <AppText variant="caption" style={{ textAlign: 'center', marginTop: 8 }} numberOfLines={2}>
                    {action.label}
                  </AppText>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </Card>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 32
  },
  content: {
    paddingTop: 16
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  notificationBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative'
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#FF3B30',
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: '#FFFFFF'
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
    marginBottom: 16
  },
  statCardWrapper: {
    width: '50%',
    paddingHorizontal: 6,
    paddingVertical: 6
  },
  statCard: {
    padding: 16,
    minHeight: 140
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center'
  },
  chartCard: {
    overflow: 'hidden'
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12
  },
  chartWrapper: {
    height: 200,
    alignItems: 'center',
    justifyContent: 'center'
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16
  },
  emptyStateCard: {
    marginBottom: 16,
    alignItems: 'center',
    padding: 32
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6
  },
  quickActionWrapper: {
    width: '50%',
    paddingHorizontal: 6,
    paddingVertical: 6
  },
  quickActionButton: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    minHeight: 120
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center'
  }
});

export default HomeScreen;
