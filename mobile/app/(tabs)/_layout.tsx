import { Tabs } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { flushQueue, queueSize } from '@/lib/offline-queue';
import { useMobileStore } from '@/lib/store';

export default function TabsLayout() {
  const { workspace } = useMobileStore();
  const [pending, setPending] = useState(0);

  useEffect(() => {
    (async () => {
      const count = await queueSize();
      setPending(count);
      if (workspace) {
        const result = await flushQueue();
        setPending(result.remaining);
      }
    })();
  }, [workspace?.id]);

  return (
    <>
      {pending > 0 && (
        <View style={{ backgroundColor: '#f59e0b', paddingVertical: 6, paddingHorizontal: 12 }}>
          <Text style={{ color: '#1f2937', fontWeight: '700', textAlign: 'center' }}>
            Offline queue pending: {pending} action(s)
          </Text>
        </View>
      )}
      <Tabs screenOptions={{ headerShown: false, tabBarStyle: { backgroundColor: '#0f172a', borderTopColor: '#1e293b' }, tabBarActiveTintColor: '#22d3ee', tabBarInactiveTintColor: '#94a3b8' }}>
        <Tabs.Screen name='index' options={{ title: 'Dashboard' }} />
        <Tabs.Screen name='actions' options={{ title: 'Actions' }} />
        <Tabs.Screen name='inventory' options={{ title: 'Inventory' }} />
        <Tabs.Screen name='alerts' options={{ title: 'Alerts' }} />
        <Tabs.Screen name='reports' options={{ title: 'Reports' }} />
        <Tabs.Screen name='settings' options={{ title: 'Settings' }} />
      </Tabs>
    </>
  );
}


