import { Card } from '@/components/ui/card';

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <Card className='flex min-h-52 flex-col items-center justify-center text-center'>
      <h3 className='text-lg font-semibold'>{title}</h3>
      <p className='mt-2 max-w-md text-sm text-[hsl(var(--muted-foreground))]'>{body}</p>
    </Card>
  );
}


