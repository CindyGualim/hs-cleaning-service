import { motion } from 'motion/react';
import { Facebook } from 'lucide-react';

const coreValues = [
  { label: 'Trust', desc: 'We earn your trust through consistent, reliable service every visit.' },
  { label: 'Thoroughness', desc: 'Every corner gets the attention it deserves — no shortcuts.' },
  { label: 'Care', desc: 'We treat your home with the same care we would our own.' },
];

const cities = [
  'New London, CT', 'Niantic, CT', 'Clinton, CT', 'Waterford, CT',
  'Chester, CT', 'Higganum, CT', 'Killingworth, CT', 'Madison, CT',
  'Guilford, CT', 'Branford, CT', 'Ivoryton, CT', 'East Lyme, CT',
  'Old Lyme, CT', 'Lyme, CT', 'Old Saybrook, CT', 'Westbrook, CT', 'Groton, CT',
];

function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full max-w-[240px] bg-[#F2F2F7] rounded-[32px] overflow-hidden border-[4px] border-[#1A1A1A] shadow-xl">
      <div className="bg-[#F2F2F7] flex items-center justify-between px-4 pt-2.5 pb-1">
        <span className="text-[10px] font-bold text-[#1A1A1A]">9:41</span>
        <div className="flex gap-1 items-center">
          <div className="flex gap-px">
            {[3, 5, 7, 9].map((h) => (
              <div key={h} className="w-1 rounded-sm bg-[#1A1A1A]" style={{ height: h }} />
            ))}
          </div>
          <div className="w-5 h-2.5 border border-[#1A1A1A]/40 rounded-sm ml-1">
            <div className="w-3/4 h-full bg-[#1A1A1A] rounded-[1px]" />
          </div>
        </div>
      </div>
      <div className="bg-[#F2F2F7] flex flex-col items-center pb-2 border-b border-[rgba(0,0,0,0.08)]">
        <div className="w-10 h-10 rounded-full bg-[#5BB8BE] flex items-center justify-center mb-1">
          <span className="text-white text-xs font-bold">H&amp;S</span>
        </div>
        <span className="text-[12px] font-bold text-[#1A1A1A]">H&amp;S Cleaning Service</span>
        <span className="text-[10px] text-[#8E8E93]">iMessage</span>
      </div>
      {children}
      <div className="bg-white px-3 pb-4 pt-2 flex items-center gap-2 border-t border-[rgba(0,0,0,0.07)]">
        <div className="flex-1 bg-[#F2F2F7] rounded-full px-3 py-1.5">
          <span className="text-[11px] text-[#8E8E93]">iMessage</span>
        </div>
        <div className="w-6 h-6 rounded-full bg-[#3DB568] flex items-center justify-center">
          <span className="text-white text-[10px] font-bold">↑</span>
        </div>
      </div>
    </div>
  );
}

