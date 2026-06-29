import { Toaster } from '../components/ui/sonner';
import { Header } from '../components/Header';
import { HeroSection } from '../components/HeroSection';
import { GallerySection } from '../components/GallerySection';
import { CoreValuesSection } from '../components/CoreValuesSection';
import { ServicesSection } from '../components/ServicesSection';
import { ContactSection } from '../components/ContactSection';
import { Footer } from '../components/Footer';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection />
        <GallerySection />
        <CoreValuesSection />
        <ServicesSection />
        <ContactSection />
      </main>
      <Footer />
      <Toaster />
    </div>
  );
}
