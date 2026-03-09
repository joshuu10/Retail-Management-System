import { mobileApi } from '@/lib/api';
import { enqueueAction } from '@/lib/offline-queue';
import { useMobileStore } from '@/lib/store';
import { SafeAreaView, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useState } from 'react';

export default function ActionsScreen() {
  const { workspace } = useMobileStore();
  const [status, setStatus] = useState('');
  const [supplier, setSupplier] = useState({ name: '', email: '', phone: '' });
  const [purchase, setPurchase] = useState({
    branch_id: '1',
    product_id: '',
    quantity: '1',
    unit_cost: '0',
    tax_rate: '0',
  });
  const [employee, setEmployee] = useState({
    employee_number: '',
    name: '',
    role_title: '',
    branch_id: '1',
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#020617' }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <Text style={{ color: '#f8fafc', fontSize: 24, fontWeight: '700' }}>Quick Actions</Text>
        <Text style={{ color: '#94a3b8' }}>Create operational records directly from mobile.</Text>
        {status ? (
          <View style={{ borderRadius: 10, backgroundColor: '#1e293b', padding: 10 }}>
            <Text style={{ color: '#e2e8f0' }}>{status}</Text>
          </View>
        ) : null}

        <View style={{ borderRadius: 12, borderWidth: 1, borderColor: '#1e293b', backgroundColor: '#0f172a', padding: 12 }}>
          <Text style={{ color: '#f8fafc', fontSize: 16, fontWeight: '700' }}>Create Supplier</Text>
          <Field value={supplier.name} onChangeText={(v) => setSupplier((p) => ({ ...p, name: v }))} placeholder='Supplier name' />
          <Field value={supplier.email} onChangeText={(v) => setSupplier((p) => ({ ...p, email: v }))} placeholder='Email (optional)' />
          <Field value={supplier.phone} onChangeText={(v) => setSupplier((p) => ({ ...p, phone: v }))} placeholder='Phone (optional)' />
          <ActionButton
            label='Save Supplier'
            onPress={async () => {
              if (!workspace || !supplier.name.trim()) return;
              await submitOrQueue(
                () => mobileApi.createSupplier(workspace.id, supplier),
                { path: '/suppliers', method: 'POST', workspaceId: workspace.id, body: supplier },
                'Supplier saved',
                'Supplier queued offline'
              );
              setSupplier({ name: '', email: '', phone: '' });
            }}
          />
        </View>

        <View style={{ borderRadius: 12, borderWidth: 1, borderColor: '#1e293b', backgroundColor: '#0f172a', padding: 12 }}>
          <Text style={{ color: '#f8fafc', fontSize: 16, fontWeight: '700' }}>Receive Purchase</Text>
          <Field value={purchase.branch_id} onChangeText={(v) => setPurchase((p) => ({ ...p, branch_id: v }))} placeholder='Branch ID' />
          <Field value={purchase.product_id} onChangeText={(v) => setPurchase((p) => ({ ...p, product_id: v }))} placeholder='Product ID' />
          <Field value={purchase.quantity} onChangeText={(v) => setPurchase((p) => ({ ...p, quantity: v }))} placeholder='Quantity' />
          <Field value={purchase.unit_cost} onChangeText={(v) => setPurchase((p) => ({ ...p, unit_cost: v }))} placeholder='Unit cost' />
          <Field value={purchase.tax_rate} onChangeText={(v) => setPurchase((p) => ({ ...p, tax_rate: v }))} placeholder='Tax %' />
          <ActionButton
            label='Receive Stock'
            onPress={async () => {
              if (!workspace || !purchase.product_id) return;
              const payload = {
                branch_id: Number(purchase.branch_id),
                items: [
                  {
                    product_id: Number(purchase.product_id),
                    quantity: Number(purchase.quantity),
                    unit_cost: Number(purchase.unit_cost),
                    tax_rate: Number(purchase.tax_rate),
                  },
                ],
              };
              await submitOrQueue(
                () => mobileApi.createPurchase(workspace.id, payload),
                { path: '/purchases', method: 'POST', workspaceId: workspace.id, body: payload },
                'Purchase received',
                'Purchase queued offline'
              );
              setPurchase((p) => ({ ...p, product_id: '', quantity: '1', unit_cost: '0', tax_rate: '0' }));
            }}
          />
        </View>

        <View style={{ borderRadius: 12, borderWidth: 1, borderColor: '#1e293b', backgroundColor: '#0f172a', padding: 12 }}>
          <Text style={{ color: '#f8fafc', fontSize: 16, fontWeight: '700' }}>Add Employee</Text>
          <Field value={employee.employee_number} onChangeText={(v) => setEmployee((p) => ({ ...p, employee_number: v }))} placeholder='Employee number' />
          <Field value={employee.name} onChangeText={(v) => setEmployee((p) => ({ ...p, name: v }))} placeholder='Full name' />
          <Field value={employee.role_title} onChangeText={(v) => setEmployee((p) => ({ ...p, role_title: v }))} placeholder='Role title' />
          <Field value={employee.branch_id} onChangeText={(v) => setEmployee((p) => ({ ...p, branch_id: v }))} placeholder='Branch ID' />
          <ActionButton
            label='Create Employee'
            onPress={async () => {
              if (!workspace || !employee.name.trim() || !employee.employee_number.trim()) return;
              const payload = {
                employee_number: employee.employee_number,
                name: employee.name,
                role_title: employee.role_title || null,
                branch_id: Number(employee.branch_id),
              };
              await submitOrQueue(
                () => mobileApi.createEmployee(workspace.id, payload),
                { path: '/personnel/employees', method: 'POST', workspaceId: workspace.id, body: payload },
                'Employee created',
                'Employee create queued offline'
              );
              setEmployee((p) => ({ ...p, employee_number: '', name: '', role_title: '' }));
            }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );

  async function submitOrQueue(
    onlineAction: () => Promise<unknown>,
    queuedAction: { path: string; method: 'POST'; workspaceId: number; body?: unknown },
    successMessage: string,
    offlineMessage: string
  ) {
    try {
      await onlineAction();
      setStatus(successMessage);
    } catch {
      await enqueueAction(queuedAction);
      setStatus(offlineMessage);
    }
  }
}

function Field(props: { value: string; onChangeText: (value: string) => void; placeholder: string }) {
  return (
    <TextInput
      value={props.value}
      onChangeText={props.onChangeText}
      placeholder={props.placeholder}
      placeholderTextColor='#64748b'
      style={{ marginTop: 8, borderRadius: 10, borderColor: '#334155', borderWidth: 1, color: '#f8fafc', padding: 10 }}
    />
  );
}

function ActionButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={{ marginTop: 10, borderRadius: 10, backgroundColor: '#06b6d4', padding: 10 }}>
      <Text style={{ color: '#082f49', textAlign: 'center', fontWeight: '700' }}>{label}</Text>
    </TouchableOpacity>
  );
}
