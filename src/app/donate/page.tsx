'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Types for structural clarity
interface GivingTier {
  id: string;
  amount: number;
  title: string;
  tagline: string;
  description: string;
  metrics: string;
}

const GIVING_TIERS: GivingTier[] = [
  {
    id: 'relief',
    amount: 25,
    title: 'Emergency Relief Fund',
    tagline: 'Saves immediate families',
    description: 'Provides emergency food rations, clean water kits, and basic medical supplies to a family surviving in a crisis zone or an underserved child requiring urgent care.',
    metrics: '1 family fed & stabilized for 30 days'
  },
  {
    id: 'scholar',
    amount: 50,
    title: 'Scholar & Inclusion Catalyst',
    tagline: 'Breaks educational boundaries',
    description: 'Covers educational materials, tuition assistance, and specialized assistive tools (such as wheelchairs or learning aids) for disabled or underprivileged students.',
    metrics: '1 student fully equipped with tools & tuition'
  },
  {
    id: 'seed',
    amount: 100,
    title: 'Entrepreneurial Seed Fund',
    tagline: 'Ignites economic independence',
    description: 'Directly finances grassroots business grants, structural mentorship, and technical skills training for a young youth attempting to break the cycle of generational poverty.',
    metrics: 'Finances 1 youth business launch'
  },
  {
    id: 'lifesaver',
    amount: 250,
    title: 'Life-Saver Circle',
    tagline: 'Funds critical interventions',
    description: 'Funds critical healthcare interventions, specialized surgeries, or complex medical treatments for individuals facing acute health conditions who cannot afford care.',
    metrics: 'Covers 1 life-saving medical procedure'
  }
];

