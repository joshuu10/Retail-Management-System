import { mobileApi } from '@/lib/api';
import { useMobileStore } from '@/lib/store';
import { useQuery } from '@tanstack/react-query';
import { SafeAreaView, ScrollView, Text, View } from 'react-native';

export default function ReportsScreen() {
  const { workspace } = useMobileStore();
  const query = useQuery({
    queryKey: ['mobile-reports', workspace?.id],
    queryFn: () => mobileApi.reports(workspace!.id),
    enabled: !!workspace,
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#020617' }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }}>
        <Text style={{ color: '#f8fafc', fontSize: 24, fontWeight: '700' }}>Sales Summary</Text>
        {(query.data?.trend ?? []).slice(-12).map((item: any) => (
          <View key={item.day} style={{ borderRadius: 12, borderWidth: 1, borderColor: '#1e293b', backgroundColor: '#0f172a', padding: 12, flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: '#f8fafc' }}>{item.day}</Text>
            <Text style={{ color: '#22d3ee', fontWeight: '700' }}>${Number(item.revenue).toFixed(2)}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}


