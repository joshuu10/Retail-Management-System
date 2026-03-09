import { mobileApi } from '@/lib/api';
import { useMobileStore } from '@/lib/store';
import { useQuery } from '@tanstack/react-query';
import { RefreshControl, SafeAreaView, ScrollView, Text, TouchableOpacity, View } from 'react-native';

export default function DashboardScreen() {
  const { workspace, workspaces, setWorkspace } = useMobileStore();
  const query = useQuery({
    queryKey: ['mobile-dashboard', workspace?.id],
    queryFn: () => mobileApi.dashboard(workspace!.id) as Promise<any>,
    enabled: !!workspace,
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#020617' }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }} refreshControl={<RefreshControl refreshing={query.isFetching} onRefresh={() => query.refetch()} />}>
        <Text style={{ color: '#f8fafc', fontSize: 24, fontWeight: '700' }}>Dashboard</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {workspaces.map((item) => (
            <TouchableOpacity key={item.id} onPress={() => setWorkspace(item)} style={{ marginRight: 8, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: workspace?.id === item.id ? '#0891b2' : '#1e293b' }}>
              <Text style={{ color: '#f8fafc' }}>{item.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={{ borderRadius: 14, borderWidth: 1, borderColor: '#1e293b', backgroundColor: '#0f172a', padding: 14 }}>
          <Text style={{ color: '#94a3b8' }}>Today's Sales</Text>
          <Text style={{ color: '#f8fafc', fontSize: 28, fontWeight: '700' }}>${Number(query.data?.today_sales_total ?? 0).toFixed(2)}</Text>
        </View>

        <View style={{ borderRadius: 14, borderWidth: 1, borderColor: '#1e293b', backgroundColor: '#0f172a', padding: 14 }}>
          <Text style={{ color: '#94a3b8' }}>Transactions</Text>
          <Text style={{ color: '#f8fafc', fontSize: 28, fontWeight: '700' }}>{query.data?.today_transactions ?? 0}</Text>
        </View>

        <View style={{ borderRadius: 14, borderWidth: 1, borderColor: '#1e293b', backgroundColor: '#0f172a', padding: 14 }}>
          <Text style={{ color: '#94a3b8' }}>Low Stock Alerts</Text>
          <Text style={{ color: '#f8fafc', fontSize: 28, fontWeight: '700' }}>{query.data?.low_stock_count ?? 0}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}


