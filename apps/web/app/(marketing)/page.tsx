import { FeatureHighlights } from "@/components/landing/feature-highlights";
import { FinalCTA } from "@/components/landing/final-cta";
import { LandingFooter } from "@/components/landing/footer";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { LandingNavbar } from "@/components/landing/navbar";
import { RealTimeSection } from "@/components/landing/realtime-section";
import { RestaurantDiscovery } from "@/components/landing/restaurant-discovery";
import { RestaurantOwnerSection } from "@/components/landing/restaurant-owner-section";

export default function HomePage() {
  return (
    <>
      <LandingNavbar />
      <main>
        <Hero />
        <FeatureHighlights />
        <RestaurantDiscovery />
        <HowItWorks />
        <RestaurantOwnerSection />
        <RealTimeSection />
        <FinalCTA />
      </main>
      <LandingFooter />
    </>
  );
}
