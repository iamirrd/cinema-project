import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Cinema',
  description: 'Cinema booking system',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
