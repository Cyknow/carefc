'use client';

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { PartnerSchema, PartnerFormValues, PARTNER_TYPES } from "@/app/_constantsTypes/Partner";
import { FormInput } from "../_components/shared/FormInput"; // Retaining your shared component safely
import { Variants } from "framer-motion"; // Make sure to add Variants to your framer-motion import statement!

// Editorial animation configurations
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, delay: i * 0.15, ease: [0.215, 0.61, 0.355, 1] }
  })
};

export default function PartnershipPage() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PartnerFormValues>({
    resolver: zodResolver(PartnerSchema),
    defaultValues: {
      orgName: "",
      email: "",
      partnerType: "",
      message: ""
    }
  });

  const onSubmit = async (data: PartnerFormValues) => {
    try {
      const res = await fetch("/api/partner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        alert("Proposal received! Our team will contact you shortly.");
        reset();
      } else {
        alert("Something went wrong. Please try again.");
      }
    } catch (err) {
      console.error("Transmission error", err);
      alert("Network error. Please check your connection.");
    }
  };

  const inputStyles = (hasError: boolean) => `
    w-full bg-slate-900/50 border rounded-xl px-5 py-4 outline-none transition-all text-white backdrop-blur-sm
    ${hasError ? "border-red-500/50 bg-red-500/5 focus:border-red-500" : "border-white/10 focus:border-yellow-400 focus:bg-white/10"}
  `;

  return (
    <main className="bg-slate-950 text-slate-100 min-h-screen relative overflow-hidden font-sans pb-24">
      {/* 🌌 Cinematic Ambient Glow Filters */}
      <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-1/3 left-1/4 w-[500px] h-[500px] bg-yellow-500/5 rounded-full blur-[130px] pointer-events-none" />

      {/* ─── HERO SECTION ─── */}
      <section className="max-w-7xl mx-auto px-6 pt-32 pb-16 text-center border-b border-slate-900">
        <motion.span variants={fadeUp} initial="hidden" animate="visible" custom={1} className="text-yellow-500 tracking-[0.3em] uppercase font-black text-xs md:text-sm block mb-4">
          Global Alliances
        </motion.span>
        <motion.h1 variants={fadeUp} initial="hidden" animate="visible" custom={2} className="text-4xl md:text-7xl font-black italic tracking-tighter uppercase text-white leading-none mb-6">
          Amplifying Impact <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-200 to-yellow-200 drop-shadow-[0_0_35px_rgba(59,130,246,0.15)]">Through Collaboration</span>
        </motion.h1>
        <motion.p variants={fadeUp} initial="hidden" animate="visible" custom={3} className="text-slate-400 text-lg md:text-xl max-w-3xl mx-auto leading-relaxed">
          We believe systemic global challenges cannot be solved in isolation. Weren Care partners with corporations, foundations, and visionary individuals to turn collective resources into enduring localized change.
        </motion.p>
      </section>

      {/* ─── DUAL COLUMN INTERACTIVE WORKSPACE ─── */}
      <section className="max-w-7xl mx-auto px-6 py-20 grid grid-cols-1 lg:grid-cols-12 gap-16 relative z-10 items-start">
        
        {/* LEFT COLUMN: CO-BRANDING STATEMENTS & FAQ MATRIX (5 COLS) */}
        <div className="lg:col-span-5 space-y-12">
          <div>
            <h2 className="text-xs font-mono tracking-widest text-slate-500 uppercase mb-6">[ Alliance Frameworks ]</h2>
            <h3 className="text-2xl md:text-3xl font-black uppercase italic text-white tracking-tight leading-snug">
              Why Ecosystem Leaders <br /><span className="text-blue-400">Build With Weren Care</span>
            </h3>
            <p className="text-slate-400 text-sm mt-4 leading-relaxed">
              We provide our partners with complete tracking clarity, quarterly field validation updates, and shared media visibility nodes to ensure transparency metrics are flawlessly maintained.
            </p>
          </div>

          {/* Strategic Pillar Grid */}
          <div className="space-y-4">
            {[
              { title: "Strict Direct-Field Allocation", desc: "At least 85% of aligned resource capital goes explicitly into deployment assets on the ground." },
              { title: "Co-Branded Impact Reporting", desc: "Receive customized media packets and itemized financial snapshots ready for stakeholder verification." }
            ].map((item, i) => (
              <div key={i} className="p-5 rounded-2xl bg-slate-900/40 border border-slate-900 flex gap-4">
                <span className="text-yellow-400 font-mono text-sm font-bold">0{i+1}.</span>
                <div>
                  <h4 className="text-sm font-bold text-white mb-1">{item.title}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* FAQ Accordion Matrix */}
          <div className="pt-6 border-t border-slate-900">
            <h4 className="text-xs font-mono tracking-widest text-slate-500 uppercase mb-4">[ Partnership FAQ ]</h4>
            <div className="space-y-2">
              {[
                { q: "How are joint operations governed?", a: "Every dynamic custom partnership is bound by an explicit Memorandum of Understanding (MoU) defining exact key performance indicators, asset ownership pools, and audit dates." },
                { q: "Can we target a specific region?", a: "Yes. Corporate and Foundation entities can restrict allocations to specific dynamic program tracks (e.g., Healthcare Advocacy in crisis environments, or Entrepreneurial Seed Grants)." }
              ].map((faq, idx) => (
                <div key={idx} className="border border-slate-900 rounded-xl overflow-hidden bg-slate-900/10">
                  <button
                    type="button"
                    onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                    className="w-full p-4 text-left flex justify-between items-center text-xs font-bold text-slate-300 hover:text-white transition-colors"
                  >
                    <span>{faq.q}</span>
                    <span className="text-slate-500 text-base">{activeFaq === idx ? "−" : "+"}</span>
                  </button>
                  <AnimatePresence>
                    {activeFaq === idx && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="px-4 pb-4 text-xs text-slate-400 leading-relaxed"
                      >
                        {faq.a}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: MODERNIZED PARTNER INPUT MECHANISM (7 COLS) */}
        <div className="lg:col-span-7 bg-gradient-to-br from-slate-900/80 via-slate-900/40 to-slate-950 border border-slate-800/60 p-8 md:p-10 rounded-3xl backdrop-blur-md shadow-2xl relative">
          
          {/* Form Top Utility Tag */}
          <div className="absolute top-4 right-6 text-[10px] font-mono text-blue-400 bg-blue-950/40 border border-blue-900/60 px-2.5 py-0.5 rounded-md flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" />
            Lightweight Transmission Protocol
          </div>

          <header className="mb-8">
            <h2 className="text-2xl font-black italic uppercase text-white tracking-tight">
              Partner <span className="text-yellow-400">Request</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1 font-mono">Secure, end-to-end routing framework integration.</p>
          </header>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <FormInput label="Entity Name" error={errors.orgName?.message}>
                <input 
                  {...register("orgName")} 
                  placeholder="Organization or Individual"
                  className={inputStyles(!!errors.orgName)} 
                />
              </FormInput>

              <FormInput label="Email Address" error={errors.email?.message}>
                <input 
                  {...register("email")} 
                  type="email"
                  placeholder="contact@weren.care"
                  className={inputStyles(!!errors.email)} 
                />
              </FormInput>
            </div>

            <FormInput label="Partnership Type" error={errors.partnerType?.message}>
              <div className="relative">
                <select 
                  {...register("partnerType")} 
                  className={`${inputStyles(!!errors.partnerType)} appearance-none cursor-pointer text-slate-300 focus:text-white`}
                  style={{ colorScheme: 'dark' }}
                >
                  <option value="" disabled className="text-slate-500">Select Alliance Category</option>
                  {PARTNER_TYPES.map(t => (
                    <option key={t.value} value={t.value} className="bg-slate-950 text-white py-2">
                      {t.label}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-500">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </FormInput>

            <FormInput label="Proposal Summary Message" error={errors.message?.message}>
              <textarea 
                {...register("message")} 
                rows={5}
                placeholder="Briefly outline how we can build together..."
                className={`${inputStyles(!!errors.message)} resize-none`} 
              />
            </FormInput>

            <motion.button
              whileHover={!isSubmitting ? { y: -2, scale: 1.005 } : {}}
              whileTap={!isSubmitting ? { scale: 0.99 } : {}}
              disabled={isSubmitting}
              className="w-full py-4.5 rounded-xl font-black uppercase tracking-widest bg-gradient-to-r from-yellow-400 to-yellow-500 text-slate-950 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-600 disabled:cursor-not-allowed transition-all shadow-lg shadow-yellow-400/5 hover:shadow-yellow-400/15 text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  Transmitting Proposal...
                </>
              ) : (
                "Submit Partnership Request"
              )}
            </motion.button>
          </form>
        </div>

      </section>
    </main>
  );
}