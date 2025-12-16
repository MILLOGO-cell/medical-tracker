import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ProductsScreen from '../screens/ProductsScreen';
import CreateRemedyScreen from '../screens/CreateRemedyScreen';
import { useApp } from '../hooks/useApp';
import { ProductsStackParamList } from './types';

const Stack = createNativeStackNavigator<ProductsStackParamList>();

const ProductsStackNavigator = () => {
    const { colors } = useApp();

    return (
        <Stack.Navigator
            screenOptions={{
                headerStyle: {
                    backgroundColor: colors.card,
                },
                headerTintColor: colors.primary,
                headerTitleStyle: {
                    color: colors.text,
                },
                headerShadowVisible: false,
            }}
        >
            <Stack.Screen
                name="ProductsMain"
                component={ProductsScreen}
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="CreateRemedy"
                component={CreateRemedyScreen}
                options={{ title: 'Remède' }}
            />
        </Stack.Navigator>
    );
};

export default ProductsStackNavigator;