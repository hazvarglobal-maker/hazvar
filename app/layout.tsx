import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'HAZVAR Projects — Skills. Ideas. Innovation.',
  description:
    'HAZVAR Projects brings together students, fresh graduates, and professionals to collaborate on innovative project-based work across 21+ technical domains. Join our network or submit your project today.',
  keywords: [
    'HAZVAR Projects', 'project development', 'Pakistan', 'engineering projects',
    'software development', 'AI ML projects', 'freelance team', 'student projects',
    'FYP support', 'innovation hub',
  ],
  authors: [{ name: 'HAZVAR Projects' }],
  creator: 'HAZVAR Projects',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXT_PUBLIC_SITE_URL || 'https://hazvar.vercel.app',
    siteName: 'HAZVAR Projects',
    title: 'HAZVAR Projects — Skills. Ideas. Innovation.',
    description:
      'Join our network of skilled professionals or submit your project. HAZVAR Projects connects talent with opportunity across 21+ technical domains.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'HAZVAR Projects — Skills. Ideas. Innovation.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'HAZVAR Projects — Skills. Ideas. Innovation.',
    description: 'Connect. Collaborate. Build. 21+ domains, real projects, real impact.',
    images: ['/og-image.png'],
  },
  robots: { index: true, follow: true },
  icons: {
    icon: '/favicon.svg',
    apple: '/apple-touch-icon.png',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Outfit:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-navy-900 text-white antialiased">
        {children}
      </body>
    </html>
  );
}
