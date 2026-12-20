import { getPublishedTours, getSiteSettings } from "@/lib/data/repository";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileStickyBar } from "@/components/layout/mobile-sticky-bar";
import { FloatingWhatsApp } from "@/components/layout/floating-whatsapp";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, tours] = await Promise.all([
    getSiteSettings(),
    getPublishedTours(),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader settings={settings} />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} tours={tours} />
      <FloatingWhatsApp settings={settings} />
      <MobileStickyBar settings={settings} />
    </div>
  );
}
