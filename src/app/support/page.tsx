'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Phone, MapPin, ChevronDown, Send, 
  // CheckCircle 
} from 'lucide-react';
import { FAQ_DATA, CONTACT_METHODS, GLOBAL_VARIANTS } from '@/app/_constantsTypes/ContentRegistry';
import { useSupport } from '@/app/_hooks/useSupport';
import { SITE_THEME } from '@/app/_constantsTypes/ContentRegistry';
import { useState } from 'react';
// import Vasertile from '../_components/charityHome/Vasertile';


const SupportPage = () => {
  const { activeFaq, toggleFaq, 
    // subscribed, setSubscribed,
    //  handleDirectSubmit 
    } = useSupport();

  // Helper to map string icon names to Lucide components
  const IconMap: any = { Mail: <Mail />, Phone: <Phone />, MapPin: <MapPin /> };

  const [supportLoading, setSupportLoading] = useState(false);

const handleDirectSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  setSupportLoading(true);
  
  const formData = new FormData(e.currentTarget);
  const payload = {
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject") || "General Inquiry",
    message: formData.get("message")
  };

  try {
    const res = await fetch("/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      alert("Inquiry transmitted seamlessly to our team!");
      (e.target as HTMLFormElement).reset();
    } else {
      alert("Transmission failed. Please review data logs.");
    }
  } catch (err) {
    console.error(err);
  } finally {
    setSupportLoading(false);
  }
};

  return (
    <div className="bg-slate-950 text-white min-h-screen selection:bg-yellow-400 selection:text-black">
      
      {/* HERO SECTION */}
      <section className="py-20 bg-gradient-to-b from-blue-900/20 to-slate-950">
        <motion.div 
          className="container mx-auto px-6 text-center"
          variants={GLOBAL_VARIANTS.container}
          initial="hidden" animate="visible"
        >
          <motion.h1 variants={GLOBAL_VARIANTS.itemFadeUp} className="text-4xl md:text-6xl font-black mb-4 uppercase italic">
            How Can We <span className="text-yellow-400">Help?</span>
          </motion.h1>
          <motion.p variants={GLOBAL_VARIANTS.itemFadeUp} className="text-slate-400 max-w-2xl mx-auto font-medium">
            Whether you have a question about our projects or want to explore partnership opportunities, our team is active and ready.
          </motion.p>
        </motion.div>
      </section>

      <section className="py-12 container mx-auto px-6">
        <div className="grid lg:grid-cols-3 gap-12">
          
          {/* 1. CONTACT INFO CARDS */}
          <div className="space-y-6">
            <h2 className="text-2xl font-black uppercase tracking-tighter mb-8">Base Communications</h2>
            {CONTACT_METHODS.map((method) => (
              <motion.a
                href={method.link}
                key={method.title} 
                whileHover={{ x: 10 }}
                className="flex gap-4 p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-yellow-400/30 transition-all cursor-default"
              >
                <div className="text-yellow-400">{IconMap[method.icon]}</div>
                <div>
                  <h3 className="font-bold uppercase text-xs tracking-widest text-yellow-400/80">{method.title}</h3>
                  <p className="text-slate-100 font-bold">{method.detail}</p>
                  <p className="text-[10px] text-slate-500 mt-1 uppercase font-black">{method.sub}</p>
                </div>
              </motion.a>
            ))}
          </div>

          {/* 2. SUPPORT FORM */}

          <motion.div 
  initial={{ opacity: 0, scale: 0.95 }}
  whileInView={{ opacity: 1, scale: 1 }}
  className="lg:col-span-2 bg-white/5 p-8 rounded-[2.5rem] border border-white/10 backdrop-blur-md"
>
  <h2 className="text-2xl font-black mb-6 uppercase text-white">Send Message</h2>

  <form className="grid md:grid-cols-2 gap-6" onSubmit={handleDirectSubmit}>
    <div className="space-y-2">
      <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Full Name</label>
      <input name="name" type="text" required placeholder="Okorie Adannaya Vivian" className="w-full bg-slate-900 border border-white/10 text-white rounded-xl px-4 py-3 focus:border-yellow-400 outline-none transition-all" />
    </div>

    <div className="space-y-2">
      <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Active Email Address</label>
      <input name="email" type="email" required placeholder="jane@example.com" className="w-full bg-slate-900 border border-white/10 text-white rounded-xl px-4 py-3 focus:border-yellow-400 outline-none transition-all" />
    </div>
    
    <div className="md:col-span-2 space-y-2"> 
      <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Sector / Subject</label>
      <div className="relative">
        <select name="subject" defaultValue="" className="w-full bg-slate-900 border border-white/10 text-white rounded-xl px-4 py-3 focus:border-yellow-400 outline-none transition-all appearance-none cursor-pointer" style={{ colorScheme: 'dark' }}>
          <option value="" disabled>General Inquiry👇</option>
          <option value="Donation Issue">Donation Issue</option>
          <option value="Volunteer Application">Volunteer Application</option>
          <option value="Partnership Proposal">Partnership Proposal</option>
        </select> 
        <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-500">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"/></svg>
        </div>
      </div>
    </div>

    <div className="md:col-span-2 space-y-2">
      <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Describe your Message (In-Details)</label>
      <textarea name="message" required placeholder="Kindly type in your message here...." rows={4} className="w-full bg-slate-900 border border-white/10 text-white rounded-xl px-4 py-3 focus:border-yellow-400 outline-none transition-all resize-none" />
    </div>

    <motion.button
      type="submit" 
      disabled={supportLoading}
      whileHover={!supportLoading ? { scale: 1.02 } : {}}
      whileTap={!supportLoading ? { scale: 0.98 } : {}}
      className="md:col-span-2 py-4
       rounded-xl font-black text-slate-950 flex justify-center items-center gap-2 hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed transition-all uppercase tracking-widest text-xs cursor-pointer shadow-lg w-full border-none"
      style={{ background: SITE_THEME.gold }}
    >
      {supportLoading ? (
        "Transmitting Secure Message..."
      ) : (
        <>
          <Send size={16} /> Send Us A Message
        </>
      )}
    </motion.button>
  </form>
</motion.div>

          {/* <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            className="lg:col-span-2 bg-white/5 p-8 rounded-[2.5rem] border border-white/10 backdrop-blur-md"
          >
            <h2 className="text-2xl font-black mb-6 uppercase">Send Message</h2>

            <form className="grid md:grid-cols-2 gap-6" onSubmit={handleDirectSubmit}>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Full Name</label>
                <input name="name" type="text" required placeholder="Okorie Adannaya Vivian" className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 focus:border-yellow-400 outline-none transition-all" />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Active Email Address</label>
                <input name="email" type="email" required placeholder="jane@example.com" className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 focus:border-yellow-400 outline-none transition-all" />
              </div>
              
              <div className="md:col-span-2 space-y-2"> 
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Sector / Subject</label>
                <select name="subject" className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 focus:border-yellow-400 outline-none transition-all appearance-none">
                  <option value="" disabled >General Inquiry👇</option>
                  <option>Donation Issue</option>
                  <option>Volunteer Application</option>
                  <option>Partnership Proposal</option>
                </select> 
              </div>

              <div className="md:col-span-2 space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Describe your Message (In-Details)</label>
                <textarea name="message" required placeholder="Kindly type in your message here...." rows={4} className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 focus:border-yellow-400 outline-none transition-all resize-none" />
              </div>

              <motion.a
                href="mailto:support@charity.org?subject=Inquiry" // Pre-fills subject!
                type="submit" 
                whileHover={{ scale: 1.05, boxShadow: `0 0 25px` }}
                className="md:col-span-2 py-4 rounded-xl font-black text-slate-950 flex justify-center items-center gap-2 hover:brightness-110 active:scale-95 transition-all uppercase tracking-widest text-xs"
                style={{ background: SITE_THEME.gold }}
              >
                <Send size={16} /> Send Us A Message
              </motion.a>
            </form>
          </motion.div> */}
        </div>
      </section>

      {/* 3. FAQ SECTION */}
      <section className="py-24 bg-slate-900/30">
        <div className="container mx-auto px-6 max-w-3xl">
          <h2 className="text-3xl font-black text-center mb-12 uppercase italic tracking-tighter">Knowledge Base (FAQ)</h2>
          <div className="space-y-4">
            {FAQ_DATA.map((faq, i) => (
              <div key={i} className="border border-white/10 rounded-2xl overflow-hidden bg-white/5 backdrop-blur-sm">
                <button 
                  onClick={() => toggleFaq(i)}
                  className="w-full flex justify-between items-center p-6 text-left hover:bg-white/5 transition-all"
                >
                  <span className="font-bold text-sm uppercase tracking-tight">{faq.q}</span>
                  <ChevronDown className={`transition-transform duration-500 ${activeFaq === i ? 'rotate-180 text-yellow-400' : ''}`} />
                </button>
                <AnimatePresence>
                  {activeFaq === i && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <p className="p-6 text-slate-400 border-t border-white/5 bg-slate-900/50 text-sm leading-relaxed">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* <Vasertile /> */}
    </div>
  );
};

export default SupportPage;