'use client';

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { FormInput } from "../shared/FormInput";
import { PartnerSchema, PartnerFormValues, PARTNER_TYPES } from "@/app/_constantsTypes/Partner";

export default function PartnerForm() {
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
    w-full bg-white/5 border rounded-xl px-5 py-4 outline-none transition-all text-white
    ${hasError ? "border-red-500/50 bg-red-500/5" : "border-white/10 focus:border-yellow-400 focus:bg-white/10"}
  `;

  return (
    <section className="py-24 bg-slate-950">
      <div className="container mx-auto px-6 max-w-3xl">
        <header className="text-center mb-16">
          <h2 className="text-4xl font-black italic uppercase text-white">
            Partner <span className="text-yellow-400">Request</span>
          </h2>
          <p className="text-slate-500 mt-2">Lightweight, encrypted transmission protocol.</p>
        </header>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <FormInput label="Entity Name" error={errors.orgName?.message}>
              <input 
                {...register("orgName")} 
                placeholder="Organization/Individual"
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
                className={`${inputStyles(!!errors.partnerType)} appearance-none cursor-pointer`}
                style={{ colorScheme: 'dark' }}
              >
                <option value="" disabled className="text-slate-500">Select Category</option>
                {PARTNER_TYPES.map(t => (
                  <option key={t.value} value={t.value} className="bg-slate-900 text-white">
                    {t.label}
                  </option>
                ))}
              </select>
              {/* Custom Arrow for select to ensure visibility */}
              <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-500">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </FormInput>

          <FormInput label="Message" error={errors.message?.message}>
            <textarea 
              {...register("message")} 
              rows={4}
              placeholder="How can we build together?"
              className={`${inputStyles(!!errors.message)} resize-none`} 
            />
          </FormInput>

          <motion.button
            whileHover={{ y: -2, scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            disabled={isSubmitting}
            className="w-full py-5 rounded-xl font-black uppercase tracking-widest bg-yellow-400 text-slate-950 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-lg shadow-yellow-400/10"
          >
            {isSubmitting ? "Submitting..." : "Submit Proposal"}
          </motion.button>
        </form>
      </div>
    </section>
  );
}