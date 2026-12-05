import type { Metadata, Viewport } from 'next';
import { Newsreader, Schibsted_Grotesk } from 'next/font/google';
import { profile } from '@iqh/content';
import { SmoothScroll } from '@/components/SmoothScroll';
import './globals.css';

const newsreader = Newsreader({
  variable: '--font-newsreader',
  subsets: ['latin'],
  axes: ['opsz'],
  style: ['normal', 'italic'],
  display: 'swap',
});

const schibsted = Schibsted_Grotesk({
  variable: '--font-schibsted',
  subsets: ['latin'],
  display: 'swap',
});

const SITE_URL = process.env.SITE_URL ?? 'http://localhost:3000';
const title = 'Dr Md. Iquebal Hossain — groundwater and managed aquifer recharge';
const description =
  'Civil engineer specialising in groundwater and irrigation. Thirty-one years at BMDA, PhD on managed aquifer recharge in the Barind Tract, now Head of Civil Engineering at Prime University, Dhaka.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: '%s — Dr Md. Iquebal Hossain' },
  description,
  authors: [{ name: profile.name }],
  keywords: ['managed aquifer recharge', 'groundwater', 'Barind Tract', 'irrigation', 'IWRM', 'BMDA', 'Bangladesh', 'civil engineering'],
  openGraph: {
    type: 'profile',
    title,
    description,
    url: '/',
    images: [{ url: '/photos/portrait-formal.jpg', width: 1098, height: 1288, alt: 'Dr Md. Iquebal Hossain' }],
  },
  twitter: { card: 'summary', title, description },
  alternates: { canonical: '/' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#eef0ea' },
    { media: '(prefers-color-scheme: dark)', color: '#10242b' },
  ],
};

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Md. Iquebal Hossain',
  honorificSuffix: 'PhD',
  jobTitle: 'Assistant Professor and Head, Department of Civil Engineering',
  worksFor: { '@type': 'CollegeOrUniversity', name: 'Prime University', address: 'Dhaka, Bangladesh' },
  alumniOf: [
    { '@type': 'CollegeOrUniversity', name: 'Rajshahi University of Engineering & Technology' },
    { '@type': 'CollegeOrUniversity', name: 'Bangladesh Agricultural University' },
  ],
  knowsAbout: profile.interests,
  sameAs: profile.links.map((l) => l.href),
  image: `${SITE_URL}/photos/portrait-formal.jpg`,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${newsreader.variable} ${schibsted.variable} antialiased`}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-surface focus:px-4 focus:py-2 focus:font-sans focus:text-sm"
        >
          Skip to content
        </a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, '\\u003c') }} />
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
