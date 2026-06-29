import { useState, useEffect } from 'react';
import { Menu, X, LayoutDashboard } from 'lucide-react';
import { ImageWithFallback } from '@/app/components/figma/ImageWithFallback';
import logoSrc from '@/imports/Logo.png';
import { useNavigate } from 'react-router';

const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'About Us', href: '#about-us' },
  { label: 'Services', href: '#services' },
  { label: 'Contact', href: '#contact' },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (href: string) => {
    const id = href.replace('#', '');
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMobileOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 bg-white transition-all duration-300 pt-1 ${
        scrolled ? 'shadow-[0_2px_24px_rgba(91,184,190,0.15)]' : 'border-b border-[rgba(91,184,190,0.2)]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex items-center justify-between h-[88px]">
          <a
            href="#home"
            onClick={(e) => { e.preventDefault(); scrollTo('#home'); }}
            className="flex items-center shrink-0"
          >
            <ImageWithFallback
              src={logoSrc}
              alt="H&S Cleaning Service LLC logo"
              className="h-20 w-auto object-contain"
            />
          </a>

          <nav className="hidden md:flex items-center gap-7">
            {navLinks.map((link) => (
              <button
                key={link.label}
                onClick={() => scrollTo(link.href)}
                className="text-[14px] font-semibold text-[#253C48]/70 hover:text-[#5BB8BE] transition-colors duration-200"
              >
                {link.label}
              </button>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={() => navigate('/admin')}
              className="flex items-center gap-1.5 text-[12px] font-bold text-[#7A9EA8] hover:text-[#5BB8BE] border border-[rgba(91,184,190,0.25)] hover:border-[#5BB8BE] px-3 py-2 rounded-full transition-all duration-200"
              title="Admin Dashboard"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              Admin
            </button>
            <button
              onClick={() => scrollTo('#contact')}
              className="bg-[#3DB568] hover:bg-[#34a05c] text-white text-[14px] font-bold px-6 py-2.5 rounded-full transition-all duration-200 shadow-sm hover:shadow-md"
            >
              Get a Free Estimate
            </button>
          </div>

          <button
            className="md:hidden p-2 text-[#253C48]"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-[rgba(91,184,190,0.2)] px-5 py-5 flex flex-col gap-1">
          {navLinks.map((link) => (
            <button
              key={link.label}
              onClick={() => scrollTo(link.href)}
              className="text-left text-[15px] font-semibold text-[#253C48]/75 hover:text-[#5BB8BE] py-2.5 transition-colors"
            >
              {link.label}
            </button>
          ))}
          <button
            onClick={() => scrollTo('#contact')}
            className="mt-3 bg-[#3DB568] text-white text-[14px] font-bold px-6 py-3 rounded-full"
          >
            Get a Free Estimate
          </button>
        </div>
      )}
    </header>
  );
}
