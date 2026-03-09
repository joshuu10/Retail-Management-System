import './globals.css';
import { AppProviders } from '@/components/providers/app-providers';

export const metadata = {
  title: 'Retail and Pharmacy Management System',
  description: 'Enterprise-grade multi-tenant platform for shop, supermarket, and pharmacy operations.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang='en' suppressHydrationWarning>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}


