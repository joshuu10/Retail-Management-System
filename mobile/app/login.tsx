import * as SecureStore from 'expo-secure-store';
import { useRouter } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { mobileApi } from '@/lib/api';
import { useMobileStore } from '@/lib/store';
import { useState } from 'react';
import { SafeAreaView, Text, TextInput, TouchableOpacity, View } from 'react-native';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

type FormValues = z.infer<typeof schema>;

export default function LoginScreen() {
  const router = useRouter();
  const { setWorkspaces } = useMobileStore();
  const [error, setError] = useState<string | null>(null);
  const { setValue, handleSubmit, watch } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: 'owner@retailms.test', password: 'Password123!' },
  });

  async function onSubmit(values: FormValues) {
    try {
      setError(null);
      const auth = await mobileApi.login(values.email, values.password);
      await SecureStore.setItemAsync('auth_token', auth.token);
      const workspaces = await mobileApi.workspaces();
      setWorkspaces(workspaces);
      router.replace('/(tabs)');
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#020617', justifyContent: 'center', padding: 20 }}>
      <View style={{ borderRadius: 20, backgroundColor: '#0f172a', padding: 20, borderWidth: 1, borderColor: '#1e293b' }}>
        <Text style={{ color: '#e2e8f0', fontSize: 28, fontWeight: '700' }}>RetailOps Mobile</Text>
        <Text style={{ color: '#94a3b8', marginTop: 8 }}>Multi-workspace operations for shop, supermarket, and pharmacy.</Text>

        <TextInput value={watch('email')} onChangeText={(v) => setValue('email', v)} placeholder='Email' placeholderTextColor='#64748b' style={{ marginTop: 16, borderRadius: 12, borderColor: '#334155', borderWidth: 1, color: '#f8fafc', padding: 12 }} />
        <TextInput value={watch('password')} onChangeText={(v) => setValue('password', v)} placeholder='Password' secureTextEntry placeholderTextColor='#64748b' style={{ marginTop: 12, borderRadius: 12, borderColor: '#334155', borderWidth: 1, color: '#f8fafc', padding: 12 }} />

        {error && <Text style={{ color: '#ef4444', marginTop: 8 }}>{error}</Text>}

        <TouchableOpacity onPress={handleSubmit(onSubmit)} style={{ marginTop: 16, borderRadius: 12, backgroundColor: '#06b6d4', padding: 12 }}>
          <Text style={{ color: '#082f49', textAlign: 'center', fontWeight: '700' }}>Sign In</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}