export default function DonationPage() {
  const [selectedTier, setSelectedTier] = useState<GivingTier | null>(GIVING_TIERS[1]);
  const [isMonthly, setIsMonthly] = useState<boolean>(true);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Derive final calculation metrics
  const activeAmount = customAmount ? parseFloat(customAmount) || 0 : selectedTier?.amount || 0;

  const handleCustomAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCustomAmount(e.target.value);
    if (selectedTier) setSelectedTier(null);
  };

  const selectPresetTier = (tier: GivingTier) => {
    setSelectedTier(tier);
    setCustomAmount('');
  };

  const handleDonationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeAmount <= 0) return;
    
    setIsSubmitting(true);
    // Link integration loop space (Stripe, PayPal, or Paystack endpoint initialization goes here)
    setTimeout(() => {
      console.log(`Processing ${isMonthly ? 'Monthly' : 'One-time'} gift of: $${activeAmount}`);
      setIsSubmitting(false);
    }, 1500);
  };

  return (
    <main className="bg-slate-950 text-slate-100 min-h-screen font-sans overflow-hidden relative pb-24">
      {/* 🌌 Atmospheric Radial Ambient Lights */}
      <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-1/3 left-1/4 w-96 h-96 bg-yellow-500/5 rounded-full blur-[120px] pointer-events-none" />

      {/* ─── HEADER APPEAL ZONE ─── */}
      <section className="relative max-w-5xl mx-auto px-6 pt-32 pb-12 text-center">
        <motion.span 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-yellow-500 tracking-[0.25em] uppercase font-black text-xs md:text-sm block mb-4"
        >
          Direct Impact Link
        </motion.span>
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-4xl md:text-7xl font-black italic tracking-tighter uppercase text-white leading-none mb-6"
        >
          Your Generosity. <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-200 to-yellow-200 drop-shadow-[0_0_35px_rgba(59,130,246,0.15)]">Their New Beginning.</span>
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-slate-400 text-lg md:text-xl max-w-3xl mx-auto leading-relaxed"
        >
          When you give to Weren Care, you are not writing a check to cover administrative overhead; you are funding a direct bridge from vulnerability to resilience. Your contribution provides immediate emergency relief while sustaining long-term educational and business frameworks.
        </motion.p>
      </section>

      {/* ─── DONATION WORKSPACE GRID ─── */}
      <section className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 relative z-10 items-start">
        
        {/* LEFT COLUMN: INTERACTIVE TIERS (7 COLS) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-sm font-black tracking-widest uppercase text-slate-400 font-mono">[ Choose Impact Tier ]</h2>
            
            {/* Toggle Switch */}
            <div className="bg-slate-900 border border-slate-800 p-1 rounded-full flex gap-1">
              <button 
                type="button"
                onClick={() => setIsMonthly(true)}
                className={`px-4 py-1.5 rounded-full text-xs font-black uppercase transition-all duration-300 ${isMonthly ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                Monthly Gift
              </button>
              <button 
                type="button"
                onClick={() => setIsMonthly(false)}
                className={`px-4 py-1.5 rounded-full text-xs font-black uppercase transition-all duration-300 ${!isMonthly ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                Give Once
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {GIVING_TIERS.map((tier) => {
              const isSelected = selectedTier?.id === tier.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => selectPresetTier(tier)}
                  className={`text-left p-6 rounded-2xl border backdrop-blur-sm flex flex-col justify-between h-56 transition-all duration-300 group ${
                    isSelected 
                      ? 'bg-blue-950/40 border-blue-500 shadow-[0_0_25px_rgba(59,130,246,0.15)]' 
                      : 'bg-slate-900/40 border-slate-800 hover:border-slate-700/80 hover:bg-slate-900/70'
                  }`}
                >
                  <div>
                    <div className="flex items-baseline gap-1 mb-1">
                      <span className="text-3xl font-black tracking-tight text-white">${tier.amount}</span>
                      <span className="text-xs text-slate-500 lowercase font-mono">{isMonthly ? '/mo' : 'once'}</span>
                    </div>
                    <h3 className={`text-base font-bold transition-colors ${isSelected ? 'text-blue-400' : 'text-white group-hover:text-blue-400'}`}>
                      {tier.title}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-3 mt-2 font-normal leading-relaxed">
                      {tier.description}
                    </p>
                  </div>
                  <div className={`text-[11px] font-mono uppercase tracking-wider border-t border-slate-900 pt-3 w-full mt-2 transition-colors ${isSelected ? 'text-yellow-400' : 'text-slate-500'}`}>
                    🎯 {tier.metrics}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Custom Input Field */}
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl backdrop-blur-sm">
            <label htmlFor="custom-amount" className="block text-xs font-mono tracking-widest text-slate-400 uppercase mb-3">
              Or Enter Custom Amount ($ USD)
            </label>
            <div className="relative">
              <span className="absolute left-5 top-1/2 -translate-y-1/2 text-2xl font-black text-slate-500">$</span>
              <input 
                id="custom-amount"
                type="number"
                min="5"
                placeholder="Other Amount"
                value={customAmount}
                onChange={handleCustomAmountChange}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-4 pl-12 pr-6 text-xl font-bold text-white focus:outline-none focus:border-blue-500 transition-colors placeholder-slate-700"
              />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: SECURE PAYMENT GATEWAY CARD (5 COLS) */}
        <div className="lg:col-span-5 lg:sticky lg:top-28">
          <form 
            onSubmit={handleDonationSubmit}
            className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-slate-800 p-8 rounded-3xl relative shadow-2xl"
          >
            <div className="absolute top-4 right-6 text-[10px] font-mono text-emerald-500 bg-emerald-950/50 border border-emerald-900/60 px-2 py-0.5 rounded-md flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              Secure 256-Bit SSL
            </div>

            <h3 className="text-xs font-mono tracking-widest text-slate-400 uppercase mb-6">[ Investment Summary ]</h3>

            {/* Price Visualization Node */}
            <div className="bg-slate-950/60 border border-slate-850 p-6 rounded-2xl mb-6 text-center">
              <div className="text-xs font-mono uppercase tracking-widest text-slate-500 mb-1">
                Your Commitment Amount
              </div>
              <div className="text-5xl font-black tracking-tight text-white">
                ${activeAmount.toLocaleString()}
              </div>
              <div className="text-xs font-mono uppercase tracking-widest text-blue-400 mt-2">
                ⚡ Allocated 100% to Active Field Assets
              </div>
            </div>

            {/* Impact Statement Engine */}
            <div className="min-h-[70px] mb-8 border-l-2 border-yellow-500/60 pl-4 text-xs text-slate-400 leading-relaxed font-normal">
              <AnimatePresence mode="wait">
                {selectedTier ? (
                  <motion.div
                    key={selectedTier.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <span className="text-white font-bold block text-sm mb-1">{selectedTier.tagline}</span>
                    Every single month, your deployment directly supports: {selectedTier.metrics}.
                  </motion.div>
                ) : customAmount && parseFloat(customAmount) > 0 ? (
                  <motion.div
                    key="custom-active"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-slate-300 font-medium"
                  >
                    Custom configuration: Flexible financing allocation. Your custom injection will scale emergency relief pools across current high-priority field environments.
                  </motion.div>
                ) : (
                  <motion.div key="fallback" className="text-slate-500 italic">
                    Please specify an impact parameter block or enter an custom allocation scale to generate a verification forecast summary.
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Submission Mechanism */}
            <button
              type="submit"
              disabled={activeAmount <= 0 || isSubmitting}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 disabled:from-slate-800 disabled:to-slate-800 text-white disabled:text-slate-600 font-black uppercase italic tracking-wider text-sm py-4 rounded-xl transition-all duration-300 shadow-[0_0_30px_rgba(59,130,246,0.15)] disabled:shadow-none flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Initiating Gateway Integration...
                </>
              ) : (
                `Complete My ${isMonthly ? 'Monthly' : 'One-Time'} Donation`
              )}
            </button>
          </form>

          {/* 🛡️ ASSURANCE BLOCK BELOW BOX */}
          <div className="mt-6 p-6 bg-slate-900/20 border border-slate-900 rounded-2xl">
            <div className="flex items-center gap-3 mb-2">
              <svg className="w-5 h-5 text-yellow-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <h4 className="text-sm font-bold text-white uppercase tracking-wide">Donor Transparency Assurance</h4>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-normal">
              We commit to utilizing **at least 85%** of all public donations directly on field programs. Donors receive quarterly impact reports itemizing exactly how their funds were deployed alongside verified stories from the field.
            </p>
          </div>
        </div>

      </section>
    </main>
  );
}