export function CoreValuesSection() {
  return (
    <section id="about-us" className="py-20 bg-[#F2FAFB]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">

        {/* About Us */}
        <div className="grid lg:grid-cols-2 gap-12 items-start mb-20">
          {/* Cleaners photo */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="relative"
          >
            <div className="relative overflow-hidden rounded-3xl bg-[#EDF8F9] aspect-[4/3]">
              <img
                src="https://images.unsplash.com/photo-1771979788180-e59b6b6f100c?w=800&h=600&fit=crop&auto=format"
                alt="H&S Cleaning Service team members in uniform"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#253C48]/30 to-transparent" />
            </div>
            <div className="absolute -bottom-4 -right-4 w-24 h-24 rounded-2xl bg-[#5BB8BE]/15 -z-10" />
            <div className="absolute -top-4 -left-4 w-16 h-16 rounded-xl bg-[#3DB568]/12 -z-10" />
          </motion.div>

          {/* About text */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
          >
            <div className="inline-flex items-center gap-2 bg-[#5BB8BE]/12 text-[#3A9098] text-[11px] font-bold tracking-widest uppercase px-4 py-1.5 rounded-full mb-5">
              About Us
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-[#253C48] leading-tight mb-5">
              A local family,{' '}
              <span className="text-[#5BB8BE]">serving the shoreline.</span>
            </h2>
            <p className="text-[16px] text-[#253C48]/65 leading-relaxed mb-6">
              We are a locally family owned cleaning service offering reliable, personalized
              and affordable cleaning across the shoreline. Bringing a sparkling clean to
              every home, airbnb and office.
            </p>

            {/* City list */}
            <div className="mb-8">
              <p className="text-[11px] font-black uppercase tracking-widest text-[#253C48]/40 mb-3">Service Areas</p>
              <div className="flex flex-wrap gap-2">
                {cities.map((city) => (
                  <span
                    key={city}
                    className="text-[12px] font-semibold text-[#3A9098] bg-[#5BB8BE]/10 px-3 py-1 rounded-full border border-[#5BB8BE]/20"
                  >
                    {city}
                  </span>
                ))}
              </div>
            </div>

            {/* Core Values */}
            <div className="space-y-3">
              <h3 className="text-[13px] font-black uppercase tracking-widest text-[#253C48]/40 mb-3">Core Values</h3>
              {coreValues.map((v, i) => (
                <motion.div
                  key={v.label}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.4 }}
                  className="flex items-start gap-4 p-4 bg-white rounded-2xl border border-[rgba(91,184,190,0.15)] hover:border-[#5BB8BE]/40 hover:shadow-sm transition-all duration-200"
                >
                  <span className="text-xl shrink-0">✨</span>
                  <div>
                    <div className="text-[15px] font-bold text-[#253C48]">{v.label}</div>
                    <div className="text-[13px] text-[#253C48]/55 leading-snug mt-0.5">{v.desc}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Customer Testimonials */}
        <div>
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-[#5BB8BE]/12 text-[#3A9098] text-[11px] font-bold tracking-widest uppercase px-4 py-1.5 rounded-full mb-4">
              Customer Testimonials
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-[#253C48] mb-3">
              What our clients are <span className="text-[#5BB8BE]">saying.</span>
            </h2>
            <p className="text-[#7A9EA8] text-[15px] max-w-md mx-auto">
              Real messages from real clients — shared with permission.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0, duration: 0.5 }}
            >
              <PhoneFrame>
                <div className="bg-white px-3 py-4 min-h-[120px] flex flex-col gap-2">
                  <div className="text-center text-[10px] text-[#8E8E93] mb-1">Today</div>
                  <div className="flex justify-start">
                    <div className="bg-[#E5E5EA] rounded-2xl rounded-tl-sm px-3 py-2 max-w-[85%]">
                      <p className="text-[11.5px] text-[#1A1A1A] leading-snug">
                        My house looks absolutely amazing! Thank you so much 🤩✨
                      </p>
                    </div>
                  </div>
                  <div className="text-[10px] text-[#8E8E93] pl-1">Delivered</div>
                </div>
              </PhoneFrame>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="mt-0 sm:mt-8"
            >
              <PhoneFrame>
                <div className="bg-white px-3 py-4 min-h-[120px] flex flex-col gap-2">
                  <div className="text-center text-[10px] text-[#8E8E93] mb-1">Yesterday</div>
                  <div className="flex justify-start">
                    <div className="bg-[#E5E5EA] rounded-2xl rounded-tl-sm px-3 py-2 max-w-[85%]">
                      <p className="text-[11.5px] text-[#1A1A1A] leading-snug">
                        Just got home — this is incredible! The whole place is spotless 🙌
                      </p>
                    </div>
                  </div>
                  <div className="text-[10px] text-[#8E8E93] pl-1">Delivered</div>
                </div>
              </PhoneFrame>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <div className="w-full max-w-[240px] bg-white rounded-3xl overflow-hidden border border-[rgba(91,184,190,0.25)] shadow-lg p-6 flex flex-col items-center justify-center text-center gap-4 h-full min-h-[200px]">
                <div className="w-12 h-12 rounded-full bg-[#1877F2]/12 flex items-center justify-center">
                  <Facebook className="w-6 h-6 text-[#1877F2]" />
                </div>
                <div>
                  <p className="text-[13px] font-bold text-[#253C48] mb-1">See more reviews</p>
                  <p className="text-[12px] text-[#7A9EA8] leading-snug">Check out our Facebook page for more client messages</p>
                </div>
                <a
                  href="https://www.facebook.com/people/HS-Cleaning-Service-LLC/61576697658413/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#1877F2] text-white text-[12px] font-bold px-5 py-2 rounded-full hover:bg-[#1464d3] transition-colors"
                >
                  Visit Facebook
                </a>
              </div>
            </motion.div>
          </div>
        </div>

      </div>
    </section>
  );
}
