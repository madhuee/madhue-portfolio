import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Copy, Mail } from 'lucide-react';
import { IridescentLiquidField } from './IridescentLiquidField';

interface ContactUsPageProps {
  onBackHome: () => void;
}

export const ContactUsPage: React.FC<ContactUsPageProps> = ({ onBackHome }) => {
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onBackHome();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBackHome]);

  const handleCopyEmail = () => {
    const addr = 'madhukar.khare22@gmail.com';
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(addr).catch(() => {});
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-40 bg-white text-[#111111] flex flex-col overflow-y-auto overflow-x-hidden">
      {/* Live Soft Pearlescent Cursor Wake */}
      <IridescentLiquidField />

      {/* Subtle Ambient Editorial Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden select-none z-[1]"
      >
        {/* Warm diffused glow behind heading */}
        <div
          className="absolute left-1/2 -top-[120px] -translate-x-1/2 w-[920px] h-[520px] rounded-full opacity-55"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(255,174,0,0.16) 0%, rgba(253,224,71,0.08) 38%, rgba(255,255,255,0) 72%)',
          }}
        />
        {/* Soft lower cool lavender wash for depth */}
        <div
          className="absolute -right-[160px] bottom-[-140px] w-[620px] h-[520px] rounded-full opacity-40"
          style={{
            background:
              'radial-gradient(circle at center, rgba(196,181,253,0.18) 0%, rgba(125,211,252,0.08) 45%, rgba(255,255,255,0) 75%)',
          }}
        />
        {/* Faint drafting dot grid masked smoothly toward the edges */}
        <div
          className="absolute inset-0 opacity-[0.42]"
          style={{
            backgroundImage: 'radial-gradient(rgba(17,17,17,0.14) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
            maskImage:
              'radial-gradient(ellipse 85% 75% at 50% 45%, rgba(0,0,0,0.85) 15%, rgba(0,0,0,0.22) 68%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 85% 75% at 50% 45%, rgba(0,0,0,0.85) 15%, rgba(0,0,0,0.22) 68%, transparent 100%)',
          }}
        />
        {/* Minimalist faint line-art curves & sparkles tucked cleanly into margins */}
        <svg
          className="absolute inset-0 w-full h-full opacity-[0.13]"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <path
            d="M-60 660 C 160 540, 290 610, 380 470 S 590 250, 740 310"
            stroke="#111111"
            strokeWidth="1.5"
            strokeDasharray="6 10"
            strokeLinecap="round"
          />
          <path
            d="M1500 220 C 1280 310, 1180 240, 1080 380 S 940 580, 1090 710 S 1340 760, 1480 650"
            stroke="#111111"
            strokeWidth="1.5"
            strokeDasharray="6 10"
            strokeLinecap="round"
          />
          <path
            d="M180 210 Q186 226 202 232 Q186 238 180 254 Q174 238 158 232 Q174 226 180 210 Z"
            fill="#FFAE00"
          />
          <path
            d="M1260 180 Q1264 192 1276 196 Q1264 200 1260 212 Q1256 200 1244 196 Q1256 192 1260 180 Z"
            fill="#111111"
          />
          <path
            d="M1220 670 Q1226 686 1242 692 Q1226 698 1220 714 Q1214 698 1198 692 Q1214 686 1220 670 Z"
            fill="#FFAE00"
          />
          <circle cx="240" cy="690" r="5" stroke="#111111" strokeWidth="1.5" />
          <circle cx="1310" cy="460" r="4" stroke="#FFAE00" strokeWidth="1.8" />
        </svg>
      </div>

      {/* Minimal Top Bar (Right corner reserved for fixed 3-button TopRightNav) */}
      <header className="relative z-20 shrink-0 h-[64px] sm:h-[72px] px-5 sm:px-10 lg:px-14 flex items-center justify-between">
        <button
          type="button"
          data-no-hue-hover
          onClick={onBackHome}
          className="group inline-flex items-center gap-2 text-xs sm:text-[13px] font-semibold text-[#111111]/75 hover:text-[#111111] transition-colors cursor-pointer py-1.5"
        >
          <span className="transition-transform duration-200 group-hover:-translate-x-0.5">←</span>
          <span>Back</span>
        </button>
      </header>

      {/* Clean Centered Editorial Contact Canvas (No Form) */}
      <main className="relative z-10 flex-1 w-full max-w-[820px] mx-auto px-6 sm:px-10 py-10 sm:py-16 flex flex-col items-center justify-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="w-full flex flex-col items-center gap-5"
        >
          <span className="font-hand text-[36px] sm:text-[44px] font-semibold text-[#FFAE00] leading-[0.84] inline-block -rotate-[2.5deg] select-none">
            Just say hi!
          </span>

          <h1
            style={{
              fontSize: 'clamp(2rem, 4.2vw, 3.35rem)',
              lineHeight: 1.06,
              letterSpacing: '-0.04em',
            }}
            className="font-extrabold text-[#111111] max-w-[18ch]"
          >
            Got a Brief? Great. Just Want to Talk Movies Over a Beer? Even Better.
          </h1>

          <p className="pt-1 text-[15px] sm:text-[16.5px] text-[#5C5C58] leading-[1.7] max-w-[58ch]">
            Whether you have a big, messy creative problem that needs solving, honest feedback on
            the work, or zero work on your desk right now and just feel like saying hi—shoot me a
            message anyway. No stiff corporate pitch required. I&apos;m just one step away. Drop a
            note (or send a cold beer—I&apos;m not picky).
          </p>

          {/* Direct CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
            <a
              href="mailto:madhukar.khare22@gmail.com"
              className="btn-hue-dark inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#111111] text-white border-[1.5px] border-[#111111] text-[13px] sm:text-[13.5px] font-semibold"
            >
              <Mail className="w-4 h-4" />
              <span>Email Me</span>
            </a>

            <a
              href="https://www.linkedin.com/in/kharemadhukar"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-hue-outline inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-white/90 border-[1.5px] border-[#111111] text-[13px] sm:text-[13.5px] font-semibold text-[#111111]"
            >
              <span>Connect on LinkedIn</span>
              <span aria-hidden="true">↗</span>
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="btn-hue-outline inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/90 border-[1.5px] border-[#111111] text-[13px] sm:text-[13.5px] font-semibold text-[#111111] cursor-pointer"
            >
              {copiedEmail ? (
                <>
                  <Check className="w-4 h-4 text-[#4A0E78]" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>madhukar.khare22@gmail.com</span>
                </>
              )}
            </button>
          </div>
        </motion.div>
      </main>
    </div>
  );
};
