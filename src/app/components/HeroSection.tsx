import { Phone, Mail, Facebook } from 'lucide-react';
import { ImageWithFallback } from '@/app/components/figma/ImageWithFallback';
import logoSrc from '@/imports/Logo.png';

export function HeroSection() {
  const scrollToContact = () => {
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="home" className="relative pt-[88px] min-h-screen flex items-center overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1800&h=1100&fit=crop&auto=format"
          alt="Spotless clean home interior"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/85 to-white/40" />
        <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-white/10" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 py-20 w-full">
        <div className="grid lg:grid-cols-[1fr_auto] gap-10 items-center max-w-5xl">
          {/* Left: text + contacts */}
          <div>
            <h1 className="text-[2.7rem] sm:text-5xl lg:text-[3.4rem] font-black text-[#253C48] leading-[1.1] tracking-tight mb-8">
              A sparkling clean home is just{' '}
              <span className="text-[#5BB8BE]">one click away.</span>
            </h1>

            <button
              onClick={scrollToContact}
              className="bg-[#3DB568] hover:bg-[#34a05c] text-white font-bold text-[15px] px-9 py-4 rounded-full transition-all duration-200 shadow-lg hover:shadow-[0_8px_28px_rgba(61,181,104,0.38)] mb-10 active:scale-[0.98]"
            >
              Get a Free Estimate
            </button>

            {/* Contact info */}
            <div className="flex flex-col gap-3">
              <a href="tel:+18605746290" className="flex items-center gap-3 group w-fit">
                <div className="w-8 h-8 rounded-full bg-[#5BB8BE]/15 flex items-center justify-center shrink-0">
                  <Phone className="w-3.5 h-3.5 text-[#5BB8BE]" />
                </div>
                <span className="text-[15px] font-semibold text-[#253C48] group-hover:text-[#5BB8BE] transition-colors">
                  (860)-574-6290
                </span>
              </a>
              <a href="tel:+18605742593" className="flex items-center gap-3 group w-fit">
                <div className="w-8 h-8 rounded-full bg-[#5BB8BE]/15 flex items-center justify-center shrink-0">
                  <Phone className="w-3.5 h-3.5 text-[#5BB8BE]" />
                </div>
                <span className="text-[15px] font-semibold text-[#253C48] group-hover:text-[#5BB8BE] transition-colors">
                  (860)-574-2593
                </span>
              </a>
              <a
                href="https://www.facebook.com/people/HS-Cleaning-Service-LLC/61576697658413/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 group w-fit"
              >
                <div className="w-8 h-8 rounded-full bg-[#1877F2]/12 flex items-center justify-center shrink-0">
                  <Facebook className="w-3.5 h-3.5 text-[#1877F2]" />
                </div>
                <span className="text-[15px] font-semibold text-[#253C48] group-hover:text-[#1877F2] transition-colors">
                  @H&amp;S Cleaning Services
                </span>
              </a>
              <a href="mailto:h.s.cleaningservicesct@gmail.com" className="flex items-center gap-3 group w-fit">
                <div className="w-8 h-8 rounded-full bg-[#3DB568]/12 flex items-center justify-center shrink-0">
                  <Mail className="w-3.5 h-3.5 text-[#3DB568]" />
                </div>
                <span className="text-[15px] font-semibold text-[#253C48] group-hover:text-[#3DB568] transition-colors">
                  h.s.cleaningservicesct@gmail.com
                </span>
              </a>
            </div>
          </div>

          {/* Right: large logo */}
          <div className="hidden lg:flex items-center justify-center shrink-0">
            <ImageWithFallback
              src={logoSrc}
              alt="H&S Cleaning Service LLC"
              className="w-64 h-64 object-contain drop-shadow-lg"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
