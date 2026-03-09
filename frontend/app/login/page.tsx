'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { apiClient } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const { setToken, setWorkspaces } = useAuthStore();
  const { register, handleSubmit, formState: { errors, isSubmitting }, setError } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: 'owner@retailms.test', password: 'Password123!' },
  });

  async function onSubmit(values: FormValues) {
    try {
      const auth = await apiClient.login(values.email, values.password);
      setToken(auth.token);
      const workspaces = await apiClient.workspaces(auth.token);
      setWorkspaces(workspaces);
      router.push('/dashboard');
    } catch (error) {
      setError('root', { message: (error as Error).message });
    }
  }

  return (
    <main className='flex min-h-screen items-center justify-center p-4'>
      <Card className='w-full max-w-md rounded-3xl p-8'>
        <p className='text-xs font-semibold uppercase tracking-[0.2em] text-[hsl(var(--muted-foreground))]'>Enterprise RetailOps</p>
        <h1 className='mt-2 text-3xl font-bold'>Welcome back</h1>
        <p className='mt-2 text-sm text-[hsl(var(--muted-foreground))]'>Manage multiple workspaces across shop, supermarket, and pharmacy operations.</p>

        <form onSubmit={handleSubmit(onSubmit)} className='mt-6 space-y-4'>
          <div>
            <label className='mb-1 block text-sm font-medium'>Email</label>
            <Input type='email' {...register('email')} />
            {errors.email && <p className='mt-1 text-xs text-red-500'>{errors.email.message}</p>}
          </div>
          <div>
            <label className='mb-1 block text-sm font-medium'>Password</label>
            <Input type='password' {...register('password')} />
            {errors.password && <p className='mt-1 text-xs text-red-500'>{errors.password.message}</p>}
          </div>

          {errors.root && <p className='text-sm text-red-500'>{errors.root.message}</p>}

          <Button type='submit' className='w-full' disabled={isSubmitting}>{isSubmitting ? 'Signing in...' : 'Sign in'}</Button>
        </form>
      </Card>
    </main>
  );
}


