import { motion } from 'motion/react';

interface SmsProps {
  contactName: string;
  initials: string;
  bgColor: string;
  time: string;
  messages: string[];
}

function SmsMockup({ contactName, initials, bgColor, time, messages }: SmsProps) {
  return (
    <div className="w-[260px] bg-[#F2F2F7] rounded-[36px] overflow-hidden shadow-2xl border-[5px] border-[#1A1A1A] select-none">
      {/* Status bar */}
      <div className="bg-[#F2F2F7] flex items-center justify-between px-5 pt-3 pb-1">
        <span className="text-[11px] font-bold text-[#1A1A1A]">9:41</span>
        <div className="flex items-center gap-1">
          <svg width="16" height="10" viewBox="0 0 16 10" fill="none">
            <rect x="0" y="3" width="3" height="7" rx="1" fill="#1A1A1A" />
            <rect x="4.5" y="2" width="3" height="8" rx="1" fill="#1A1A1A" />
            <rect x="9" y="0.5" width="3" height="9.5" rx="1" fill="#1A1A1A" />
            <rect x="13.5" y="0" width="2" height="6" rx="1" fill="#1A1A1A" opacity="0.3" />
          </svg>
          <svg width="15" height="11" viewBox="0 0 15 11" fill="none">
            <path d="M7.5 2.5C9.5 2.5 11.3 3.3 12.6 4.6L14 3.2C12.3 1.5 9.9 0.5 7.5 0.5C5.1 0.5 2.7 1.5 1 3.2L2.4 4.6C3.7 3.3 5.5 2.5 7.5 2.5Z" fill="#1A1A1A" />
            <path d="M7.5 5.5C8.8 5.5 10 6 10.9 6.9L12.3 5.5C11 4.2 9.3 3.5 7.5 3.5C5.7 3.5 4 4.2 2.7 5.5L4.1 6.9C5 6 6.2 5.5 7.5 5.5Z" fill="#1A1A1A" />
            <circle cx="7.5" cy="9.5" r="1.5" fill="#1A1A1A" />
          </svg>
          <svg width="24" height="12" viewBox="0 0 24 12" fill="none">
            <rect x="0.5" y="0.5" width="20" height="11" rx="3.5" stroke="#1A1A1A" strokeOpacity="0.35" />
            <rect x="2" y="2" width="16" height="8" rx="2" fill="#1A1A1A" />
            <path d="M22 4.5V7.5C22.8 7.2 23.5 6.4 23.5 6C23.5 5.6 22.8 4.8 22 4.5Z" fill="#1A1A1A" opacity="0.4" />
          </svg>
        </div>
      </div>

      {/* Nav bar */}
      <div className="bg-[#F2F2F7] flex flex-col items-center pb-2">
        <div
          className="w-11 h-11 rounded-full flex items-center justify-center text-white text-base font-bold mb-1"
          style={{ backgroundColor: bgColor }}
        >
          {initials}
        </div>
        <div className="text-[13px] font-semibold text-[#1A1A1A]">{contactName}</div>
        <div className="text-[11px] text-[#8E8E93] mt-0.5">{time}</div>
      </div>

      {/* Chat area */}
      <div className="bg-white px-3 py-3 space-y-2 min-h-[150px]">
        {messages.map((msg, i) => (
          <div key={i} className="flex justify-start">
            <div className="bg-[#E5E5EA] text-[#1A1A1A] text-[12.5px] leading-[1.45] rounded-2xl rounded-tl-sm px-3.5 py-2 max-w-[88%]">
              {msg}
            </div>
          </div>
        ))}
        <div className="text-[10px] text-[#8E8E93] pl-1 pt-0.5">Delivered</div>
      </div>

      {/* Input bar */}
      <div className="bg-white px-3 pb-4 pt-1 flex items-center gap-2 border-t border-[rgba(0,0,0,0.06)]">
        <div className="flex-1 bg-[#F2F2F7] rounded-full px-3 py-1.5 flex items-center">
          <span className="text-[12px] text-[#8E8E93]">iMessage</span>
        </div>
        <div className="w-7 h-7 rounded-full bg-[#3DB568] flex items-center justify-center shrink-0">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M6 10V2M6 2L2.5 5.5M6 2L9.5 5.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </div>
  );
}

const testimonials: SmsProps[] = [
  {
    contactName: 'Maria S.',
    initials: 'MS',
    bgColor: '#E8654A',
    time: 'Today 2:34 PM',
    messages: [
      "Just got home and OMG I'm literally crying 😭 the house looks brand new!!",
      "Your team is incredible. Thank you so much H&S!! Will definitely be booking every month 🙏✨",
    ],
  },
  {
    contactName: 'Jessica T.',
    initials: 'JT',
    bgColor: '#5B7FD4',
    time: 'Yesterday 11:18 AM',
    messages: [
      "Hey!! Just got the keys to our new place and it was SPOTLESS 🏡",
      "The move-in cleaning was worth every single penny. Already telling all my friends about you guys!",
    ],
  },
  {
    contactName: 'Robert D.',
    initials: 'RD',
    bgColor: '#C44EAF',
    time: 'Mon 4:05 PM',
    messages: [
      "Your team just left — I had to text you right away. Deep clean was absolutely incredible.",
      "Every. Single. Corner. I can't believe this is the same house 🙌 Thank you H&S!!",
    ],
  },
  {
    contactName: 'Amanda K.',
    initials: 'AK',
    bgColor: '#2E9E7E',
    time: 'Fri 6:47 PM',
    messages: [
      "My mom called me 3 times to tell me how amazing you guys are lol 😂",
      "She said it looks better than when she first moved in. You officially have a customer for life!",
    ],
  },
];

export function TestimonialsSection() {
  return (
    <section id="testimonials" className="py-24 bg-[#1A2E38] overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="text-center mb-14">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 bg-[#3DB568]/15 border border-[#3DB568]/30 text-[#7DDBA0] text-xs font-bold tracking-widest uppercase px-4 py-1.5 rounded-full mb-5"
          >
            Real Clients · Real Messages
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.08 }}
            className="text-3xl sm:text-4xl font-black text-white leading-tight mb-4"
          >
            What our clients are{' '}
            <span className="text-[#3DB568]">saying.</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.16 }}
            className="text-white/50 text-[16px] max-w-lg mx-auto"
          >
            These are real messages from our happy clients — unfiltered, unedited, and straight from their phones.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 justify-items-center">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.contactName}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              style={{ marginTop: i % 2 === 1 ? 32 : 0 }}
            >
              <SmsMockup {...t} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
