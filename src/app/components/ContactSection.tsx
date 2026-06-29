import { useRef, useState } from 'react';
import { Mail, Facebook } from 'lucide-react';
import { toast } from 'sonner';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import emailjs from '@emailjs/browser';
import { db } from '@/lib/firebase';

const EMAILJS_SERVICE_ID  = import.meta.env.VITE_EMAILJS_SERVICE_ID  as string;
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID as string;
const EMAILJS_PUBLIC_KEY  = import.meta.env.VITE_EMAILJS_PUBLIC_KEY  as string;

const EMPTY_FORM = { firstName: '', lastName: '', phone: '', email: '', city: '', message: '' };

export function ContactSection() {
  const [form,    setForm]    = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const honeypotRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Honeypot check — bots fill this hidden field, real users never see it
    if (honeypotRef.current?.value) return;

    setLoading(true);
    try {
      if (!db) {
        toast.error('Contact form not available yet. Please call or email us directly.');
        setLoading(false);
        return;
      }
      const lead = {
        name:      `${form.firstName} ${form.lastName}`.trim(),
        phone:     form.phone,
        email:     form.email,
        city:      form.city,
        message:   form.message,
        status:    'new' as const,
        createdAt: serverTimestamp(),
      };

      await addDoc(collection(db, 'leads'), lead);

      // Email notification is independent — failure does not affect the stored lead
      emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          from_name:  lead.name,
          from_email: form.email,
          phone:      form.phone,
          city:       form.city,
          message:    form.message,
        },
        EMAILJS_PUBLIC_KEY,
      ).catch(() => {/* silent — lead already saved */});

      toast.success("Message sent! We'll get back to you within 24 hours.");
      setForm(EMPTY_FORM);
    } catch {
      toast.error('Something went wrong. Please try again or call us directly.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="py-20 bg-[#F2FAFB]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-[#5BB8BE]/12 text-[#3A9098] text-[11px] font-bold tracking-widest uppercase px-4 py-1.5 rounded-full mb-4">
            Contact Us
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-[#253C48] mb-3">
            Get in <span className="text-[#5BB8BE]">Touch</span>
          </h2>
          <p className="text-[#7A9EA8] text-[15px]">
            Ready for a spotless home? Send us a message and we'll get back to you within 24 hours.
          </p>
        </div>

        <div className="grid lg:grid-cols-[1.4fr_1fr] gap-10 items-start">
          {/* Form */}
          <div className="bg-white rounded-3xl p-8 sm:p-10 shadow-[0_4px_40px_rgba(91,184,190,0.1)] border border-[rgba(91,184,190,0.12)]">
            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Honeypot — hidden from real users, bots fill it in */}
              <div style={{ position: 'absolute', left: '-9999px', opacity: 0, height: 0, overflow: 'hidden' }} aria-hidden="true">
                <input ref={honeypotRef} type="text" name="website" tabIndex={-1} autoComplete="off" />
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="firstName" className="block text-[13px] font-bold text-[#253C48]/70 mb-1.5">First Name</label>
                  <input id="firstName" name="firstName" value={form.firstName} onChange={handleChange} required placeholder="Jane"
                    className="w-full h-11 px-4 rounded-xl border border-[rgba(91,184,190,0.25)] bg-[#F2FAFB] text-[#253C48] text-[14px] focus:outline-none focus:border-[#5BB8BE] focus:ring-2 focus:ring-[#5BB8BE]/20 transition-all placeholder:text-[#253C48]/30" />
                </div>
                <div>
                  <label htmlFor="lastName" className="block text-[13px] font-bold text-[#253C48]/70 mb-1.5">Last Name</label>
                  <input id="lastName" name="lastName" value={form.lastName} onChange={handleChange} required placeholder="Smith"
                    className="w-full h-11 px-4 rounded-xl border border-[rgba(91,184,190,0.25)] bg-[#F2FAFB] text-[#253C48] text-[14px] focus:outline-none focus:border-[#5BB8BE] focus:ring-2 focus:ring-[#5BB8BE]/20 transition-all placeholder:text-[#253C48]/30" />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="phone" className="block text-[13px] font-bold text-[#253C48]/70 mb-1.5">Phone</label>
                  <input id="phone" name="phone" type="tel" value={form.phone} onChange={handleChange} required placeholder="(860) 000-0000"
                    className="w-full h-11 px-4 rounded-xl border border-[rgba(91,184,190,0.25)] bg-[#F2FAFB] text-[#253C48] text-[14px] focus:outline-none focus:border-[#5BB8BE] focus:ring-2 focus:ring-[#5BB8BE]/20 transition-all placeholder:text-[#253C48]/30" />
                </div>
                <div>
                  <label htmlFor="email" className="block text-[13px] font-bold text-[#253C48]/70 mb-1.5">Email</label>
                  <input id="email" name="email" type="email" value={form.email} onChange={handleChange} required placeholder="jane@email.com"
                    className="w-full h-11 px-4 rounded-xl border border-[rgba(91,184,190,0.25)] bg-[#F2FAFB] text-[#253C48] text-[14px] focus:outline-none focus:border-[#5BB8BE] focus:ring-2 focus:ring-[#5BB8BE]/20 transition-all placeholder:text-[#253C48]/30" />
                </div>
              </div>

              <div>
                <label htmlFor="city" className="block text-[13px] font-bold text-[#253C48]/70 mb-1.5">City</label>
                <input id="city" name="city" value={form.city} onChange={handleChange} required placeholder="New London, Niantic, Clinton..."
                  className="w-full h-11 px-4 rounded-xl border border-[rgba(91,184,190,0.25)] bg-[#F2FAFB] text-[#253C48] text-[14px] focus:outline-none focus:border-[#5BB8BE] focus:ring-2 focus:ring-[#5BB8BE]/20 transition-all placeholder:text-[#253C48]/30" />
              </div>

              <div>
                <label htmlFor="message" className="block text-[13px] font-bold text-[#253C48]/70 mb-1.5">Message</label>
                <textarea id="message" name="message" value={form.message} onChange={handleChange} rows={4}
                  placeholder="Tell us about your cleaning needs..."
                  className="w-full px-4 py-3 rounded-xl border border-[rgba(91,184,190,0.25)] bg-[#F2FAFB] text-[#253C48] text-[14px] focus:outline-none focus:border-[#5BB8BE] focus:ring-2 focus:ring-[#5BB8BE]/20 transition-all resize-none placeholder:text-[#253C48]/30" />
              </div>

              <button type="submit" disabled={loading}
                className="w-full bg-[#3DB568] hover:bg-[#34a05c] disabled:opacity-60 text-white font-black text-[16px] py-4 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md tracking-wide">
                {loading ? 'Sending...' : 'Send!'}
              </button>
            </form>
          </div>

          {/* Contact info */}
          <div className="space-y-4">
            <a href="mailto:h.s.cleaningservicesct@gmail.com"
              className="flex items-center gap-4 bg-white p-5 rounded-2xl border border-[rgba(91,184,190,0.18)] hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group">
              <div className="w-11 h-11 rounded-xl bg-[#5BB8BE]/12 flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5 text-[#5BB8BE]" />
              </div>
              <div>
                <div className="text-[11px] font-black uppercase tracking-wider text-[#253C48]/40 mb-0.5">Email</div>
                <div className="text-[13px] font-bold text-[#253C48] break-all leading-snug">h.s.cleaningservicesct@gmail.com</div>
              </div>
            </a>

            <a href="https://www.facebook.com/people/HS-Cleaning-Service-LLC/61576697658413/"
              target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-4 bg-white p-5 rounded-2xl border border-[rgba(91,184,190,0.18)] hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group">
              <div className="w-11 h-11 rounded-xl bg-[#1877F2]/10 flex items-center justify-center shrink-0">
                <Facebook className="w-5 h-5 text-[#1877F2]" />
              </div>
              <div>
                <div className="text-[11px] font-black uppercase tracking-wider text-[#253C48]/40 mb-0.5">Facebook</div>
                <div className="text-[13px] font-bold text-[#253C48]">@H&amp;S Cleaning Services</div>
              </div>
            </a>

            <div className="flex gap-4 bg-white p-5 rounded-2xl border border-[rgba(91,184,190,0.18)]">
              <div className="w-11 h-11 rounded-xl bg-[#5BB8BE]/12 flex items-center justify-center shrink-0">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5BB8BE" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </div>
              <div>
                <div className="text-[11px] font-black uppercase tracking-wider text-[#253C48]/40 mb-1">Phone</div>
                <a href="tel:+18605746290" className="block text-[13px] font-bold text-[#253C48] hover:text-[#5BB8BE] transition-colors">(860)-574-6290</a>
                <a href="tel:+18605742593" className="block text-[13px] font-bold text-[#253C48] hover:text-[#5BB8BE] transition-colors mt-0.5">(860)-574-2593</a>
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#EDF8F9] to-[#E8F9F1] p-6 rounded-2xl border border-[rgba(91,184,190,0.18)] text-center">
              <p className="text-[14px] font-semibold text-[#253C48]/70 leading-relaxed">
                We respond to all inquiries within{' '}
                <span className="text-[#3DB568] font-black">24 hours</span>.<br />
                Free estimates, always.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
