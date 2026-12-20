import Link from "next/link";
import { Compass, Home, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/layout/page-hero";

export default function NotFound() {
  return (
    <div>
      <PageHero
        eyebrow="404 · Route Not Found"
        title="This road doesn't exist on our map"
        subtitle="The page you requested may have moved or been updated. Explore our fleet, South India tour packages, or request a quote directly."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "404" }]}
      />

      <div className="py-12 px-4">
        <div className="mx-auto max-w-lg text-center space-y-6 rounded-3xl border border-border bg-card p-8 sm:p-10 shadow-md">
          <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Compass className="h-7 w-7" />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button asChild variant="default">
              <Link href="/">
                <Home className="h-4 w-4" />
                Back Home
              </Link>
            </Button>
            <Button asChild variant="accent">
              <Link href="/book">Get a Quote</Link>
            </Button>
            <Button asChild variant="outline">
              <a href="tel:+917090992311">
                <Phone className="h-4 w-4" />
                Call 7090992311
              </a>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
