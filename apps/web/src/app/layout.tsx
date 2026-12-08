import type { Metadata, Viewport } from 'next';
import { Public_Sans, Source_Serif_4 } from 'next/font/google';
import { getProfile } from '@/lib/data';
import './globals.css';

const serif = Source_Serif_4({
  variable: '--font-source-serif',
  subsets: ['latin'],
  axes: ['opsz'],
  style: ['normal', 'italic'],
  display: 'swap',
});

const sans = Public_Sans({
  variable: '--font-public-sans',
  subsets: ['latin'],
  display: 'swap',
});

const SITE_URL = process.env.SITE_URL ?? 'http://localhost:3000';
const title = 'Dr Md. Iquebal Hossain — groundwater and managed aquifer recharge';
const description =
  'Civil engineer specialising in groundwater and irrigation. Thirty-one years at BMDA, PhD on managed aquifer recharge in the Barind Tract, now Head of Civil Engineering at Prime University, Dhaka.';

export async function generateMetadata(): Promise<Metadata> {
  const { profile, portraits } = await getProfile();
  const share = portraits.formal;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s — ${profile.shortName}` },
    description,
    authors: [{ name: profile.name }],
    keywords: ['managed aquifer recharge', 'groundwater', 'Barind Tract', 'irrigation', 'IWRM', 'BMDA', 'Bangladesh', 'civil engineering'],
    openGraph: {
      type: 'profile',
      title,
      description,
      url: '/',
      images: [{ url: share.src, width: share.width, height: share.height, alt: share.alt }],
    },
    twitter: { card: 'summary', title, description },
    alternates: { canonical: '/' },
  };
}

export const viewport: Viewport = {
  themeColor: '#f2f5f1',
};


export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} antialiased`}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-surface focus:px-4 focus:py-2 focus:font-sans focus:text-sm"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
