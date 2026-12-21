import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ClassTraK — PrimeSource Technologies',
  description: 'Track Your Class. Track Your CA. Track Your Success.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-[#F5F7FA]">
        {children}
      </body>
    </html>
  );
}
