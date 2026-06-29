import { ImageWithFallback } from '@/app/components/figma/ImageWithFallback';
import logoSrc from '@/imports/Logo.png';

const locations = [
  'New London, CT',
  'Niantic, CT',
  'Clinton, CT',
  'Waterford, CT',
  'Chester, CT',
  'Higganum, CT',
  'Killingworth, CT',
  'Madison, CT',
  'Guilford, CT',
  'Branford, CT',
  'Ivoryton, CT',
  'East Lyme, CT',
  'Old Lyme, CT',
  'Lyme, CT',
  'Old Saybrook, CT',
  'Westbrook, CT',
  'Groton, CT',
];

const marqueeItems = [...locations, ...locations];

export function Footer() {
  return (
    <footer className="bg-[#253C48]">
      {/* Where We Work label */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="h-px flex-1 bg-white/10" />
          <p className="text-[11px] font-black uppercase tracking-widest text-white/40 whitespace-nowrap">
            Where We Work
          </p>
          <div className="h-px flex-1 bg-white/10" />
        </div>
      </div>

      {/* Marquee */}
      <div className="bg-[#1D303B] py-4 overflow-hidden">
        <style>{`
          @keyframes hs-scroll {
            from { transform: translateX(0); }
            to { transform: translateX(-50%); }
          }
          .hs-scroll-track {
            animation: hs-scroll 32s linear infinite;
            display: flex;
            width: max-content;
          }
          .hs-scroll-track:hover {
            animation-play-state: paused;
          }
        `}</style>
        <div className="overflow-hidden">
          <div className="hs-scroll-track">
            {marqueeItems.map((loc, i) => (
              <span key={i} className="flex items-center shrink-0">
                <span className="text-white/75 text-[13px] font-semibold px-5 whitespace-nowrap">
                  {loc}
                </span>
                <span className="text-[#5BB8BE] text-base leading-none shrink-0">•</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Main footer body */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10">
        <div className="grid md:grid-cols-[1fr_1fr_1fr] gap-8 mb-8">
          {/* Brand */}
          <div>
            <div className="bg-white/8 rounded-2xl p-4 inline-block mb-4">
              <ImageWithFallback
                src={logoSrc}
                alt="H&S Cleaning Service LLC"
                className="h-16 w-auto object-contain"
              />
            </div>
            <p className="text-[14px] text-white/50 leading-relaxed max-w-xs">
              A locally family-owned cleaning service bringing a sparkling clean to every home,
              Airbnb, and office across the Connecticut shoreline.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <div className="text-[11px] font-black uppercase tracking-widest text-white/35 mb-4">Quick Links</div>
            <ul className="space-y-2.5">
              {[
                { label: 'Home', href: '#home' },
                { label: 'About Us', href: '#about-us' },
                { label: 'Services', href: '#services' },
                { label: 'Contact', href: '#contact' },
              ].map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-[14px] text-white/55 hover:text-[#5BB8BE] transition-colors font-medium"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <div className="text-[11px] font-black uppercase tracking-widest text-white/35 mb-4">Contact</div>
            <div className="space-y-3 text-[14px]">
              <a href="tel:+18605746290" className="block text-white/55 hover:text-[#5BB8BE] transition-colors font-medium">
                (860)-574-6290
              </a>
              <a href="tel:+18605742593" className="block text-white/55 hover:text-[#5BB8BE] transition-colors font-medium">
                (860)-574-2593
              </a>
              <a href="mailto:h.s.cleaningservicesct@gmail.com" className="block text-white/55 hover:text-[#5BB8BE] transition-colors font-medium break-all leading-snug">
                h.s.cleaningservicesct@gmail.com
              </a>
              <a
                href="https://www.facebook.com/people/HS-Cleaning-Service-LLC/61576697658413/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#1877F2]/15 hover:bg-[#1877F2]/25 text-white/75 text-[13px] font-semibold px-4 py-2 rounded-full transition-colors mt-1"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
                Facebook
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 text-center">
          <p className="text-[12px] text-white/30">
            &copy; {new Date().getFullYear()} H&amp;S Cleaning Service LLC. All rights reserved. · Serving Connecticut with care.
          </p>
        </div>
      </div>
    </footer>
  );
}
