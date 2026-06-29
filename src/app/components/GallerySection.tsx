import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { collection, getDocs, orderBy, limit, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';

interface Photo { url: string; alt: string; }

const STATIC_PHOTOS: Photo[] = [
  { url: 'https://images.unsplash.com/photo-1628744876497-eb30460be9f6?w=700&h=520&fit=crop&auto=format', alt: 'Bright clean living room with white sofa' },
  { url: 'https://images.unsplash.com/photo-1665507279638-5b48073c637b?w=600&h=440&fit=crop&auto=format', alt: 'Spotless white kitchen cabinets' },
  { url: 'https://images.unsplash.com/photo-1682888813913-e13f18692019?w=600&h=440&fit=crop&auto=format', alt: 'Clean kitchen with marble island' },
  { url: 'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=600&h=440&fit=crop&auto=format', alt: 'Tidy bright living room' },
  { url: 'https://images.unsplash.com/photo-1567003368278-832f74ae453c?w=600&h=440&fit=crop&auto=format', alt: 'Clean gray shower' },
];

const whyItems = [
  'Reliable and trusted cleaning team',
  'Flexible scheduling: weekly, bi-weekly, or occasional',
  'Affordable and efficient services',
];

export function GallerySection() {
  const [photos, setPhotos] = useState<Photo[]>(STATIC_PHOTOS);

  useEffect(() => {
    if (!db) return;
    getDocs(query(collection(db, 'gallery'), orderBy('createdAt', 'desc'), limit(5)))
      .then(snap => {
        if (!snap.empty) {
          setPhotos(snap.docs.map(d => ({ url: d.data().url as string, alt: d.data().alt as string })));
        }
      })
      .catch(() => {/* keep static fallback */});
  }, []);

  return (
    <section id="gallery" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-black text-[#253C48] mb-3">
            Our <span className="text-[#5BB8BE]">Work</span>
          </h2>
          <p className="text-[#7A9EA8] text-[15px]">A look at the spaces we transform</p>
        </div>

        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-10 items-start">
          {/* Photo grid */}
          <div className="grid grid-cols-3 grid-rows-2 gap-3 h-[360px] sm:h-[420px]">
            {/* Big left cell */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="col-span-1 row-span-2 relative overflow-hidden rounded-2xl bg-[#EDF8F9] group"
            >
              {photos[0] && (
                <img src={photos[0].url} alt={photos[0].alt}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              )}
            </motion.div>
            {/* 4 smaller cells */}
            {photos.slice(1, 5).map((photo, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: (i + 1) * 0.07, duration: 0.5 }}
                className="relative overflow-hidden rounded-xl bg-[#EDF8F9] group"
              >
                <img src={photo.url} alt={photo.alt}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              </motion.div>
            ))}
          </div>

          {/* Why Choose Us */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="lg:pt-4"
          >
            <div className="inline-flex items-center gap-2 bg-[#5BB8BE]/12 text-[#3A9098] text-[11px] font-bold tracking-widest uppercase px-4 py-1.5 rounded-full mb-5">
              Why Choose Us
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#253C48] leading-tight mb-7">
              Why Choose <span className="text-[#5BB8BE]">H&amp;S?</span>
            </h2>

            <div className="flex flex-col gap-5">
              {whyItems.map((item, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, x: 16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.4 }}
                  className="flex items-start gap-4 bg-[#F2FAFB] rounded-2xl p-5 border border-[rgba(91,184,190,0.15)]"
                >
                  <span className="text-2xl shrink-0 mt-0.5">✨</span>
                  <p className="text-[15px] font-semibold text-[#253C48] leading-snug">{item}</p>
                </motion.div>
              ))}
            </div>

            <motion.button
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.35 }}
              onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
              className="mt-8 w-full bg-[#3DB568] hover:bg-[#34a05c] text-white font-bold text-[15px] py-4 rounded-2xl transition-all duration-200 shadow-sm hover:shadow-md"
            >
              Get a Free Estimate
            </motion.button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
