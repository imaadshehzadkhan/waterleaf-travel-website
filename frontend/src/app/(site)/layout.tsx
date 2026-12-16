import seed from "@/data/seed.json";
import AgentTools from "@/components/site/AgentTools";
import Cursor from "@/components/site/Cursor";
import FloatingContact from "@/components/site/FloatingContact";
import Footer from "@/components/site/Footer";
import Navbar from "@/components/site/Navbar";
import Preloader from "@/components/site/Preloader";
import SmoothScroll from "@/components/site/SmoothScroll";
import { SITE_URL } from "@/lib/config";
import { SiteProvider } from "@/lib/site";

const s = seed.settings;
const jsonLd = {
  "@context": "https://schema.org",
  "@type": ["TravelAgency", "LocalBusiness", "Organization"],
  "@id": `${SITE_URL}/#business`,
  name: s.site_name,
  description: s.seo_home_description,
  slogan: s.tagline,
  url: SITE_URL,
  logo: `${SITE_URL}/images/logo.png`,
  image: `${SITE_URL}/images/dal-houseboat.jpg`,
  telephone: s.phone || undefined,
  email: s.email,
  address: { "@type": "PostalAddress", streetAddress: s.address || undefined, addressRegion: "Jammu & Kashmir", addressCountry: "IN" },
  areaServed: ["Kashmir", "Ladakh", "Jammu & Kashmir"],
  priceRange: "₹₹",
  openingHours: "Mo-Su 09:00-20:00",
  sameAs: [s.instagram, s.facebook, s.youtube].filter(Boolean),
};

const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: s.site_name,
  url: SITE_URL,
  inLanguage: "en-IN",
  publisher: { "@id": `${SITE_URL}/#business` },
};

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiteProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }} />
      <AgentTools />
      <Preloader />
      <SmoothScroll />
      <Cursor />
      <Navbar />
      <main>{children}</main>
      <Footer />
      <FloatingContact />
    </SiteProvider>
  );
}
