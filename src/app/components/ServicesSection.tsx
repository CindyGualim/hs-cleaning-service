import { motion } from 'motion/react';
import { Home, Sparkles, PackageOpen } from 'lucide-react';

const services = [
  {
    icon: Home,
    color: '#5BB8BE',
    bg: '#EDF8F9',
    title: 'Regular Cleaning',
    description: 'Basic maintenance cleaning for homes or offices. Ideal for weekly or bi-weekly upkeep.',
  },
  {
    icon: Sparkles,
    color: '#3DB568',
    bg: '#EDF9F3',
    title: 'Deep Cleaning',
    description: 'A thorough, detailed cleaning that targets hidden dirt and buildup. Perfect for first-time cleanings or seasonal refresh.',
    featured: true,
  },
  {
    icon: PackageOpen,
    color: '#5BB8BE',
    bg: '#EDF8F9',
    title: 'Move In/Out Cleaning',
    description: 'Complete top-to-bottom cleaning for empty homes before or after moving. Helps ensure the place is spotless.',
  },
];

export function ServicesSection() {
  return (
    <section id="services" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-[#5BB8BE]/12 text-[#3A9098] text-[11px] font-bold tracking-widest uppercase px-4 py-1.5 rounded-full mb-4">
            Featured Services
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-[#253C48] mb-3">
            What We <span className="text-[#5BB8BE]">Offer</span>
          </h2>
          <p className="text-[#7A9EA8] text-[15px]">Tailored cleaning solutions for every need</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-10">
          {services.map((service, i) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className={`relative rounded-3xl p-7 border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                service.featured
                  ? 'bg-[#253C48] border-[#253C48] text-white'
                  : 'bg-white border-[rgba(91,184,190,0.2)] hover:border-[#5BB8BE]/50'
              }`}
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5"
                style={{ backgroundColor: service.featured ? 'rgba(255,255,255,0.12)' : service.bg }}
              >
                <service.icon
                  className="w-6 h-6"
                  style={{ color: service.featured ? '#5BB8BE' : service.color }}
                />
              </div>
              <h3
                className={`text-[18px] font-black mb-3 ${
                  service.featured ? 'text-white' : 'text-[#253C48]'
                }`}
              >
                {service.title}
              </h3>
              <p
                className={`text-[14px] leading-relaxed ${
                  service.featured ? 'text-white/70' : 'text-[#253C48]/60'
                }`}
              >
                {service.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Schedule note */}
        <div className="text-center mb-8">
          <p className="text-[14px] text-[#7A9EA8] font-medium">
            <span className="font-bold text-[#253C48]">Schedule:</span>{' '}
            Weekly, bi-weekly, monthly, or one-time &bull; Flexible hours, reliable service
          </p>
        </div>

        <div className="flex justify-center">
          <motion.button
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
            className="bg-[#3DB568] hover:bg-[#34a05c] text-white font-bold text-[15px] px-10 py-4 rounded-full transition-all duration-200 shadow-lg hover:shadow-[0_8px_28px_rgba(61,181,104,0.35)]"
          >
            Get a Free Estimate
          </motion.button>
        </div>
      </div>
    </section>
  );
}
