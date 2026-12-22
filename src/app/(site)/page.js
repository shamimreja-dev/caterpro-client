import { Categories, Featured, Hero, HowItWorks, PartnerCTA, Testimonials, WhyUs } from "@/components/HomeSections";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Featured />
      <HowItWorks />
      <Categories />
      <WhyUs />
      <Testimonials />
      <PartnerCTA />
    </>
  );
}