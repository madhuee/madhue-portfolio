import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Copy, Mail, RotateCcw, Send } from 'lucide-react';
import contactStudioDoodle from '../assets/images/contact_studio_doodle_1797352976768.jpg';
import { IridescentLiquidField } from './IridescentLiquidField';

interface ContactUsPageProps {
  onBackHome: () => void;
}

export const ContactUsPage: React.FC<ContactUsPageProps> = ({ onBackHome }) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [remarks, setRemarks] = useState('');
  const [submitted, setSubmitted] = useState(false);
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !remarks.trim()) return;
    setSubmitted(true);
  };

  const buildMailtoHref = () => {
    const subject = encodeURIComponent(
      `Project Inquiry from ${firstName.trim()} ${lastName.trim()}`
    );
    const body = encodeURIComponent(
      `Hi Madhukar,\n\nName: ${firstName.trim()} ${lastName.trim()}\nEmail: ${email.trim()}\n\nPurpose / Remarks:\n${remarks.trim()}\n`
    );
    return `mailto:madhukar.khare22@gmail.com?subject=${subject}&body=${body}`;
  };

  const resetForm = () => {
    setSubmitted(false);
    setFirstName('');
    setLastName('');
    setEmail('');
    setRemarks('');
  };

  return (
    <div className="fixed inset-0 z-40 bg-white text-[#111111] flex flex-col overflow-y-auto overflow-x-hidden">
      {/* Live Soft Pearlescent Cursor Wake */}
      <IridescentLiquidField />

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

      {/* Spacious Open Canvas */}
      <main className="relative z-10 flex-1 w-full max-w-[1160px] mx-auto px-6 sm:px-10 lg:px-16 py-10 sm:py-16 lg:py-20 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-20 items-center">
          {/* LEFT COLUMN: OPEN, HAPPY EDITORIAL INTRO + FLOATING ILLUSTRATION */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="space-y-3">
              <span className="font-hand text-[32px] sm:text-[38px] font-semibold text-[#FFAE00] leading-[0.84] inline-block -rotate-[3deg]">
                {firstName.trim() ? `Hey ${firstName.trim()}!` : 'Just say hi!'}
              </span>
              <h1
                style={{
                  fontSize: 'clamp(1.85rem, 3.2vw, 2.7rem)',
                  lineHeight: 1.08,
                  letterSpacing: '-0.038em',
                }}
                className="font-extrabold text-[#111111]"
              >
                Got a Brief? Great. Just Want to Talk Movies Over a Beer? Even Better.
              </h1>
              <div className="space-y-2.5 pt-1 text-[14.5px] text-[#5C5C58] leading-relaxed max-w-[44ch]">
                <p>
                  After 11+ years of building brands, campaigns, and far too many Figma frames,
                  I&apos;ve finally put this site together—so go ahead, poke around and tell me what
                  you actually think.
                </p>
                <p>
                  Whether you have a big, messy creative problem that needs solving, honest feedback on
                  the work, or zero work on your desk right now and just feel like saying hi—shoot me a
                  message anyway. No stiff corporate pitch required. I&apos;m just one step away. Drop a
                  note (or send a cold beer—I&apos;m not picky).
                </p>
              </div>
            </div>

            {/* Clean Unboxed Spot Illustration Floating Directly on White */}
            <div className="w-full max-w-[260px] sm:max-w-[290px] py-1">
              <img
                src={contactStudioDoodle}
                alt="Smiling coffee cup, paper airplane, and sketchbook illustration"
                className="w-full h-auto object-contain mix-blend-multiply select-none pointer-events-none"
              />
            </div>

            {/* Direct CTAs: Email Me + Connect on LinkedIn + Copy Address */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href="mailto:madhukar.khare22@gmail.com"
                className="btn-hue-dark inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111111] text-white border-[1.5px] border-[#111111] text-xs font-semibold"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Email Me</span>
              </a>

              <a
                href="https://www.linkedin.com/in/kharemadhukar"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-hue-outline inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white border-[1.5px] border-[#111111] text-xs font-semibold text-[#111111]"
              >
                <span>Connect on LinkedIn</span>
                <span aria-hidden="true">↗</span>
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="btn-hue-outline inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border-[1.5px] border-[#111111] text-xs font-semibold text-[#111111] cursor-pointer"
              >
                {copiedEmail ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#4A0E78]" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>madhukar.khare22@gmail.com</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: AIRY, SIMPLE, USER-FRIENDLY 4-FIELD FORM */}
          <div className="lg:col-span-7">
            <div className="rounded-[24px] bg-[#FAF9F6]/85 backdrop-blur-sm border border-[#E5E3DD] p-7 sm:p-10 lg:p-12">
              <AnimatePresence mode="wait">
                {!submitted ? (
                  <motion.form
                    key="simple-contact-form"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    onSubmit={handleSubmit}
                    className="space-y-6 sm:space-y-7"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-semibold text-[#111111]"
                        >
                          Name <span className="text-[#FFAE00]">*</span>
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          autoComplete="given-name"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          placeholder="Your first name"
                          className="w-full rounded-xl bg-white border border-[#E5E3DD] focus:border-[#111111] focus:ring-2 focus:ring-[#FFAE00]/25 outline-none px-4 py-3.5 text-[15px] text-[#111111] placeholder:text-[#5C5C58]/45 transition-all"
                        />
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor="contact-last-name"
                          className="block text-xs font-semibold text-[#111111]"
                        >
                          Last Name <span className="text-[#FFAE00]">*</span>
                        </label>
                        <input
                          id="contact-last-name"
                          type="text"
                          required
                          autoComplete="family-name"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          placeholder="Your last name"
                          className="w-full rounded-xl bg-white border border-[#E5E3DD] focus:border-[#111111] focus:ring-2 focus:ring-[#FFAE00]/25 outline-none px-4 py-3.5 text-[15px] text-[#111111] placeholder:text-[#5C5C58]/45 transition-all"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold text-[#111111]"
                      >
                        Email <span className="text-[#FFAE00]">*</span>
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-xl bg-white border border-[#E5E3DD] focus:border-[#111111] focus:ring-2 focus:ring-[#FFAE00]/25 outline-none px-4 py-3.5 text-[15px] text-[#111111] placeholder:text-[#5C5C58]/45 transition-all"
                      />
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="contact-remarks"
                        className="block text-xs font-semibold text-[#111111]"
                      >
                        Purpose of the Job / Remarks <span className="text-[#FFAE00]">*</span>
                      </label>
                      <textarea
                        id="contact-remarks"
                        required
                        rows={4}
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                        placeholder="Tell me a little about what you're looking for..."
                        className="w-full rounded-xl bg-white border border-[#E5E3DD] focus:border-[#111111] focus:ring-2 focus:ring-[#FFAE00]/25 outline-none px-4 py-3.5 text-[15px] text-[#111111] placeholder:text-[#5C5C58]/45 transition-all resize-none leading-relaxed"
                      />
                    </div>

                    <div className="pt-2">
                      <motion.button
                        type="submit"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        className="btn-hue-dark group inline-flex items-center justify-center gap-2 rounded-full bg-[#111111] text-white border-[1.5px] border-[#111111] px-8 py-3.5 text-[14.5px] font-semibold cursor-pointer whitespace-nowrap"
                      >
                        <span>Send Message</span>
                        <Send className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </motion.button>
                    </div>
                  </motion.form>
                ) : (
                  <motion.div
                    key="simple-contact-sent"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="py-6 flex flex-col items-start gap-5"
                  >
                    <div className="w-12 h-12 rounded-full bg-[#FFAE00] text-[#111111] flex items-center justify-center">
                      <Check className="w-6 h-6" strokeWidth={2.5} />
                    </div>

                    <div className="space-y-1.5">
                      <span className="font-hand text-[28px] font-bold text-[#FFAE00] leading-none">
                        Thanks, {firstName.trim()}!
                      </span>
                      <h2 className="text-[24px] sm:text-[28px] font-extrabold tracking-[-0.035em] text-[#111111]">
                        Your message is ready to send.
                      </h2>
                      <p className="text-[14.5px] text-[#5C5C58] leading-relaxed max-w-[42ch]">
                        Click below to open it pre-filled in your email app, or write another note.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <a
                        href={buildMailtoHref()}
                        className="btn-hue-dark inline-flex items-center gap-2 rounded-full bg-[#111111] text-white border-[1.5px] border-[#111111] px-7 py-3.5 text-[14px] font-semibold"
                      >
                        <Mail className="w-4 h-4" />
                        <span>Open in Email App →</span>
                      </a>

                      <button
                        type="button"
                        onClick={resetForm}
                        className="btn-hue-outline inline-flex items-center gap-1.5 rounded-full bg-white border-[1.5px] border-[#111111] px-5 py-3.5 text-[13.5px] font-semibold text-[#111111] cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Send Another</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
