import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/auth-context';

export const metadata: Metadata = {
  title: 'FONS | Shivam — YouTube Video Editor Portfolio',
  description:
    'A Netflix-style cinematic portfolio website for YouTube video editor Shivam. Showcasing documentaries, retention-optimized edits, talking heads, and viral shorts.',
  openGraph: {
    title: 'FONS | Shivam — YouTube Video Editor Portfolio',
    description:
      'A Netflix-style cinematic portfolio website for YouTube video editor Shivam. High-retention editing, sound design, and motion graphics.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-[#141414] text-white antialiased selection:bg-[#008CFF] selection:text-white" suppressHydrationWarning>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
