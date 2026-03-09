import * as SecureStore from 'expo-secure-store';
import { flushQueue, queueSize } from '@/lib/offline-queue';
import { useMobileStore } from '@/lib/store';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { SafeAreaView, Text, TouchableOpacity, View } from 'react-native';

export default function SettingsScreen() {
  const router = useRouter();
  const { workspace } = useMobileStore();
  const [pending, setPending] = useState(0);

  async function logout() {
    await SecureStore.deleteItemAsync('auth_token');
    router.replace('/login');
  }

  useEffect(() => {
    queueSize().then(setPending);
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#020617', padding: 16 }}>
      <Text style={{ color: '#f8fafc', fontSize: 24, fontWeight: '700' }}>Settings</Text>
      <View style={{ marginTop: 14, borderRadius: 12, borderWidth: 1, borderColor: '#1e293b', backgroundColor: '#0f172a', padding: 12 }}>
        <Text style={{ color: '#94a3b8' }}>Active Workspace</Text>
        <Text style={{ color: '#f8fafc', marginTop: 4, fontWeight: '700' }}>{workspace?.name ?? '-'}</Text>
      </View>

      <TouchableOpacity onPress={logout} style={{ marginTop: 24, borderRadius: 12, backgroundColor: '#ef4444', padding: 12 }}>
        <Text style={{ color: 'white', textAlign: 'center', fontWeight: '700' }}>Logout</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={async () => {
          const result = await flushQueue();
          setPending(result.remaining);
        }}
        style={{ marginTop: 12, borderRadius: 12, backgroundColor: '#22c55e', padding: 12 }}
      >
        <Text style={{ color: '#052e16', textAlign: 'center', fontWeight: '700' }}>
          Sync Offline Queue ({pending})
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}


