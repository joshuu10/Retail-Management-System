import { mobileApi } from '@/lib/api';
import { enqueueAction } from '@/lib/offline-queue';
import { useMobileStore } from '@/lib/store';
import { useQuery } from '@tanstack/react-query';
import { SafeAreaView, ScrollView, Text, TouchableOpacity, View } from 'react-native';

export default function AlertsScreen() {
  const { workspace } = useMobileStore();
  const query = useQuery({
    queryKey: ['mobile-alerts', workspace?.id],
    queryFn: () => mobileApi.notifications(workspace!.id),
    enabled: !!workspace,
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#020617' }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }}>
        <Text style={{ color: '#f8fafc', fontSize: 24, fontWeight: '700' }}>Alerts</Text>
        {(query.data?.data ?? []).map((item: any) => (
          <View key={item.id} style={{ borderRadius: 12, borderWidth: 1, borderColor: '#1e293b', backgroundColor: '#0f172a', padding: 12 }}>
            <Text style={{ color: '#f8fafc', fontWeight: '700' }}>{item.title}</Text>
            <Text style={{ color: '#94a3b8', marginTop: 4 }}>{item.body}</Text>
            <TouchableOpacity
              onPress={() => markAsRead(item.id)}
              style={{ marginTop: 10, borderRadius: 8, paddingVertical: 8, paddingHorizontal: 10, backgroundColor: '#0ea5e9' }}
            >
              <Text style={{ color: '#082f49', fontWeight: '700' }}>Mark as read</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );

  async function markAsRead(notificationId: number) {
    if (!workspace) return;

    try {
      await mobileApi.markNotificationRead(workspace.id, notificationId);
      await query.refetch();
    } catch {
      await enqueueAction({
        path: `/notifications/${notificationId}/read`,
        method: 'PATCH',
        workspaceId: workspace.id,
      });
    }
  }
}


