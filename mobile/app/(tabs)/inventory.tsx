import { mobileApi } from '@/lib/api';
import { useMobileStore } from '@/lib/store';
import { useQuery } from '@tanstack/react-query';
import { SafeAreaView, ScrollView, Text, TextInput, View } from 'react-native';
import { useMemo, useState } from 'react';

export default function InventoryScreen() {
  const { workspace } = useMobileStore();
  const [search, setSearch] = useState('');
  const query = useQuery({
    queryKey: ['mobile-products', workspace?.id],
    queryFn: () => mobileApi.products(workspace!.id),
    enabled: !!workspace,
  });

  const rows = useMemo(() => {
    const data = query.data?.data ?? [];
    return search ? data.filter((item: any) => item.name.toLowerCase().includes(search.toLowerCase()) || item.sku.toLowerCase().includes(search.toLowerCase())) : data;
  }, [query.data, search]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#020617' }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }}>
        <Text style={{ color: '#f8fafc', fontSize: 24, fontWeight: '700' }}>Inventory Lookup</Text>
        <TextInput value={search} onChangeText={setSearch} placeholder='Search product or SKU...' placeholderTextColor='#64748b' style={{ borderRadius: 12, borderWidth: 1, borderColor: '#1e293b', color: '#f8fafc', padding: 12 }} />

        {rows.map((item: any) => (
          <View key={item.id} style={{ borderRadius: 12, borderWidth: 1, borderColor: '#1e293b', backgroundColor: '#0f172a', padding: 12 }}>
            <Text style={{ color: '#f8fafc', fontWeight: '700' }}>{item.name}</Text>
            <Text style={{ color: '#94a3b8' }}>{item.sku} • ${Number(item.price).toFixed(2)}</Text>
            {item.is_medicine && <Text style={{ color: '#f59e0b', marginTop: 4 }}>Medicine • Prescription: {item.prescription_required ? 'Required' : 'No'}</Text>}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}


