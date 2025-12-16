import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../hooks/useApp';
import { useSupabase } from '../contexts/SupabaseContext';
import { useProfile } from '../hooks/useProfile';
import { useToast } from '../hooks/useToast';
import { Card, AppText, Switch } from '../components';
import { Ionicons } from '@expo/vector-icons';

interface MenuItem {
    icon: string;
    label: string;
    color: string;
    screen?: string;
    badge?: string;
    toggle?: boolean;
    value?: boolean | string;
    action?: () => void;
}

interface MenuSection {
    title: string;
    items: MenuItem[];
}

const MoreScreen = () => {
    const navigation = useNavigation();
    const { colors, spacing, borderRadius, isDark, changeTheme, language, changeLanguage, t } = useApp();
    const { signOut } = useSupabase();
    const { profile } = useProfile();
    const { showSuccess, showInfo } = useToast();

    const handleItemPress = (item: MenuItem) => {
        if (item.screen) {
            // Navigation vers un écran
            navigation.navigate(item.screen as never);
        } else if (item.action) {
            // Action personnalisée
            item.action();
        } else if (!item.toggle) {
            // Fonctionnalité à venir
            showInfo(t('more.comingSoon'), t('more.comingSoonTitle'));
        }
    };

    const handleThemeToggle = () => {
        changeTheme(isDark ? 'light' : 'dark');
        showSuccess(isDark ? t('more.lightModeEnabled') : t('more.darkModeEnabled'));
    };

    const handleLanguageChange = () => {
        const newLang = language === 'fr' ? 'en' : 'fr';
        changeLanguage(newLang);
        showSuccess(newLang === 'fr' ? 'Langue changée en Français' : 'Language changed to English');
    };

    const handleExportData = () => {
        Alert.alert(
            t('more.exportData'),
            t('more.exportDataConfirm'),
            [
                { text: t('common.cancel'), style: 'cancel' },
                {
                    text: t('more.export'),
                    onPress: () => showSuccess(t('more.exportInProgress'), t('more.export'))
                }
            ]
        );
    };

    const handleSync = () => {
        showInfo(t('more.syncInProgress'), t('more.sync'));
        setTimeout(() => {
            showSuccess(t('more.syncSuccess'));
        }, 2000);
    };

    const menuSections: MenuSection[] = [
        {
            title: t('more.myAccount'),
            items: [
                {
                    icon: 'person',
                    label: t('more.profile'),
                    screen: 'Profile',
                    color: '#007AFF'
                },
                {
                    icon: 'notifications',
                    label: t('more.notifications'),
                    badge: '3',
                    color: '#FF9500',
                    screen: 'Notifications'
                },
                // {
                //     label: t('more.testNotifications'),
                //     icon: 'flask',
                //     screen: 'NotificationTest',
                //     color: '#FF9500'
                // },
            ]
        },
        {
            title: t('more.settings'),
            items: [
                {
                    icon: isDark ? 'moon' : 'sunny',
                    label: t('more.darkMode'),
                    toggle: true,
                    value: isDark,
                    color: '#5856D6',
                    action: handleThemeToggle
                },
                {
                    icon: 'language',
                    label: t('more.language'),
                    value: language === 'fr' ? 'Français' : 'English',
                    color: '#34C759',
                    action: handleLanguageChange
                },
                {
                    icon: 'settings',
                    label: t('more.preferences'),
                    screen: 'Settings',
                    color: '#8E8E93'
                }
            ]
        },
        {
            title: t('more.data'),
            items: [
                {
                    icon: 'cloud-download',
                    label: t('more.exportData'),
                    color: '#007AFF',
                    action: handleExportData
                },
                {
                    icon: 'sync',
                    label: t('more.sync'),
                    color: '#34C759',
                    action: handleSync
                }
            ]
        },
        {
            title: t('more.support'),
            items: [
                {
                    icon: 'help-circle',
                    label: t('more.helpAndFaq'),
                    color: '#5856D6',
                    action: () => showInfo(t('more.helpPageComingSoon'))
                },
                {
                    icon: 'information-circle',
                    label: t('more.about'),
                    color: '#007AFF',
                    action: () => Alert.alert(
                        t('common.appName'),
                        t('more.aboutMessage'),
                        [{ text: 'OK' }]
                    )
                }
            ]
        }
    ];

    const handleLogout = () => {
        Alert.alert(
            t('more.logout'),
            t('more.logoutConfirm'),
            [
                { text: t('common.cancel'), style: 'cancel' },
                {
                    text: t('more.logout'),
                    style: 'destructive',
                    onPress: async () => {
                        await signOut();
                        showSuccess(t('more.logoutSuccess'), t('more.logout'));
                    }
                }
            ]
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <ScrollView contentContainerStyle={{ padding: spacing.md }}>
                {/* Profil utilisateur */}
                <TouchableOpacity onPress={() => navigation.navigate('Profile' as never)}>
                    <Card style={{ marginBottom: spacing.md, alignItems: 'center' }}>
                        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                            <AppText style={{ color: '#FFFFFF', fontSize: 32, fontWeight: 'bold' }}>
                                {profile?.full_name?.split(' ').map(n => n[0]).join('').substring(0, 2) || 'U'}
                            </AppText>
                        </View>
                        <AppText variant="h2" style={{ marginTop: spacing.sm }}>
                            {profile?.full_name || t('more.user')}
                        </AppText>
                        <AppText variant="caption" color={colors.textSecondary}>
                            {profile?.specialization || t('more.practitioner')}
                        </AppText>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
                            <AppText variant="caption" style={{ color: colors.primary }}>
                                {t('more.viewProfile')}
                            </AppText>
                            <Ionicons name="chevron-forward" size={16} color={colors.primary} style={{ marginLeft: 4 }} />
                        </View>
                    </Card>
                </TouchableOpacity>

                {/* Sections du menu */}
                {menuSections.map((section, sectionIndex) => (
                    <View key={sectionIndex} style={{ marginBottom: spacing.md }}>
                        <AppText variant="caption" color={colors.textSecondary} style={{ marginBottom: spacing.sm, marginLeft: 4 }}>
                            {section.title}
                        </AppText>
                        <Card>
                            {section.items.map((item, itemIndex) => (
                                <TouchableOpacity
                                    key={itemIndex}
                                    style={[
                                        styles.menuItem,
                                        itemIndex < section.items.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }
                                    ]}
                                    onPress={() => handleItemPress(item)}
                                    disabled={item.toggle}
                                >
                                    <View style={[styles.iconContainer, { backgroundColor: `${item.color}20` }]}>
                                        <Ionicons name={item.icon as any} size={20} color={item.color} />
                                    </View>
                                    <AppText style={{ flex: 1, marginLeft: spacing.md }}>{item.label}</AppText>

                                    {item.badge && (
                                        <View style={[styles.badge, { backgroundColor: '#FF3B30' }]}>
                                            <AppText style={{ color: '#FFFFFF', fontSize: 12 }}>{item.badge}</AppText>
                                        </View>
                                    )}

                                    {item.toggle && typeof item.value === 'boolean' && (
                                        <Switch
                                            value={item.value}
                                            onValueChange={() => item.action && item.action()}
                                            color={item.color}
                                        />
                                    )}

                                    {!item.toggle && item.value !== undefined && typeof item.value === 'string' && (
                                        <AppText variant="caption" color={colors.textSecondary} style={{ marginRight: 8 }}>
                                            {item.value}
                                        </AppText>
                                    )}

                                    {!item.toggle && (
                                        <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
                                    )}
                                </TouchableOpacity>
                            ))}
                        </Card>
                    </View>
                ))}

                {/* Bouton de déconnexion */}
                <TouchableOpacity
                    style={[styles.logoutButton, { backgroundColor: '#FF3B3020', borderRadius: borderRadius.md }]}
                    onPress={handleLogout}
                >
                    <Ionicons name="log-out" size={20} color="#FF3B30" />
                    <AppText style={{ color: '#FF3B30', marginLeft: spacing.sm, fontWeight: '600' }}>
                        {t('more.logout')}
                    </AppText>
                </TouchableOpacity>

                <AppText variant="caption" color={colors.textSecondary} style={{ textAlign: 'center', marginTop: spacing.md }}>
                    {t('more.version')}
                </AppText>

                <View style={{ height: 20 }} />
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, marginTop: 16 },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 8
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12
    },
    iconContainer: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center'
    },
    badge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
        marginRight: 8
    },
    logoutButton: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16
    }
});

export default MoreScreen;