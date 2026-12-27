import { Demo } from "@/components/demo";
import { Header } from "@/components/header";
import { Benefits, Faq, FinalCta, Footer, Hero, HowItWorks, Plans } from "@/components/sections";

export default function Home() {
  return (
    <div className="min-h-screen bg-cream font-sans text-ink antialiased">
      <Header />
      <main>
        <Hero />
        <Benefits />
        <HowItWorks />
        <Demo />
        <Plans />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
