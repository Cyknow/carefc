'use client';

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { CareersService, ApplicationReceipt } from "@/app/_services/careersService";

function getStatusStyle(status: string) {
  switch (status.toLowerCase()) {
    case "approved":
    case "hired":
      return "text-emerald-400 border-emerald-400/30 bg-emerald-400/10";
    case "rejected":
      return "text-red-400 border-red-400/30 bg-red-400/10";
    case "under evaluation":
    default:
      return "text-yellow-400 border-yellow-400/30 bg-yellow-400/10";
  }
}

export default function UserApplicationsDashboard() {
  const [applications, setApplications] = useState<ApplicationReceipt[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Fetch via Isolated Data Engine abstraction
    setApplications(CareersService.getApplications());
  }, []);

  if (!mounted) return <div className="max-w-4xl mx-auto h-48 bg-white/5 animate-pulse rounded-[2.5rem]" />;

  return (
    <section className="bg-slate-950 text-white p-6 md:p-10 rounded-[2.5rem] border border-white/5 backdrop-blur-md max-w-4xl mx-auto mt-12">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6 mb-8">
        <div>
          <h3 className="text-xl font-black uppercase italic tracking-tight">
            Application <span className="text-yellow-400">Pipeline</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">Tracking your active field deployment submissions and credentials validation.</p>
        </div>
        <div className="text-right">
          <span className="text-[10px] font-mono bg-white/5 border border-white/10 px-3 py-1.5 rounded-full text-slate-300">
            Total Submissions: {applications.length}
          </span>
        </div>
      </header>

      {applications.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-white/10 rounded-2xl bg-white/5">
          <p className="text-sm text-slate-400">No active applications found on this profile node.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <motion.div 
              key={app.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900/50 to-slate-950 border border-white/10 relative overflow-hidden group"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-slate-500 font-bold">[{app.id}]</span>
                  <h4 className="text-base font-bold tracking-tight text-white group-hover:text-yellow-400 transition-colors">
                    {app.position}
                  </h4>
                </div>
                <span className={`text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full border ${getStatusStyle(app.status)}`}>
                  ● {app.status}
                </span>
              </div>

              <div className="grid md:grid-cols-2 gap-4 items-center pt-4 border-t border-white/5 text-xs text-slate-400">
                <div>
                  <span className="text-slate-500">Transmission Date:</span> <span className="font-medium text-slate-300">{app.submittedAt}</span>
                </div>
                
                <div className="flex flex-wrap md:justify-end gap-2">
                  {app.files.map((file: string, idx: number) => (
                    <div key={idx} className="flex items-center gap-1.5 bg-white/5 border border-white/5 rounded-md px-2.5 py-1 text-[11px] font-mono text-slate-300">
                      <span className="max-w-[120px] truncate">{file}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}


// 'use client';

// import React, { useState, useEffect } from "react";
// import { motion } from "framer-motion";

// export default function UserApplicationsDashboard() {
//   const [applications, setApplications] = useState<any[]>([]);
//   const [mounted, setMounted] = useState(false);

//   useEffect(() => {
//     setMounted(true);
//     // Fetch live synchronized items from client memory storage
//     const syncApps = localStorage.getItem("weren_user_applications");
//     if (syncApps) {
//       setApplications(JSON.parse(syncApps));
//     }
//   }, []);

//   if (!mounted) return <div className="max-w-4xl mx-auto h-48 bg-white/5 animate-pulse rounded-[2.5rem]" />;

//   return (
//     <section className="bg-slate-950 text-white p-6 md:p-10 rounded-[2.5rem] border border-white/5 backdrop-blur-md max-w-4xl mx-auto mt-12">
//       <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6 mb-8">
//         <div>
//           <h3 className="text-xl font-black uppercase italic tracking-tight">
//             Application <span className="text-yellow-400">Pipeline</span>
//           </h3>
//           <p className="text-xs text-slate-400 mt-0.5">Tracking your active field deployment submissions and credentials validation.</p>
//         </div>
//         <div className="text-right">
//           <span className="text-[10px] font-mono bg-white/5 border border-white/10 px-3 py-1.5 rounded-full text-slate-300">
//             Total Submissions: {applications.length}
//           </span>
//         </div>
//       </header>

//       {applications.length === 0 ? (
//         <div className="text-center py-12 border border-dashed border-white/10 rounded-2xl bg-white/5">
//           <p className="text-sm text-slate-400">No active applications found on this profile node.</p>
//         </div>
//       ) : (
//         <div className="space-y-4">
//           {applications.map((app) => (
//             <motion.div 
//               key={app.id}
//               initial={{ opacity: 0, y: 10 }}
//               animate={{ opacity: 1, y: 0 }}
//               className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900/50 to-slate-950 border border-white/10 relative overflow-hidden group"
//             >
//               <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
//                 <div className="flex items-center gap-3">
//                   <span className="text-xs font-mono text-slate-500 font-bold">[{app.id}]</span>
//                   <h4 className="text-base font-bold tracking-tight text-white group-hover:text-yellow-400 transition-colors">
//                     {app.position}
//                   </h4>
//                 </div>
//                 <span className={`text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full border ${app.statusColor}`}>
//                   ● {app.status}
//                 </span>
//               </div>

//               <div className="grid md:grid-cols-2 gap-4 items-center pt-4 border-t border-white/5 text-xs text-slate-400">
//                 <div>
//                   <span className="text-slate-500">Transmission Date:</span> <span className="font-medium text-slate-300">{app.submittedAt}</span>
//                 </div>
                
//                 <div className="flex flex-wrap md:justify-end gap-2">
//                   {app.files.map((file: string, idx: number) => (
//                     <div key={idx} className="flex items-center gap-1.5 bg-white/5 border border-white/5 rounded-md px-2.5 py-1 text-[11px] font-mono text-slate-300">
//                       <span className="max-w-[120px] truncate">{file}</span>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             </motion.div>
//           ))}
//         </div>
//       )}
//     </section>
//   );
// }