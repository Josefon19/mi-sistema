import { Session } from '@supabase/supabase-js';
import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Text, View } from 'react-native';
import { supabase } from '../lib/supabase';

export default function RootLayout() {
  const [session, setSession] = useState<Session | null>(null);
  const [inicializado, setInicializado] = useState(false);
  
  const segments = useSegments();
  const router = useRouter();

  // INYECCIÓN DE PWA (MANIFEST Y SERVICE WORKER) EN WEB
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      // 1. Inyectar <link rel="manifest" href="/manifest.json"> si no existe
      if (!document.querySelector('link[rel="manifest"]')) {
        const link = document.createElement('link');
        link.rel = 'manifest';
        link.href = '/manifest.json';
        document.head.appendChild(link);
      }

      // 2. Registrar Service Worker
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js').catch((err) => {
          console.error('Error registrando SW:', err);
        });
      }
    }
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setInicializado(true);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!inicializado) return;

    const enPantallaLogin = segments[0] === 'login';

    if (!session && !enPantallaLogin) {
      router.replace('/login');
    } else if (session && enPantallaLogin) {
      router.replace('/');
    }
  }, [session, inicializado, segments]);

  if (!inicializado) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f4f6f8' }}>
        <ActivityIndicator size="large" color="#2ecc71" />
        <Text style={{ marginTop: 15, color: '#888', fontSize: 16, fontWeight: 'bold' }}>
          Verificando sesión...
        </Text>
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="login" />
      <Stack.Screen name="profile" />
    </Stack>
  );
}