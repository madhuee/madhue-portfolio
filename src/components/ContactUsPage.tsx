import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { User } from 'firebase/auth';
import { Check, Copy, Inbox, Loader2, Mail, RotateCcw, Send } from 'lucide-react';
import { IridescentLiquidField } from './IridescentLiquidField';
import { ContactMessagesInbox } from './ContactMessagesInbox';
import {
  CONTACT_FIELD_LIMITS,
  submitContactMessage,
  validateContactMessageInput,
} from '../utils/contactMessages';

interface ContactUsPageProps {
  onBackHome: () => void;
  authUser: User | null;
  isAdmin: boolean;
  adminChecking: boolean;
  onSignInGoogle: () => Promise<void>;
  onSignOutGoogle: () => Promise<void>;
}

export const ContactUsPage: React.FC<ContactUsPageProps> = ({
  onBackHome,
  authUser,
  isAdmin,
  adminChecking,
  onSignInGoogle,
  onSignOutGoogle,
}) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [inboxOpen, setInboxOpen] = useState(false);

  const eyebrowTapRef = useRef({ count: 0, timer: 0 as number | undefined });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !inboxOpen) onBackHome();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBackHome, inboxOpen]);

  useEffect(() => {
    return () => {
      if (eyebrowTapRef.current.timer) {
        window.clearTimeout(eyebrowTapRef.current.timer);
      }
    };
  }, []);

  const handleEyebrowTap = () => {
    const state = eyebrowTapRef.current;
    state.count += 1;
    if (state.timer) window.clearTimeout(state.timer);
    if (state.count >= 5) {
      state.count = 0;
      setInboxOpen(true);
      return;
    }
    state.timer = window.setTimeout(() => {
      state.count = 0;
    }, 1800);
  };

  const handleCopyEmail = () => {
    const addr = 'madhukar.khare22@gmail.com';
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(addr).catch(() => {});
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 1800);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError(null);

    const validationError = validateContactMessageInput({
      firstName,
      lastName,
      email,
      remarks,
    });
    if (validationError) {
      setSubmitError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage({ firstName, lastName, email, remarks });
      setSubmitted(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Could not save your message right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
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
    setSubmitError(null);
    setFirstName('');
    setLastName('');
    setEmail('');
    setRemarks('');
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
          {/* Tiny 4-point hand-drawn studio sparkles */}
          <path d="M180 210 Q186 226 202 232 Q186 238 180 254 Q174 238 158 232 Q174 226 180 210 Z" fill="#FFAE00" />
          <path d="M1260 180 Q1264 192 1276 196 Q1264 200 1260 212 Q1256 200 1244 196 Q1256 192 1260 180 Z" fill="#111111" />
          <path d="M1220 670 Q1226 686 1242 692 Q1226 698 1220 714 Q1214 698 1198 692 Q1214 686 1220 670 Z" fill="#FFAE00" />
          <circle cx="240" cy="690" r="5" stroke="#111111" strokeWidth="1.5" />
          <circle cx="1310" cy="460" r="4" stroke="#FFAE00" strokeWidth="1.8" />
        </svg>
      </div>

      {/* Minimal Top Bar (Right corner reserved for fixed 3-button TopRightNav) */}
      <header className="relative z-20 shrink-0 h-[64px] sm:h-[72px] px-5 sm:px-10 lg:px-14 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            type="button"
            data-no-hue-hover
            onClick={onBackHome}
            className="group inline-flex items-center gap-2 text-xs sm:text-[13px] font-semibold text-[#111111]/75 hover:text-[#111111] transition-colors cursor-pointer py-1.5"
          >
            <span className="transition-transform duration-200 group-hover:-translate-x-0.5">←</span>
            <span>Back</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setInboxOpen(true)}
              className="btn-hue-outline inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 border border-[#111111]/20 text-[11.5px] font-semibold text-[#111111] cursor-pointer"
            >
              <Inbox className="w-3.5 h-3.5" />
              <span>Messages</span>
            </button>
          )}
        </div>
      </header>

      {/* Side-by-Side Editorial Layout: Intro Content Left + Sleek Thin Form Right */}
      <main className="relative z-10 flex-1 w-full max-w-[1120px] mx-auto px-5 sm:px-10 lg:px-14 py-8 sm:py-12 flex items-center">
        <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 lg:gap-14 items-center">
          {/* LEFT: HEADING, INTRO COPY & DIRECT CTAs */}
          <div className="md:col-span-6 lg:col-span-7 flex flex-col items-start text-left gap-5">
            <div className="space-y-3">
              <button
                type="button"
                data-no-hue-hover
                onClick={handleEyebrowTap}
                className="font-hand text-[32px] sm:text-[38px] font-semibold text-[#FFAE00] leading-[0.84] inline-block -rotate-[2.5deg] cursor-default select-none bg-transparent border-0 p-0"
                aria-label="Just say hi"
              >
                {firstName.trim() ? `Hey ${firstName.trim()}!` : 'Just say hi!'}
              </button>

              <h1
                style={{
                  fontSize: 'clamp(1.8rem, 3.2vw, 2.75rem)',
                  lineHeight: 1.08,
                  letterSpacing: '-0.038em',
                }}
                className="font-extrabold text-[#111111] max-w-[20ch]"
              >
                Got a Brief? Great. Just Want to Talk Movies Over a Beer? Even Better.
              </h1>

              <p className="pt-1 text-[14.5px] sm:text-[15.5px] text-[#5C5C58] leading-relaxed max-w-[48ch]">
                Whether you have a big, messy creative problem that needs solving, honest feedback on
                the work, or zero work on your desk right now and just feel like saying hi—shoot me a
                message anyway. No stiff corporate pitch required. I&apos;m just one step away. Drop a
                note (or send a cold beer—I&apos;m not picky).
              </p>
            </div>

            {/* Direct CTAs */}
            <div className="flex flex-wrap items-center justify-start gap-2.5 pt-1">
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
                className="btn-hue-outline inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white/90 border-[1.5px] border-[#111111] text-xs font-semibold text-[#111111]"
              >
                <span>Connect on LinkedIn</span>
                <span aria-hidden="true">↗</span>
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="btn-hue-outline inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/90 border-[1.5px] border-[#111111] text-xs font-semibold text-[#111111] cursor-pointer"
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

          {/* RIGHT: THINNER, SLEEKER 4-FIELD FORM */}
          <div className="md:col-span-6 lg:col-span-5 w-full max-w-[440px] md:ml-auto">
          <div className="rounded-[22px] bg-white/80 backdrop-blur-md border border-[#111111]/10 shadow-[0_20px_54px_-26px_rgba(17,17,17,0.16)] p-6 sm:p-7">
            <AnimatePresence mode="wait">
              {!submitted ? (
                <motion.form
                  key="simple-contact-form"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  onSubmit={(e) => void handleSubmit(e)}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-name"
                        className="block text-[11.5px] font-semibold text-[#111111]"
                      >
                        Name <span className="text-[#FFAE00]">*</span>
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        maxLength={CONTACT_FIELD_LIMITS.firstNameMax}
                        autoComplete="given-name"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="First name"
                        className="w-full rounded-xl bg-white/95 border border-[#E5E3DD] focus:border-[#111111] focus:ring-2 focus:ring-[#FFAE00]/25 outline-none px-3.5 py-2.5 text-[14px] text-[#111111] placeholder:text-[#5C5C58]/45 transition-all"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-last-name"
                        className="block text-[11.5px] font-semibold text-[#111111]"
                      >
                        Last Name <span className="text-[#FFAE00]">*</span>
                      </label>
                      <input
                        id="contact-last-name"
                        type="text"
                        required
                        maxLength={CONTACT_FIELD_LIMITS.lastNameMax}
                        autoComplete="family-name"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Last name"
                        className="w-full rounded-xl bg-white/95 border border-[#E5E3DD] focus:border-[#111111] focus:ring-2 focus:ring-[#FFAE00]/25 outline-none px-3.5 py-2.5 text-[14px] text-[#111111] placeholder:text-[#5C5C58]/45 transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-email"
                      className="block text-[11.5px] font-semibold text-[#111111]"
                    >
                      Email <span className="text-[#FFAE00]">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      maxLength={CONTACT_FIELD_LIMITS.emailMax}
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl bg-white/95 border border-[#E5E3DD] focus:border-[#111111] focus:ring-2 focus:ring-[#FFAE00]/25 outline-none px-3.5 py-2.5 text-[14px] text-[#111111] placeholder:text-[#5C5C58]/45 transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-remarks"
                      className="block text-[11.5px] font-semibold text-[#111111]"
                    >
                      Purpose of the Job / Remarks <span className="text-[#FFAE00]">*</span>
                    </label>
                    <textarea
                      id="contact-remarks"
                      required
                      rows={3}
                      maxLength={CONTACT_FIELD_LIMITS.remarksMax}
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      placeholder="Tell me a little about what you're looking for..."
                      className="w-full rounded-xl bg-white/95 border border-[#E5E3DD] focus:border-[#111111] focus:ring-2 focus:ring-[#FFAE00]/25 outline-none px-3.5 py-2.5 text-[14px] text-[#111111] placeholder:text-[#5C5C58]/45 transition-all resize-none leading-relaxed"
                    />
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2 text-[12.5px] text-red-700"
                    >
                      {submitError}
                    </div>
                  )}

                  <div className="pt-1 flex justify-center">
                    <motion.button
                      type="submit"
                      disabled={submitting}
                      whileHover={submitting ? undefined : { y: -1.5 }}
                      whileTap={submitting ? undefined : { scale: 0.98 }}
                      className="btn-hue-dark group w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#111111] text-white border-[1.5px] border-[#111111] px-7 py-3 text-[13.5px] font-semibold cursor-pointer whitespace-nowrap disabled:opacity-65"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <span>Send Message</span>
                          <Send className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </>
                      )}
                    </motion.button>
                  </div>
                </motion.form>
              ) : (
                <motion.div
                  key="simple-contact-sent"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="py-5 flex flex-col items-center text-center gap-4"
                >
                  <div className="w-11 h-11 rounded-full bg-[#FFAE00] text-[#111111] flex items-center justify-center">
                    <Check className="w-5 h-5" strokeWidth={2.5} />
                  </div>

                  <div className="space-y-1.5">
                    <span className="font-hand text-[28px] font-bold text-[#FFAE00] leading-none">
                      Thanks, {firstName.trim()}!
                    </span>
                    <h2 className="text-[21px] sm:text-[23px] font-extrabold tracking-[-0.03em] text-[#111111]">
                      Your message has been saved.
                    </h2>
                    <p className="text-[13.5px] text-[#5C5C58] leading-relaxed max-w-[36ch]">
                      Got it! I&apos;ll read your note soon. Want to send a copy directly from your email app too?
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                    <a
                      href={buildMailtoHref()}
                      className="btn-hue-dark inline-flex items-center gap-2 rounded-full bg-[#111111] text-white border-[1.5px] border-[#111111] px-5 py-2.5 text-[12.5px] font-semibold"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Open in Email App →</span>
                    </a>

                    <button
                      type="button"
                      onClick={resetForm}
                      className="btn-hue-outline inline-flex items-center gap-1.5 rounded-full bg-white border-[1.5px] border-[#111111] px-4 py-2.5 text-[12.5px] font-semibold text-[#111111] cursor-pointer"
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

      {/* Owner-only Saved Messages Inbox & Excel (.csv) Export */}
      <ContactMessagesInbox
        open={inboxOpen}
        onClose={() => setInboxOpen(false)}
        authUser={authUser}
        isAdmin={isAdmin}
        adminChecking={adminChecking}
        onSignInGoogle={onSignInGoogle}
        onSignOutGoogle={onSignOutGoogle}
      />
    </div>
  );
};
