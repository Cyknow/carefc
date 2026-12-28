"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { sendFormToInbox } from "@/app/_actions/email";
import { CareersService } from "@/app/_services/careersService";

interface JobDetails {
  id?: string;
  title?: string;
  department?: string;
}

interface ApplicationFormProps {
  jobDetails?: JobDetails;
}

// Convert File object to Base64 String
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
}

export default function AdvancedJobApplicationForm({ jobDetails }: ApplicationFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Current User Session State
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Form Field States
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [position, setPosition] = useState(jobDetails?.title || "");
  const [skillInput, setSkillInput] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [coverLetter, setCoverLetter] = useState("");

  // File Payload States
  const [cvFile, setCvFile] = useState<{ name: string; base64: string } | null>(null);
  const [docFile, setDocFile] = useState<{ name: string; base64: string } | null>(null);

  // Processing States
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // 1. Initial Session & Pending State Restoration
  useEffect(() => {
    const user = CareersService.getCurrentUser();
    if (user) {
      setCurrentUser(user);
      if (user.name) setFullName(user.name);
      if (user.email) setEmail(user.email);
    }

    // Restore cached application if returning from Auth flow
    const pendingApp = CareersService.getCachedPendingApplication();
    const isReturningFromAuth = searchParams.get("action") === "submit_pending";

    if (pendingApp && (isReturningFromAuth || user)) {
      const { formData: data, cvFile: savedCv, docFile: savedDoc } = pendingApp;
      if (data.fullName) setFullName(data.fullName);
      if (data.email) setEmail(data.email);
      if (data.phone) setPhone(data.phone);
      if (data.position) setPosition(data.position);
      if (data.skills) setSkills(data.skills);
      if (data.linkedinUrl) setLinkedinUrl(data.linkedinUrl);
      if (data.coverLetter) setCoverLetter(data.coverLetter);

      if (savedCv) setCvFile(savedCv);
      if (savedDoc) setDocFile(savedDoc);
    }
  }, [searchParams]);

  // Skill Handlers
  const handleAddSkill = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = skillInput.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills((prev) => [...prev, trimmed]);
      setSkillInput("");
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills((prev) => prev.filter((s) => s !== skillToRemove));
  };

  // File Input Handlers (Converts files to Base64 immediately)
  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: React.Dispatch<React.SetStateAction<{ name: string; base64: string } | null>>
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setErrorMessage(`File ${file.name} exceeds 5MB limit.`);
        return;
      }
      const base64 = await fileToBase64(file);
      setter({ name: file.name, base64 });
    }
  };

  // 2. Main Form Submission Flow
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const activePosition = jobDetails?.title || position;

    if (!activePosition) {
      setErrorMessage("Please select a target position.");
      setSubmitting(false);
      return;
    }

    const applicationData = {
      fullName: fullName || currentUser?.name || "",
      email: email || currentUser?.email || "",
      phone,
      position: activePosition,
      skills,
      linkedinUrl,
      coverLetter,
    };

    // --- GATEKEEPER CHECK: Is User Authenticated? ---
    if (!currentUser) {
      // Cache form state and files as base64 in localStorage
      CareersService.cachePendingApplication({
        formData: applicationData,
        cvFile,
        docFile,
      });

      localStorage.setItem("post_auth_redirect", "/careers?action=submit_pending");
      router.push("/auth/signup");
      return;
    }

    // --- SUBMISSION FLOW FOR AUTHENTICATED USERS ---
    try {
      const attachments: { name: string; base64: string }[] = [];
      if (cvFile) attachments.push(cvFile);
      if (docFile) attachments.push(docFile);

      // 1. Dispatch Application to HR Inbox & Admin BCC
      const adminDispatch = await sendFormToInbox({
        formType: "JOB_APPLICATION",
        senderEmail: currentUser.email,
        subject: `📄 New Application: ${activePosition} - ${currentUser.name || currentUser.email}`,
        submissionData: {
          ...applicationData,
          skills: skills.join(", "),
        },
        attachments,
      });

      if (!adminDispatch.success) {
        throw new Error(adminDispatch.error || "Failed to dispatch application to review board.");
      }

      // 2. Dispatch Confirmation Email to Applicant
      await sendFormToInbox({
        formType: "ENQUIRY",
        senderEmail: currentUser.email,
        subject: `✅ Application Received: ${activePosition}`,
        submissionData: {
          fullName: currentUser.name || "Applicant",
          message: `Dear ${currentUser.name || "Applicant"},\n\nWe have received your application for the ${activePosition} position.\n\nOur recruitment team will review your qualifications and supporting documents.\n\nThank you for choosing Weren Care.`,
        },
      });

      // 3. Commit Receipt to Dashboard & Purge Pending Cache
      const fileNames = attachments.map((a) => a.name);
      CareersService.commitApplicationReceipt(activePosition, fileNames);
      CareersService.purgePendingApplication();

      setSuccessMessage("Application submitted successfully! Redirecting to your dashboard...");

      setTimeout(() => {
        router.push("/userDb");
      }, 2000);
    } catch (err: any) {
      setErrorMessage(err.message || "An error occurred while sending your application.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-slate-950 p-8 rounded-2xl border border-white/10 text-slate-100 shadow-2xl my-8">
      <div className="mb-6 border-b border-white/10 pb-4">
        <span className="text-xs font-bold uppercase tracking-wider text-yellow-400">
          Career Opportunity Application
        </span>
        <h2 className="text-2xl font-black text-white mt-1">
          {jobDetails?.title || "Operational Field Position"}
        </h2>
        {jobDetails?.department && (
          <p className="text-xs text-slate-400 mt-0.5">Department: {jobDetails.department}</p>
        )}
      </div>

      {errorMessage && (
        <div className="mb-6 p-4 rounded-xl text-xs font-semibold bg-rose-500/10 border border-rose-500/30 text-rose-400">
          ⚠️ {errorMessage}
        </div>
      )}

      {successMessage && (
        <div className="mb-6 p-4 rounded-xl text-xs font-semibold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
          🎉 {successMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Full Name & Email */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
              Full Legal Name <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enoch Jason"
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:border-yellow-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
              Email Address <span className="text-rose-400">*</span>
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:border-yellow-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Position Selection (Fallback if no jobDetails prop) */}
        {!jobDetails?.title && (
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
              Target Position <span className="text-rose-400">*</span>
            </label>
            <select
              required
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-300 focus:border-yellow-400 focus:outline-none"
            >
              <option value="" disabled hidden>
                Select Target Field Position
              </option>
              <option value="Medical Deployment Officer">Medical Deployment Officer</option>
              <option value="Field Logistics Manager">Field Logistics Manager</option>
              <option value="Crisis Relief Volunteer">Crisis Relief Volunteer</option>
              <option value="Regional Program Director">Regional Program Director</option>
            </select>
          </div>
        )}

        {/* Phone & LinkedIn */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
              Contact Phone
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (555) 000-0000"
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:border-yellow-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
              LinkedIn / Portfolio Link
            </label>
            <input
              type="url"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              placeholder="https://linkedin.com/in/username"
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:border-yellow-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Dynamic Skills Tracker */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
            Skills & Competencies
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              placeholder="e.g. Trauma Care, Supply Chain (press Enter to add)"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddSkill();
                }
              }}
              className="flex-1 bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:border-yellow-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => handleAddSkill()}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold"
            >
              Add
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {skills.map((skill, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-yellow-400/10 border border-yellow-400/30 text-yellow-300 rounded-lg text-xs font-medium"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(skill)}
                  className="hover:text-rose-400 text-slate-400 font-bold ml-1"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Cover Statement */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
            Cover Statement / Motivation <span className="text-rose-400">*</span>
          </label>
          <textarea
            required
            rows={4}
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            placeholder="Introduce yourself and explain why you are a great fit..."
            className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:border-yellow-400 focus:outline-none"
          />
        </div>

        {/* File Attachments */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 border border-dashed border-white/15 rounded-xl bg-slate-900/50">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
              Upload CV / Resume (PDF/DOCX) <span className="text-rose-400">*</span>
            </label>
            <input
              type="file"
              required={!cvFile}
              accept=".pdf,.doc,.docx"
              onChange={(e) => handleFileChange(e, setCvFile)}
              className="w-full text-xs text-slate-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-yellow-400 file:text-slate-950 hover:file:bg-yellow-300 cursor-pointer"
            />
            {cvFile && (
              <p className="text-[11px] text-emerald-400 font-semibold mt-2 truncate">
                ✓ {cvFile.name}
              </p>
            )}
          </div>

          <div className="p-4 border border-dashed border-white/15 rounded-xl bg-slate-900/50">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
              Supporting Document (Certificates/ID)
            </label>
            <input
              type="file"
              accept=".pdf,.doc,.docx,.jpg,.png"
              onChange={(e) => handleFileChange(e, setDocFile)}
              className="w-full text-xs text-slate-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-slate-200 hover:file:bg-slate-700 cursor-pointer"
            />
            {docFile && (
              <p className="text-[11px] text-emerald-400 font-semibold mt-2 truncate">
                ✓ {docFile.name}
              </p>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-bold text-sm rounded-xl transition disabled:bg-slate-800 disabled:text-slate-600 shadow-lg shadow-yellow-400/10 mt-2"
        >
          {submitting ? (
            "Processing Application Payload..."
          ) : !currentUser ? (
            "Continue to Auth & Complete Profile"
          ) : (
            "Submit Final Job Application"
          )}
        </button>
      </form>
    </div>
  );
}




// "use client";

// import React, { useState, useEffect } from "react";
// import { useRouter, useSearchParams } from "next/navigation";
// import { sendFormToInbox } from "@/app/_actions/email";

// interface JobDetails {
//   id: string;
//   title: string;
//   department?: string;
// }

// interface ApplicationFormProps {
//   jobDetails: JobDetails;
// }

// // Helper: Convert File object to Base64 String
// function fileToBase64(file: File): Promise<string> {
//   return new Promise((resolve, reject) => {
//     const reader = new FileReader();
//     reader.readAsDataURL(file);
//     reader.onload = () => resolve(reader.result as string);
//     reader.onerror = (error) => reject(error);
//   });
// }

// export default function AdvancedJobApplicationForm({ jobDetails }: ApplicationFormProps) {
//   const router = useRouter();
//   const searchParams = useSearchParams();

//   // Current User Session State
//   const [currentUser, setCurrentUser] = useState<any>(null);

//   // Form Field States
//   const [fullName, setFullName] = useState("");
//   const [email, setEmail] = useState("");
//   const [phone, setPhone] = useState("");
//   const [coverLetter, setCoverLetter] = useState("");
//   const [linkedinUrl, setLinkedinUrl] = useState("");
  
//   // File Payload States
//   const [cvFile, setCvFile] = useState<File | null>(null);
//   const [docFile, setDocFile] = useState<File | null>(null);

//   // Status & UI Processing States
//   const [submitting, setSubmitting] = useState(false);
//   const [errorMessage, setErrorMessage] = useState<string | null>(null);
//   const [successMessage, setSuccessMessage] = useState<string | null>(null);

//   // 1. Initial Lifecycle & Pending State Restoration
//   useEffect(() => {
//     if (typeof window === "undefined") return;

//     // Load active session
//     const storedUser = localStorage.getItem("weren_user");
//     let userObj = null;
//     if (storedUser) {
//       try {
//         userObj = JSON.parse(storedUser);
//         setCurrentUser(userObj);
//         if (userObj.name) setFullName(userObj.name);
//         if (userObj.email) setEmail(userObj.email);
//       } catch {
//         setCurrentUser(null);
//       }
//     }

//     // Check if returning from Signup / Profile Update flow
//     const pendingAppData = localStorage.getItem("weren_pending_application");
//     const isReturningFromAuth = searchParams.get("action") === "submit_pending";

//     if (pendingAppData && (isReturningFromAuth || userObj)) {
//       try {
//         const parsedPending = JSON.parse(pendingAppData);
//         if (parsedPending.formData) {
//           if (parsedPending.formData.phone) setPhone(parsedPending.formData.phone);
//           if (parsedPending.formData.coverLetter) setCoverLetter(parsedPending.formData.coverLetter);
//           if (parsedPending.formData.linkedinUrl) setLinkedinUrl(parsedPending.formData.linkedinUrl);
//         }
//       } catch (err) {
//         console.error("Failed to restore pending application payload", err);
//       }
//     }
//   }, [searchParams]);

//   // 2. Main Form Submission Flow
//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setSubmitting(true);
//     setErrorMessage(null);
//     setSuccessMessage(null);

//     // Prepare current form input state
//     const applicationPayload = {
//       fullName: fullName || currentUser?.name || "",
//       applicantEmail: email || currentUser?.email || "",
//       phone,
//       coverLetter,
//       linkedinUrl,
//       position: jobDetails.title,
//       jobId: jobDetails.id,
//     };

//     // --- GATEKEEPER CHECK: Is User Authenticated? ---
//     if (!currentUser) {
//       // Save pending application state to LocalStorage
//       localStorage.setItem(
//         "weren_pending_application",
//         JSON.stringify({
//           jobDetails,
//           formData: applicationPayload,
//         })
//       );
      
//       // Set post-authentication target redirect
//       localStorage.setItem("post_auth_redirect", "/update-profile");
      
//       // Redirect unauthenticated applicant to Signup Gateway
//       router.push("/auth/signup");
//       return;
//     }

//     // --- SUBMISSION FLOW FOR AUTHENTICATED USERS ---
//     try {
//       // Process File Attachments
//       const attachments: { name: string; base64: string }[] = [];

//       if (cvFile) {
//         const cvBase64 = await fileToBase64(cvFile);
//         attachments.push({
//           name: cvFile.name || `Resume_${currentUser.name || "Applicant"}.pdf`,
//           base64: cvBase64,
//         });
//       }

//       if (docFile) {
//         const docBase64 = await fileToBase64(docFile);
//         attachments.push({
//           name: docFile.name || `Supporting_Document_${currentUser.name || "Applicant"}.pdf`,
//           base64: docBase64,
//         });
//       }

//       // 1. Dispatch Full Application + Base64 Attachments to HR & Admin
//       const adminDispatch = await sendFormToInbox({
//         formType: "JOB_APPLICATION",
//         senderEmail: currentUser.email,
//         subject: `📄 New Job Application: ${jobDetails.title} - ${currentUser.name || currentUser.email}`,
//         submissionData: applicationPayload,
//         attachments,
//       });

//       if (!adminDispatch.success) {
//         throw new Error(adminDispatch.error || "Failed to dispatch application to review board.");
//       }

//       // 2. Dispatch Receipt Confirmation Email to Applicant (Non-blocking)
//       await sendFormToInbox({
//         formType: "ENQUIRY",
//         senderEmail: currentUser.email,
//         subject: `✅ Application Received: ${jobDetails.title}`,
//         submissionData: {
//           fullName: currentUser.name || "Applicant",
//           message: `Dear ${currentUser.name || "Applicant"},\n\nWe have successfully received your application for the ${jobDetails.title} position at Weren Care.\n\nOur recruitment team will review your qualifications and supporting documents. If your profile matches our requirements, we will reach out with the next steps.\n\nThank you for choosing Weren Care.`,
//         },
//       });

//       // 3. Clear pending state and notify user
//       localStorage.removeItem("weren_pending_application");
//       setSuccessMessage("Application submitted successfully! Redirecting to your dashboard...");

//       // 4. Redirect to Dashboard
//       setTimeout(() => {
//         router.push("/userDb");
//       }, 2000);

//     } catch (err: any) {
//       setErrorMessage(err.message || "An error occurred while transmitting your application.");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   return (
//     <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl shadow-sm border border-gray-100 my-8">
//       <div className="mb-6 border-b border-gray-100 pb-4">
//         <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
//           Career Opportunity Application
//         </span>
//         <h2 className="text-2xl font-black text-blue-950 mt-1">
//           {jobDetails.title}
//         </h2>
//         {jobDetails.department && (
//           <p className="text-xs text-gray-500 mt-0.5">Department: {jobDetails.department}</p>
//         )}
//       </div>

//       {errorMessage && (
//         <div className="mb-6 p-4 rounded-xl text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
//           ⚠️ {errorMessage}
//         </div>
//       )}

//       {successMessage && (
//         <div className="mb-6 p-4 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
//           🎉 {successMessage}
//         </div>
//       )}

//       <form onSubmit={handleSubmit} className="space-y-6">
//         {/* Full Name & Email Fields */}
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//           <div>
//             <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">
//               Full Legal Name <span className="text-red-500">*</span>
//             </label>
//             <input
//               type="text"
//               required
//               value={fullName}
//               onChange={(e) => setFullName(e.target.value)}
//               placeholder="Enoch Jason"
//               className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm text-black focus:ring-2 focus:ring-blue-900 focus:outline-none"
//             />
//           </div>

//           <div>
//             <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">
//               Email Address <span className="text-red-500">*</span>
//             </label>
//             <input
//               type="email"
//               required
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               placeholder="name@example.com"
//               className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm text-black focus:ring-2 focus:ring-blue-900 focus:outline-none"
//             />
//           </div>
//         </div>

//         {/* Contact Phone & LinkedIn Profile */}
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//           <div>
//             <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">
//               Contact Phone Number
//             </label>
//             <input
//               type="tel"
//               value={phone}
//               onChange={(e) => setPhone(e.target.value)}
//               placeholder="+1 (555) 000-0000"
//               className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm text-black focus:ring-2 focus:ring-blue-900 focus:outline-none"
//             />
//           </div>

//           <div>
//             <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">
//               LinkedIn Profile / Portfolio Link
//             </label>
//             <input
//               type="url"
//               value={linkedinUrl}
//               onChange={(e) => setLinkedinUrl(e.target.value)}
//               placeholder="https://linkedin.com/in/username"
//               className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm text-black focus:ring-2 focus:ring-blue-900 focus:outline-none"
//             />
//           </div>
//         </div>

//         {/* Cover Letter / Statement of Purpose */}
//         <div>
//           <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">
//             Cover Statement / Motivation Message <span className="text-red-500">*</span>
//           </label>
//           <textarea
//             required
//             rows={4}
//             value={coverLetter}
//             onChange={(e) => setCoverLetter(e.target.value)}
//             placeholder="Introduce yourself and explain why you are a great fit for this position..."
//             className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm text-black focus:ring-2 focus:ring-blue-900 focus:outline-none"
//           />
//         </div>

//         {/* File Attachments: CV & Supporting Documents */}
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
//           <div className="p-4 border border-dashed border-gray-300 rounded-xl bg-gray-50">
//             <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
//               Upload CV / Resume (PDF/DOCX) <span className="text-red-500">*</span>
//             </label>
//             <input
//               type="file"
//               required={!cvFile}
//               accept=".pdf,.doc,.docx"
//               onChange={(e) => setCvFile(e.target.files?.[0] || null)}
//               className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-950 file:text-white hover:file:bg-blue-900 cursor-pointer"
//             />
//             {cvFile && (
//               <p className="text-[11px] text-emerald-600 font-semibold mt-2">
//                 ✓ Attached: {cvFile.name}
//               </p>
//             )}
//           </div>

//           <div className="p-4 border border-dashed border-gray-300 rounded-xl bg-gray-50">
//             <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
//               Supporting Document (Certificates/ID)
//             </label>
//             <input
//               type="file"
//               accept=".pdf,.doc,.docx,.jpg,.png"
//               onChange={(e) => setDocFile(e.target.files?.[0] || null)}
//               className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-gray-800 file:text-white hover:file:bg-gray-700 cursor-pointer"
//             />
//             {docFile && (
//               <p className="text-[11px] text-emerald-600 font-semibold mt-2">
//                 ✓ Attached: {docFile.name}
//               </p>
//             )}
//           </div>
//         </div>

//         {/* Dynamic Action Trigger */}
//         <div className="pt-4">
//           <button
//             type="submit"
//             disabled={submitting}
//             className="w-full py-3.5 bg-blue-950 text-white font-bold text-sm rounded-xl shadow-md hover:bg-blue-900 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
//           >
//             {submitting ? (
//               <span className="flex items-center justify-center gap-2">
//                 <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24">
//                   <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
//                   <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
//                 </svg>
//                 Processing Application Payload...
//               </span>
//             ) : !currentUser ? (
//               "Continue to Auth & Complete Profile"
//             ) : (
//               "Submit Final Job Application"
//             )}
//           </button>
//         </div>
//       </form>
//     </div>
//   );
// }




// 'use client';

// import React, { useState, useEffect } from "react";
// import { motion } from "framer-motion";
// import { useRouter } from "next/navigation";
// import { CareersService } from "@/app/_services/careersService";
// import { sendFormToInbox } from "@/app/_actions/email";

// interface FilePayload {
//   name: string;
//   base64: string;
// }

// interface AdvancedApplicationFormProps {
//   timeTheme?: { accent: string };
//   GLOBAL_VARIANTS?: { itemFadeUp: any };
// }

// export default function AdvancedApplicationForm({ 
//   timeTheme = { accent: "#fbbf24" }, 
//   GLOBAL_VARIANTS = { itemFadeUp: { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } } } 
// }: AdvancedApplicationFormProps) {
//   const router = useRouter();
//   const [mounted, setMounted] = useState(false);
//   const [loading, setLoading] = useState(false);
  
//   const [userSession, setUserSession] = useState<{ isLoggedIn: boolean; userId?: string } | null>(null);

//   // Form Fields State
//   const [formData, setFormData] = useState({ name: "", email: "", position: "", message: "" });
//   const [cvFile, setCvFile] = useState<FilePayload | null>(null);
//   const [docFile, setDocFile] = useState<FilePayload | null>(null);

//   useEffect(() => {
//     setMounted(true);
    
//     // 1. Check identity via service abstract layer
//     const isLoggedIn = CareersService.isUserLoggedIn();
//     if (isLoggedIn) {
//       setUserSession({ isLoggedIn: true, userId: "user_98765" });
//     }

//     // 2. State Recovery Bridge Verification
//     const cachedApplication = CareersService.getCachedPendingApplication();
//     if (cachedApplication) {
//       setFormData(cachedApplication.formData);
//       setCvFile(cachedApplication.cvFile);
//       setDocFile(cachedApplication.docFile);
      
//       // Check if logged in AND profile completed before trying to auto-submit
//       const isProfileDone = localStorage.getItem("weren_profile_completed") === "true";
//       if (isLoggedIn && isProfileDone) {
//         autoSubmitRecoveredApplication(cachedApplication);
//       }
//     }
//   }, []);

//   const autoSubmitRecoveredApplication = async (payload: any) => {
//     setLoading(true);
//     try {
//       const attachmentsPayload = [];
//       if (payload.cvFile?.base64) attachmentsPayload.push(payload.cvFile);
//       if (payload.docFile?.base64) attachmentsPayload.push(payload.docFile);

//       const emailRes = await sendFormToInbox({
//         formType: "JOB_APPLICATION",
//         senderEmail: payload.formData.email, 
//         subject: `Dossier Transmission: Placement Request [${payload.formData.position}]`,
//         submissionData: {
//           fullName: payload.formData.name,
//           email: payload.formData.email,
//           position: payload.formData.position,
//           message: payload.formData.message,
//         },
//         attachments: attachmentsPayload
//       });

//       if (emailRes && !emailRes.success) throw new Error(emailRes.error || "Brevo dispatch failure.");

//       CareersService.commitApplicationReceipt(
//         payload.formData.position, 
//         [payload.cvFile?.name, payload.docFile?.name].filter(Boolean) as string[]
//       );

//       CareersService.purgePendingApplication();
//       alert(`🎉 Application Submitted Successfully! Confirmation emails dispatched.`);
      
//       router.push("/userDb");

//     } catch (err: any) {
//       console.error("Link processing crash during recovery:", err);
//       alert(`Application auto-recovery processing error: ${err.message}`);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleFileConversion = (e: React.ChangeEvent<HTMLInputElement>, type: "cv" | "doc") => {
//     const file = e.target.files?.[0];
//     if (!file) return;

//     if (file.size > 4.5 * 1024 * 1024) {
//       alert("File limit threshold exceeded. Please compress your file below 4.5MB.");
//       e.target.value = "";
//       return;
//     }

//     const reader = new FileReader();
//     reader.readAsDataURL(file);
//     reader.onload = () => {
//       const payload = { name: file.name, base64: reader.result as string };
//       if (type === "cv") setCvFile(payload);
//       if (type === "doc") setDocFile(payload);
//     };
//   };

//   const handleApplySubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();

//     if (!formData.name || !formData.email || !formData.position || !formData.message) {
//       alert("Please fill out all required fields before deploying application data.");
//       return;
//     }

//     // GATEWAY STEP 1: AUTHENTICATION CHECK
//     if (!userSession || !userSession.isLoggedIn) {
//       CareersService.cachePendingApplication({ formData, cvFile, docFile });
//       alert("🔒 Authentication Required: Stashing form inputs securely. Redirecting to account registration page...");
//       router.push("/auth/signup?redirect=/careers");
//       return;
//     }

//     // GATEWAY STEP 2: ACCOUNT PROFILE STATUS CHECK
//     const isProfileCompleted = localStorage.getItem("weren_profile_completed");
//     if (isProfileCompleted !== "true") {
//       CareersService.cachePendingApplication({ formData, cvFile, docFile });
//       alert("⚠️ Identity Setup Incomplete: Form progress cached. Redirecting to Profile Portal to finalize account metrics...");
//       router.push("/update-profile");
//       return;
//     }

//     setLoading(true);
//     try {
//       const attachmentsPayload = [];
//       if (cvFile?.base64) attachmentsPayload.push(cvFile);
//       if (docFile?.base64) attachmentsPayload.push(docFile);

//       const emailRes = await sendFormToInbox({
//         formType: "JOB_APPLICATION",
//         senderEmail: formData.email,
//         subject: `Dossier Transmission: Placement Request [${formData.position}]`,
//         submissionData: {
//           fullName: formData.name,
//           email: formData.email,
//           position: formData.position,
//           message: formData.message,
//         },
//         attachments: attachmentsPayload
//       });

//       if (emailRes && !emailRes.success) {
//         throw new Error(emailRes.error || "Mailing subsystem dropped verification payload strings.");
//       }

//       const fileNames = [cvFile?.name, docFile?.name].filter(Boolean) as string[];
//       CareersService.commitApplicationReceipt(formData.position, fileNames);

//       CareersService.purgePendingApplication();
      
//       alert(`🎉 Application Submitted Successfully! Confirmation logs have been wired directly to your email address and our operational HR inbox node.`);
      
//       setFormData({ name: "", email: "", position: "", message: "" });
//       setCvFile(null);
//       setDocFile(null);
      
//       router.push("/userDb");

//     } catch (err: any) {
//       alert(`Execution Pipeline Error: ${err.message || "Failed to finalize streaming network transactions."}`);
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (!mounted) {
//     return <div className="max-w-3xl mx-auto h-96 bg-white/5 animate-pulse rounded-[2.5rem]" />;
//   }

//   return (
//     <motion.div 
//       initial="initial" animate="animate" variants={GLOBAL_VARIANTS.itemFadeUp}
//       className="max-w-3xl mx-auto bg-slate-950/40 border border-white/10 backdrop-blur-md rounded-[2.5rem] p-6 md:p-12 text-white shadow-2xl relative overflow-hidden"
//     >
//       <header className="mb-8">
//         <div className="flex items-center gap-2 mb-2">
//           <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
//           <span className="text-[10px] uppercase tracking-widest font-mono text-slate-400">Weren Care Portal</span>
//         </div>
//         <h2 className="text-3xl font-black italic uppercase tracking-tight">Direct Application</h2>
//         <p className="text-xs text-slate-400 mt-1">Compile your operational dossiers, validation background parameters, and credentials pack.</p>
//       </header>

//       <form id="applyForm" className="space-y-6" onSubmit={handleApplySubmit}>
//         <div className="grid md:grid-cols-2 gap-6">
//           <div className="space-y-1">
//             <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Full Name *</label>
//             <input 
//               type="text" required placeholder="Alexander Weren"
//               value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
//               className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all text-white" 
//             />
//           </div>
//           <div className="space-y-1">
//             <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Email Address *</label>
//             <input 
//               type="email" required placeholder="alex@domain.com"
//               value={formData.email} onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
//               className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all text-white" 
//             />
//           </div>
//         </div>

//         <div className="space-y-1">
//           <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Desired Track / Position *</label>
//           <div className="relative">
//             <select 
//               required value={formData.position}
//               onChange={e => setFormData(p => ({ ...p, position: e.target.value }))}
//               className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all appearance-none cursor-pointer text-slate-300"
//             >
//               <option value="" disabled hidden>Select Core Dynamic Field Tracker</option>
//               <option value="Medical Deployment Officer">Medical Deployment Officer</option>
//               <option value="Field Logistics Manager">Field Logistics Manager</option>
//               <option value="Crisis Relief Volunteer">Crisis Relief Volunteer</option>
//               <option value="Regional Program Director">Regional Program Director</option>
//             </select>
//             <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-500">
//               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"/></svg>
//             </div>
//           </div>
//         </div>

//         <div className="space-y-1">
//           <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Cover Letter / Statement of Purpose *</label>
//           <textarea 
//             required rows={5} placeholder="Describe your field experiences, operational capability tracks, and alignment motivations here..."
//             value={formData.message} onChange={e => setFormData(p => ({ ...p, message: e.target.value }))}
//             className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all resize-none text-white" 
//           />
//         </div>

//         <div className="grid md:grid-cols-2 gap-6">
//           <div className="space-y-1">
//             <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Curriculum Vitae / Resume (PDF Only)</label>
//             <div className="relative border border-dashed border-white/10 hover:border-yellow-400/40 transition-colors rounded-xl p-4 bg-slate-900/30 flex flex-col items-center justify-center text-center group/file">
//               <input type="file" accept=".pdf" onChange={e => handleFileConversion(e, "cv")} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
//               <svg className="w-5 h-5 text-slate-500 group-hover/file:text-yellow-400/80 mb-1.5 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/></svg>
//               <span className="text-xs font-medium truncate max-w-[220px] text-slate-300 block">
//                 {cvFile ? `✅ ${cvFile.name}` : "Upload CV Module"}
//               </span>
//               <span className="text-[9px] text-slate-500 mt-0.5 font-mono">Max size threshold: 4.5MB</span>
//             </div>
//           </div>

//           <div className="space-y-1">
//             <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Supporting Documents (Certificates/ID)</label>
//             <div className="relative border border-dashed border-white/10 hover:border-yellow-400/40 transition-colors rounded-xl p-4 bg-slate-900/30 flex flex-col items-center justify-center text-center group/file">
//               <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={e => handleFileConversion(e, "doc")} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
//               <svg className="w-5 h-5 text-slate-500 group-hover/file:text-yellow-400/80 mb-1.5 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
//               <span className="text-xs font-medium truncate max-w-[220px] text-slate-300 block">
//                 {docFile ? `✅ ${docFile.name}` : "Upload Supplementary Files"}
//               </span>
//               <span className="text-[9px] text-slate-500 mt-0.5 font-mono">PDF, PNG, JPG variants</span>
//             </div>
//           </div>
//         </div>

//         <motion.button 
//           type="submit" disabled={loading}
//           whileHover={!loading ? { scale: 1.01 } : {}} whileTap={!loading ? { scale: 0.99 } : {}}
//           className="w-full py-4 mt-2 font-black rounded-xl uppercase tracking-widest text-xs text-center border-none transition-all disabled:opacity-40 cursor-pointer block font-mono"
//           style={{ backgroundColor: timeTheme.accent, color: "#020617" }}
//         >
//           {loading ? "Transmitting Matrix Data Blocks..." : !userSession?.isLoggedIn ? "Verify Identity & Execute Deployment" : "Submit Formal Application"}
//         </motion.button>
//       </form>
//     </motion.div>
//   );
// }




// 'use client';

// import React, { useState, useEffect } from "react";
// import { motion } from "framer-motion";
// import { useRouter } from "next/navigation";
// import { CareersService } from "@/app/_services/careersService";
// import { sendFormToInbox } from "@/app/_actions/email";

// interface FilePayload {
//   name: string;
//   base64: string;
// }

// interface AdvancedApplicationFormProps {
//   timeTheme?: { accent: string };
//   GLOBAL_VARIANTS?: { itemFadeUp: any };
// }

// export default function AdvancedApplicationForm({ 
//   timeTheme = { accent: "#fbbf24" }, 
//   GLOBAL_VARIANTS = { itemFadeUp: { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } } } 
// }: AdvancedApplicationFormProps) {
//   const router = useRouter();
//   const [mounted, setMounted] = useState(false);
//   const [loading, setLoading] = useState(false);
  
//   const [userSession, setUserSession] = useState<{ isLoggedIn: boolean; userId?: string } | null>(null);

//   // Form Fields State
//   const [formData, setFormData] = useState({ name: "", email: "", position: "", message: "" });
//   const [cvFile, setCvFile] = useState<FilePayload | null>(null);
//   const [docFile, setDocFile] = useState<FilePayload | null>(null);

//   useEffect(() => {
//     setMounted(true);
    
//     // 1. Check identity via service abstract layer
//     const isLoggedIn = CareersService.isUserLoggedIn();
//     if (isLoggedIn) {
//       setUserSession({ isLoggedIn: true, userId: "user_98765" });
//     }

//     // 2. State Recovery Bridge Verification
//     const cachedApplication = CareersService.getCachedPendingApplication();
//     if (cachedApplication) {
//       setFormData(cachedApplication.formData);
//       setCvFile(cachedApplication.cvFile);
//       setDocFile(cachedApplication.docFile);
      
//       // Check if logged in AND profile completed before trying to auto-submit
//       const isProfileDone = localStorage.getItem("weren_profile_completed") === "true";
//       if (isLoggedIn && isProfileDone) {
//         autoSubmitRecoveredApplication(cachedApplication);
//       }
//     }
//   }, []);

//   const autoSubmitRecoveredApplication = async (payload: any) => {
//     setLoading(true);
//     try {
//       // Step 1: Format file attachments array for Brevo
//       const attachmentsPayload = [];
//       if (payload.cvFile?.base64) attachmentsPayload.push(payload.cvFile);
//       if (payload.docFile?.base64) attachmentsPayload.push(payload.docFile);

//       // Step 2: Dispatch Dual Emails via Brevo (User Warmth Confirmation + Admin Dossier with Attachments)
//       const emailRes = await sendFormToInbox({
//         formType: "JOB_APPLICATION",
//         senderEmail: payload.formData.email, 
//         subject: `Dossier Transmission: Placement Request [${payload.formData.position}]`,
//         submissionData: {
//           fullName: payload.formData.name,
//           email: payload.formData.email,
//           position: payload.formData.position,
//           message: payload.formData.message,
//         },
//         attachments: attachmentsPayload
//       });

//       if (emailRes && !emailRes.success) throw new Error(emailRes.error || "Brevo dispatch failure.");

//       // Sync to engine memory node
//       CareersService.commitApplicationReceipt(
//         payload.formData.position, 
//         [payload.cvFile?.name, payload.docFile?.name].filter(Boolean) as string[]
//       );

//       CareersService.purgePendingApplication();
//       alert(`🎉 Application Submitted Successfully! Confirmation emails dispatched.`);
      
//       router.push("/userDb");

//     } catch (err: any) {
//       console.error("Link processing crash during recovery:", err);
//       alert(`Application auto-recovery processing error: ${err.message}`);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleFileConversion = (e: React.ChangeEvent<HTMLInputElement>, type: "cv" | "doc") => {
//     const file = e.target.files?.[0];
//     if (!file) return;

//     if (file.size > 4.5 * 1024 * 1024) {
//       alert("File limit threshold exceeded. Please compress your file below 4.5MB.");
//       e.target.value = "";
//       return;
//     }

//     const reader = new FileReader();
//     reader.readAsDataURL(file);
//     reader.onload = () => {
//       const payload = { name: file.name, base64: reader.result as string };
//       if (type === "cv") setCvFile(payload);
//       if (type === "doc") setDocFile(payload);
//     };
//   };

//   const handleApplySubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();

//     if (!formData.name || !formData.email || !formData.position || !formData.message) {
//       alert("Please fill out all required fields before deploying application data.");
//       return;
//     }

//     // GATEWAY STEP 1: AUTHENTICATION CHECK
//     if (!userSession || !userSession.isLoggedIn) {
//       CareersService.cachePendingApplication({ formData, cvFile, docFile });
//       alert("🔒 Authentication Required: Stashing form inputs securely. Redirecting to account registration page...");
//       router.push("/auth/signup?redirect=/careers");
//       return;
//     }

//     // GATEWAY STEP 2: ACCOUNT PROFILE STATUS CHECK
//     const isProfileCompleted = localStorage.getItem("weren_profile_completed");
//     if (isProfileCompleted !== "true") {
//       CareersService.cachePendingApplication({ formData, cvFile, docFile });
//       alert("⚠️ Identity Setup Incomplete: Form progress cached. Redirecting to Profile Portal to finalize account metrics...");
//       router.push("/update-profile");
//       return;
//     }

//     setLoading(true);
//     try {
//       // Step A: Prepare attachments
//       const attachmentsPayload = [];
//       if (cvFile?.base64) attachmentsPayload.push(cvFile);
//       if (docFile?.base64) attachmentsPayload.push(docFile);

//       // Step B: Send Notification Emails via Brevo (User Confirmation + Admin Alert with Attached Files)
//       const emailRes = await sendFormToInbox({
//         formType: "JOB_APPLICATION",
//         senderEmail: formData.email,
//         subject: `Dossier Transmission: Placement Request [${formData.position}]`,
//         submissionData: {
//           fullName: formData.name,
//           email: formData.email,
//           position: formData.position,
//           message: formData.message,
//         },
//         attachments: attachmentsPayload
//       });

//       if (emailRes && !emailRes.success) {
//         throw new Error(emailRes.error || "Mailing subsystem dropped verification payload strings.");
//       }

//       // Step C: Sync application metrics inside local interface repository
//       const fileNames = [cvFile?.name, docFile?.name].filter(Boolean) as string[];
//       CareersService.commitApplicationReceipt(formData.position, fileNames);

//       // Clean up local drafts
//       CareersService.purgePendingApplication();
      
//       // Step D: Inform user, clear application states, and route to dashboard
//       alert(`🎉 Application Submitted Successfully! Confirmation logs have been wired directly to your email address and our operational HR inbox node.`);
      
//       setFormData({ name: "", email: "", position: "", message: "" });
//       setCvFile(null);
//       setDocFile(null);
      
//       router.push("/userDb");

//     } catch (err: any) {
//       alert(`Execution Pipeline Error: ${err.message || "Failed to finalize streaming network transactions."}`);
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (!mounted) {
//     return <div className="max-w-3xl mx-auto h-96 bg-white/5 animate-pulse rounded-[2.5rem]" />;
//   }

//   return (
//     <motion.div 
//       initial="initial" animate="animate" variants={GLOBAL_VARIANTS.itemFadeUp}
//       className="max-w-3xl mx-auto bg-slate-950/40 border border-white/10 backdrop-blur-md rounded-[2.5rem] p-6 md:p-12 text-white shadow-2xl relative overflow-hidden"
//     >
//       <header className="mb-8">
//         <div className="flex items-center gap-2 mb-2">
//           <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
//           <span className="text-[10px] uppercase tracking-widest font-mono text-slate-400">Weren Care Portal</span>
//         </div>
//         <h2 className="text-3xl font-black italic uppercase tracking-tight">Direct Application</h2>
//         <p className="text-xs text-slate-400 mt-1">Compile your operational dossiers, validation background parameters, and credentials pack.</p>
//       </header>

//       <form id="applyForm" className="space-y-6" onSubmit={handleApplySubmit}>
//         <div className="grid md:grid-cols-2 gap-6">
//           <div className="space-y-1">
//             <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Full Name *</label>
//             <input 
//               type="text" required placeholder="Alexander Weren"
//               value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
//               className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all text-white" 
//             />
//           </div>
//           <div className="space-y-1">
//             <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Email Address *</label>
//             <input 
//               type="email" required placeholder="alex@domain.com"
//               value={formData.email} onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
//               className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all text-white" 
//             />
//           </div>
//         </div>

//         <div className="space-y-1">
//           <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Desired Track / Position *</label>
//           <div className="relative">
//             <select 
//               required value={formData.position}
//               onChange={e => setFormData(p => ({ ...p, position: e.target.value }))}
//               className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all appearance-none cursor-pointer text-slate-300"
//             >
//               <option value="" disabled hidden>Select Core Dynamic Field Tracker</option>
//               <option value="Medical Deployment Officer">Medical Deployment Officer</option>
//               <option value="Field Logistics Manager">Field Logistics Manager</option>
//               <option value="Crisis Relief Volunteer">Crisis Relief Volunteer</option>
//               <option value="Regional Program Director">Regional Program Director</option>
//             </select>
//             <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-500">
//               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"/></svg>
//             </div>
//           </div>
//         </div>

//         <div className="space-y-1">
//           <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Cover Letter / Statement of Purpose *</label>
//           <textarea 
//             required rows={5} placeholder="Describe your field experiences, operational capability tracks, and alignment motivations here..."
//             value={formData.message} onChange={e => setFormData(p => ({ ...p, message: e.target.value }))}
//             className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all resize-none text-white" 
//           />
//         </div>

//         <div className="grid md:grid-cols-2 gap-6">
//           <div className="space-y-1">
//             <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Curriculum Vitae / Resume (PDF Only)</label>
//             <div className="relative border border-dashed border-white/10 hover:border-yellow-400/40 transition-colors rounded-xl p-4 bg-slate-900/30 flex flex-col items-center justify-center text-center group/file">
//               <input type="file" accept=".pdf" onChange={e => handleFileConversion(e, "cv")} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
//               <svg className="w-5 h-5 text-slate-500 group-hover/file:text-yellow-400/80 mb-1.5 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/></svg>
//               <span className="text-xs font-medium truncate max-w-[220px] text-slate-300 block">
//                 {cvFile ? `✅ ${cvFile.name}` : "Upload CV Module"}
//               </span>
//               <span className="text-[9px] text-slate-500 mt-0.5 font-mono">Max size threshold: 4.5MB</span>
//             </div>
//           </div>

//           <div className="space-y-1">
//             <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Supporting Documents (Certificates/ID)</label>
//             <div className="relative border border-dashed border-white/10 hover:border-yellow-400/40 transition-colors rounded-xl p-4 bg-slate-900/30 flex flex-col items-center justify-center text-center group/file">
//               <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={e => handleFileConversion(e, "doc")} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
//               <svg className="w-5 h-5 text-slate-500 group-hover/file:text-yellow-400/80 mb-1.5 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
//               <span className="text-xs font-medium truncate max-w-[220px] text-slate-300 block">
//                 {docFile ? `✅ ${docFile.name}` : "Upload Supplementary Files"}
//               </span>
//               <span className="text-[9px] text-slate-500 mt-0.5 font-mono">PDF, PNG, JPG variants</span>
//             </div>
//           </div>
//         </div>

//         <motion.button 
//           type="submit" disabled={loading}
//           whileHover={!loading ? { scale: 1.01 } : {}} whileTap={!loading ? { scale: 0.99 } : {}}
//           className="w-full py-4 mt-2 font-black rounded-xl uppercase tracking-widest text-xs text-center border-none transition-all disabled:opacity-40 cursor-pointer block font-mono"
//           style={{ backgroundColor: timeTheme.accent, color: "#020617" }}
//         >
//           {loading ? "Transmitting Matrix Data Blocks..." : !userSession?.isLoggedIn ? "Verify Identity & Execute Deployment" : "Submit Formal Application"}
//         </motion.button>
//       </form>
//     </motion.div>
//   );
// }



// 'use client';

// import React, { useState, useEffect } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import { useRouter } from "next/navigation";
// import { CareersService } from "@/app/_services/careersService";
// import { sendFormToInbox } from "@/app/_actions/email"; // Imported your Brevo transaction action

// interface FilePayload {
//   name: string;
//   base64: string;
// }

// interface AdvancedApplicationFormProps {
//   timeTheme?: { accent: string };
//   GLOBAL_VARIANTS?: { itemFadeUp: any };
// }

// export default function AdvancedApplicationForm({ 
//   timeTheme = { accent: "#fbbf24" }, 
//   GLOBAL_VARIANTS = { itemFadeUp: { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } } } 
// }: AdvancedApplicationFormProps) {
//   const router = useRouter();
//   const [mounted, setMounted] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [submitSuccess, setSubmitSuccess] = useState(false);
  
//   const [userSession, setUserSession] = useState<{ isLoggedIn: boolean; userId?: string } | null>(null);

//   // Form Fields State
//   const [formData, setFormData] = useState({ name: "", email: "", position: "", message: "" });
//   const [cvFile, setCvFile] = useState<FilePayload | null>(null);
//   const [docFile, setDocFile] = useState<FilePayload | null>(null);

//   useEffect(() => {
//     setMounted(true);
    
//     // 1. Check identity via service abstract layer
//     const isLoggedIn = CareersService.isUserLoggedIn();
//     if (isLoggedIn) {
//       setUserSession({ isLoggedIn: true, userId: "user_98765" });
//     }

//     // 2. State Recovery Bridge Verification
//     const cachedApplication = CareersService.getCachedPendingApplication();
//     if (cachedApplication) {
//       setFormData(cachedApplication.formData);
//       setCvFile(cachedApplication.cvFile);
//       setDocFile(cachedApplication.docFile);
      
//       // Check if logged in AND profile completed before trying to auto-submit
//       const isProfileDone = localStorage.getItem("weren_profile_completed") === "true";
//       if (isLoggedIn && isProfileDone) {
//         autoSubmitRecoveredApplication(cachedApplication);
//       }
//     }
//   }, []);

//   const autoSubmitRecoveredApplication = async (payload: any) => {
//     setLoading(true);
//     try {
//       // Step 1: Fire core serverless route database tracking simulation
//       const res = await fetch("/api/apply", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           ...payload.formData,
//           cvFile: payload.cvFile,
//           docFile: payload.docFile,
//           userId: "user_98765"
//         })
//       });

//       if (!res.ok) throw new Error("API Pipeline error during recovery routing initialization.");

//       // Step 2: Dispatch Dual Emails simultaneously via Brevo Action Layer
//       const emailRes = await sendFormToInbox({
//         formType: "JOB_APPLICATION",
//         senderEmail: formData.email, // Or payload.formData.email for auto-submit
//         subject: `Dossier Transmission: Structural Career Track Placement Request [${formData.position}]`,
//         submissionData: {
//           name: formData.name,      // Changed from fullName to match state
//           email: formData.email,
//           position: formData.position,
//           message: formData.message, // Changed from statementOfPurpose to match state
//           attachedCvModule: cvFile?.name || "None Provided",
//           attachedSupportingDocs: docFile?.name || "None Provided"
//         }
//       });

//       // const emailRes = await sendFormToInbox({
//       //   formType: "JOB_APPLICATION",
//       //   senderEmail: payload.formData.email,
//       //   subject: `Dossier Transmission: Structural Career Track Placement Request [${payload.formData.position}]`,
//       //   submissionData: {
//       //     fullName: payload.formData.name,
//       //     position: payload.formData.position,
//       //     statementOfPurpose: payload.formData.message,
//       //     attachedCvModule: payload.cvFile?.name || "None Provided",
//       //     attachedSupportingDocs: payload.docFile?.name || "None Provided"
//       //   }
//       // });

//       if (emailRes && !emailRes.success) throw new Error(emailRes.error || "Brevo dispatch failure.");

//       // Sync to engine memory node
//       CareersService.commitApplicationReceipt(
//         payload.formData.position, 
//         [payload.cvFile?.name, payload.docFile?.name].filter(Boolean) as string[]
//       );

//       CareersService.purgePendingApplication();
//       alert(`🎉 Application Submitted Successfully! Confirmation emails dispatched.`);
      
//       // Push directly to Dashboard where they can track application state
//       router.push("/userDb");

//     } catch (err: any) {
//       console.error("Link processing crash during recovery:", err);
//       alert(`Application auto-recovery processing error: ${err.message}`);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleFileConversion = (e: React.ChangeEvent<HTMLInputElement>, type: "cv" | "doc") => {
//     const file = e.target.files?.[0];
//     if (!file) return;

//     if (file.size > 4.5 * 1024 * 1024) {
//       alert("File limit threshold exceeded. Please compress your file below 4.5MB.");
//       e.target.value = "";
//       return;
//     }

//     const reader = new FileReader();
//     reader.readAsDataURL(file);
//     reader.onload = () => {
//       const payload = { name: file.name, base64: reader.result as string };
//       if (type === "cv") setCvFile(payload);
//       if (type === "doc") setDocFile(payload);
//     };
//   };

//   const handleApplySubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();

//     if (!formData.name || !formData.email || !formData.position || !formData.message) {
//       alert("Please fill out all required fields before deploying application data.");
//       return;
//     }

//     // ─── GATEWAY STEP 1: AUTHENTICATION CHECK ───
//     if (!userSession || !userSession.isLoggedIn) {
//       CareersService.cachePendingApplication({ formData, cvFile, docFile });
//       alert("🔒 Authentication Required: Stashing form inputs securely. Redirecting to account registration page...");
//       router.push("/auth/signup?redirect=/careers");
//       return;
//     }

//     // ─── GATEWAY STEP 2: ACCOUNT PROFILE STATUS CHECK ───
//     const isProfileCompleted = localStorage.getItem("weren_profile_completed");
//     if (isProfileCompleted !== "true") {
//       CareersService.cachePendingApplication({ formData, cvFile, docFile });
//       alert("⚠️ Identity Setup Incomplete: Form progress cached. Redirecting to Profile Portal to finalize account metrics...");
//       router.push("/update-profile");
//       return;
//     }

//     setLoading(true);
//     try {
//       // Step A: Hit basic internal application post node
//       const res = await fetch("/api/apply", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ ...formData, cvFile, docFile, userId: userSession.userId })
//       });

//       if (!res.ok) throw new Error("API Pipeline rejected deployment transaction package.");

//       // Step B: Send Notification Emails via Brevo (Applicant Copy + Hiring Company Copy)
//       const emailRes = await sendFormToInbox({
//   formType: "JOB_APPLICATION",
//   senderEmail: formData.email, // Or payload.formData.email for auto-submit
//   subject: `Dossier Transmission: Structural Career Track Placement Request [${formData.position}]`,
//   submissionData: {
//     name: formData.name,      // Changed from fullName to match state
//     email: formData.email,
//     position: formData.position,
//     message: formData.message, // Changed from statementOfPurpose to match state
//     attachedCvModule: cvFile?.name || "None Provided",
//     attachedSupportingDocs: docFile?.name || "None Provided"
//   }
// });
//       // const emailRes = await sendFormToInbox({
//       //   formType: "JOB_APPLICATION",
//       //   senderEmail: formData.email,
//       //   subject: `Dossier Transmission: Structural Career Track Placement Request [${formData.position}]`,
//       //   submissionData: {
//       //     fullName: formData.name,
//       //     position: formData.position,
//       //     statementOfPurpose: formData.message,
//       //     attachedCvModule: cvFile?.name || "None Provided",
//       //     attachedSupportingDocs: docFile?.name || "None Provided"
//       //   }
//       // });

//       if (emailRes && !emailRes.success) {
//         throw new Error(emailRes.error || "Mailing subsystem dropped verification payload strings.");
//       }

//       // Step C: Sync application metrics inside local interface repository
//       const fileNames = [cvFile?.name, docFile?.name].filter(Boolean) as string[];
//       CareersService.commitApplicationReceipt(formData.position, fileNames);

//       // Clean up local drafts
//       CareersService.purgePendingApplication();
      
//       // Step D: Inform user, clear application states, and route instantly to live user dashboard
//       alert(`🎉 Application Submitted Successfully! Confirmation logs have been wired directly to your email address and our operational HR inbox node.`);
      
//       setFormData({ name: "", email: "", position: "", message: "" });
//       setCvFile(null);
//       setDocFile(null);
      
//       router.push("/userDb");

//     } catch (err: any) {
//       alert(`Execution Pipeline Error: ${err.message || "Failed to finalize streaming network transactions."}`);
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (!mounted) {
//     return <div className="max-w-3xl mx-auto h-96 bg-white/5 animate-pulse rounded-[2.5rem]" />;
//   }

//   return (
//     <motion.div 
//       initial="initial" animate="animate" variants={GLOBAL_VARIANTS.itemFadeUp}
//       className="max-w-3xl mx-auto bg-slate-950/40 border border-white/10 backdrop-blur-md rounded-[2.5rem] p-6 md:p-12 text-white shadow-2xl relative overflow-hidden"
//     >
//       <header className="mb-8">
//         <div className="flex items-center gap-2 mb-2">
//           <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
//           <span className="text-[10px] uppercase tracking-widest font-mono text-slate-400">Weren Care Portal</span>
//         </div>
//         <h2 className="text-3xl font-black italic uppercase tracking-tight">Direct Application</h2>
//         <p className="text-xs text-slate-400 mt-1">Compile your operational dossiers, validation background parameters, and credentials pack.</p>
//       </header>

//       <form id="applyForm" className="space-y-6" onSubmit={handleApplySubmit}>
//         <div className="grid md:grid-cols-2 gap-6">
//           <div className="space-y-1">
//             <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Full Name *</label>
//             <input 
//               type="text" required placeholder="Alexander Weren"
//               value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
//               className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all text-white" 
//             />
//           </div>
//           <div className="space-y-1">
//             <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Email Address *</label>
//             <input 
//               type="email" required placeholder="alex@domain.com"
//               value={formData.email} onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
//               className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all text-white" 
//             />
//           </div>
//         </div>

//         <div className="space-y-1">
//           <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Desired Track / Position *</label>
//           <div className="relative">
//             <select 
//               required value={formData.position}
//               onChange={e => setFormData(p => ({ ...p, position: e.target.value }))}
//               className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all appearance-none cursor-pointer text-slate-300"
//             >
//               <option value="" disabled hidden>Select Core Dynamic Field Tracker</option>
//               <option value="Medical Deployment Officer">Medical Deployment Officer</option>
//               <option value="Field Logistics Manager">Field Logistics Manager</option>
//               <option value="Crisis Relief Volunteer">Crisis Relief Volunteer</option>
//               <option value="Regional Program Director">Regional Program Director</option>
//             </select>
//             <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-500">
//               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"/></svg>
//             </div>
//           </div>
//         </div>

//         <div className="space-y-1">
//           <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Cover Letter / Statement of Purpose *</label>
//           <textarea 
//             required rows={5} placeholder="Describe your field experiences, operational capability tracks, and alignment motivations here..."
//             value={formData.message} onChange={e => setFormData(p => ({ ...p, message: e.target.value }))}
//             className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all resize-none text-white" 
//           />
//         </div>

//         <div className="grid md:grid-cols-2 gap-6">
//           <div className="space-y-1">
//             <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Curriculum Vitae / Resume (PDF Only)</label>
//             <div className="relative border border-dashed border-white/10 hover:border-yellow-400/40 transition-colors rounded-xl p-4 bg-slate-900/30 flex flex-col items-center justify-center text-center group/file">
//               <input type="file" accept=".pdf" onChange={e => handleFileConversion(e, "cv")} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
//               <svg className="w-5 h-5 text-slate-500 group-hover/file:text-yellow-400/80 mb-1.5 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/></svg>
//               <span className="text-xs font-medium truncate max-w-[220px] text-slate-300 block">
//                 {cvFile ? `✅ ${cvFile.name}` : "Upload CV Module"}
//               </span>
//               <span className="text-[9px] text-slate-500 mt-0.5 font-mono">Max size threshold: 4.5MB</span>
//             </div>
//           </div>

//           <div className="space-y-1">
//             <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Supporting Documents (Certificates/ID)</label>
//             <div className="relative border border-dashed border-white/10 hover:border-yellow-400/40 transition-colors rounded-xl p-4 bg-slate-900/30 flex flex-col items-center justify-center text-center group/file">
//               <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={e => handleFileConversion(e, "doc")} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
//               <svg className="w-5 h-5 text-slate-500 group-hover/file:text-yellow-400/80 mb-1.5 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
//               <span className="text-xs font-medium truncate max-w-[220px] text-slate-300 block">
//                 {docFile ? `✅ ${docFile.name}` : "Upload Supplementary Files"}
//               </span>
//               <span className="text-[9px] text-slate-500 mt-0.5 font-mono">PDF, PNG, JPG variants</span>
//             </div>
//           </div>
//         </div>

//         <motion.button 
//           type="submit" disabled={loading}
//           whileHover={!loading ? { scale: 1.01 } : {}} whileTap={!loading ? { scale: 0.99 } : {}}
//           className="w-full py-4 mt-2 font-black rounded-xl uppercase tracking-widest text-xs text-center border-none transition-all disabled:opacity-40 cursor-pointer block font-mono"
//           style={{ backgroundColor: timeTheme.accent, color: "#020617" }}
//         >
//           {loading ? "Transmitting Matrix Data Blocks..." : !userSession?.isLoggedIn ? "Verify Identity & Execute Deployment" : "Submit Formal Application"}
//         </motion.button>
//       </form>
//     </motion.div>
//   );
// }



// "use client";

// import React, { useEffect, useState } from "react";
// import { sendFormToInbox } from "@/app/_actions/email"; // points straight to Brevo worker action

// export default function CareerApplicationForm() {
//   const [user, setUser] = useState<any>(null);
//   const [coverLetter, setCoverLetter] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [success, setSuccess] = useState(false);

//   const targetJob = { id: "JOB-902", title: "Global Operations Infrastructure Director", company: "Weren Care Systems" };

//   useEffect(() => {
//     const activeSession = localStorage.getItem("weren_user");
//     const isProfileDone = localStorage.getItem("weren_profile_completed");

//     if (!activeSession) {
//       // 🚨 CRITICAL INTERCEPTION RULE: No session -> cache window path and force bounce
//       localStorage.setItem("post_auth_redirect", window.location.pathname);
//       window.location.href = "/auth";
//     } else if (isProfileDone === "false") {
//       // 🚨 PROFILE COMPLIANCE INTERCEPTION: Signed in but no profile details -> force update step
//       localStorage.setItem("post_auth_redirect", window.location.pathname);
//       window.location.href = "/auth/update-profile";
//     } else {
//       setUser(JSON.parse(activeSession));
//     }
//   }, []);

//   const handleApplicationSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);

//     // Bundle all localStorage information profiles to dispatch straight into Brevo payload metrics
//     const applicationBundleData = {
//       fullName: user?.name || "Ecosystem Applicant",
//       roleNode: user?.role || "regularUser",
//       skillsMatrix: user?.skills || "Not Declared",
//       profileBrief: user?.bio || "Not Declared",
//       phoneContact: user?.phone || "Not Declared",
//       targetJobId: targetJob.id,
//       targetJobTitle: targetJob.title,
//       coverLetterPayload: coverLetter
//     };

//     // Trigger Brevo transaction delivery task
//     const emailResult = await sendFormToInbox({
//       formType: "JOB_APPLICATION",
//       senderEmail: user?.email || "candidate-node@werencare.dev",
//       subject: `[CAREERS INTAKE ENGINE] — Application for ${targetJob.title}`,
//       submissionData: applicationBundleData
//     });

//     if (emailResult.success) {
//       // Save item context directly into local registry arrays to generate client-side dashboard highlights
//       const existingJobs = localStorage.getItem("weren_applied_jobs");
//       const jobsArray = existingJobs ? JSON.parse(existingJobs) : [];
//       jobsArray.push({
//         ...targetJob,
//         appliedAt: new Date().toLocaleDateString(),
//         statusId: "Under Evaluation Review"
//       });
//       localStorage.setItem("weren_applied_jobs", JSON.stringify(jobsArray));

//       setLoading(false);
//       setSuccess(true);

//       // Route straight to dashboard after a quick feedback delay
//       setTimeout(() => {
//         window.location.href = "/userDb";
//       }, 2000);
//     } else {
//       setLoading(false);
//       alert("Application deployment pipeline error. Review server metrics logs.");
//     }
//   };

//   if (!user) return <div className="p-12 text-center font-mono text-xs text-gray-400">Verifying security token access routes...</div>;

//   return (
//     <div className="max-w-2xl mx-auto my-12 p-8 bg-white border border-gray-200 rounded-2xl shadow-sm">
//       <div className="border-b border-gray-100 pb-4 mb-6">
//         <span className="text-xs bg-blue-100 text-blue-900 font-bold px-2.5 py-1 rounded-md uppercase">Active Dossier Submission Slot</span>
//         <h2 className="text-2xl font-black text-blue-950 mt-2">{targetJob.title}</h2>
//         <p className="text-sm text-gray-500 font-medium">{targetJob.company}</p>
//       </div>

//       {success ? (
//         <div className="p-6 bg-green-50 border border-green-200 rounded-xl text-green-800 text-center">
//           <h4 className="font-bold text-lg mb-1">Dossier Dispatched Successfully!</h4>
//           <p className="text-xs text-green-600">Brevo transaction nodes compiled and sent. Redirecting to personal control metrics view layout...</p>
//         </div>
//       ) : (
//         <form onSubmit={handleApplicationSubmit} className="space-y-6">
//           {/* Read-Only Prefilled Identity Banner display */}
//           <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl grid grid-cols-2 gap-4 text-xs">
//             <div><span className="text-gray-400 block font-bold uppercase">Applicant Name</span> <p className="font-bold text-gray-800 text-sm">{user.name}</p></div>
//             <div><span className="text-gray-400 block font-bold uppercase">Account Role Node</span> <p className="font-bold text-blue-900 text-sm capitalize">{user.role}</p></div>
//             <div><span className="text-gray-400 block font-bold uppercase">Linked Target Email</span> <p className="font-mono text-gray-700">{user.email}</p></div>
//             <div><span className="text-gray-400 block font-bold uppercase">Contact Vector</span> <p className="font-mono text-gray-700">{user.phone || "Missing"}</p></div>
//           </div>

//           <div>
//             <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Cover Letter Statement / Alignment Goals</label>
//             <textarea required value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm h-40 focus:ring-2 focus:ring-blue-900" placeholder="State your qualifications and motivations regarding alignment goals with Weren Care frameworks..." />
//           </div>

//           <button type="submit" disabled={loading} className="w-full py-3 bg-blue-900 hover:bg-blue-950 text-white font-bold text-sm rounded-xl transition">
//             {loading ? "Bundling Dossier Documents & Syncing Brevo..." : "Authorize Submission & Dispatch to Company Mailbox"}
//           </button>
//         </form>
//       )}
//     </div>
//   );
// }



// 'use client';

// import React, { useState, useEffect } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import { useRouter } from "next/navigation";
// import { CareersService } from "@/app/_services/careersService";

// interface FilePayload {
//   name: string;
//   base64: string;
// }

// interface AdvancedApplicationFormProps {
//   timeTheme?: { accent: string };
//   GLOBAL_VARIANTS?: { itemFadeUp: any };
// }

// export default function AdvancedApplicationForm({ 
//   timeTheme = { accent: "#fbbf24" }, 
//   GLOBAL_VARIANTS = { itemFadeUp: { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } } } 
// }: AdvancedApplicationFormProps) {
//   const router = useRouter();
//   const [mounted, setMounted] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [submitSuccess, setSubmitSuccess] = useState(false);
  
//   const [userSession, setUserSession] = useState<{ isLoggedIn: boolean; userId?: string } | null>(null);

//   // Form Fields State
//   const [formData, setFormData] = useState({ name: "", email: "", position: "", message: "" });
//   const [cvFile, setCvFile] = useState<FilePayload | null>(null);
//   const [docFile, setDocFile] = useState<FilePayload | null>(null);

//   useEffect(() => {
//     setMounted(true);
    
//     // 1. Check identity via service abstract layer
//     const isLoggedIn = CareersService.isUserLoggedIn();
//     if (isLoggedIn) {
//       setUserSession({ isLoggedIn: true, userId: "user_98765" });
//     }

//     // 2. State Recovery Bridge Verification
//     const cachedApplication = CareersService.getCachedPendingApplication();
//     if (cachedApplication) {
//       setFormData(cachedApplication.formData);
//       setCvFile(cachedApplication.cvFile);
//       setDocFile(cachedApplication.docFile);
      
//       if (isLoggedIn) {
//         autoSubmitRecoveredApplication(cachedApplication);
//       }
//     }
//   }, []);

//   const autoSubmitRecoveredApplication = async (payload: any) => {
//     setLoading(true);
//     try {
//       const res = await fetch("/api/apply", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           ...payload.formData,
//           cvFile: payload.cvFile,
//           docFile: payload.docFile,
//           userId: "user_98765"
//         })
//       });

//       if (res.ok) {
//         // Sync to engine memory node
//         CareersService.commitApplicationReceipt(
//           payload.formData.position, 
//           [payload.cvFile?.name, payload.docFile?.name].filter(Boolean)
//         );

//         CareersService.purgePendingApplication();
//         setSubmitSuccess(true);
//         setFormData({ name: "", email: "", position: "", message: "" });
//         setCvFile(null);
//         setDocFile(null);
//       } else {
//         alert("Autosubmit processing encountered an API error.");
//       }
//     } catch (err) {
//       console.error("Link processing crash during recovery:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleFileConversion = (e: React.ChangeEvent<HTMLInputElement>, type: "cv" | "doc") => {
//     const file = e.target.files?.[0];
//     if (!file) return;

//     if (file.size > 4.5 * 1024 * 1024) {
//       alert("File limit threshold exceeded. Please compress your file below 4.5MB.");
//       e.target.value = "";
//       return;
//     }

//     const reader = new FileReader();
//     reader.readAsDataURL(file);
//     reader.onload = () => {
//       const payload = { name: file.name, base64: reader.result as string };
//       if (type === "cv") setCvFile(payload);
//       if (type === "doc") setDocFile(payload);
//     };
//   };

//   const handleApplySubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//   e.preventDefault();

//     if (!formData.name || !formData.email || !formData.position || !formData.message) {
//       alert("Please fill out all required fields before deploying application data.");
//       return;
//     }

//     // ─── AUTHENTICATION GATEWAY VIA SERVICE ───
//     if (!userSession || !userSession.isLoggedIn) {
//       CareersService.cachePendingApplication({ formData, cvFile, docFile });
//       alert("Verification Required: Your form progress and attachments have been cached safely. Please register to continue application.");
//       router.push("/auth/signup?redirect=/careers");
//       return;
//     }

//     setLoading(true);
//     try {
//       const res = await fetch("/api/apply", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ ...formData, cvFile, docFile, userId: userSession.userId })
//       });

//       if (res.ok) {

//         // Clean string filter using type assertion to satisfy strict string[] checking
//         const fileNames = [cvFile?.name, docFile?.name].filter(Boolean) as string[];
        
//         // // Sync application matrix inside local interface repository
//         // CareersService.commitApplicationReceipt(
//         //   formData.position, 
//         //   [cvFile?.name, docFile?.name].filter(Boolean)
//         // );

//         // Sync application matrix inside local interface repository
//         CareersService.commitApplicationReceipt(formData.position, fileNames);

//         CareersService.purgePendingApplication();
//         setSubmitSuccess(true);
//         setFormData({ name: "", email: "", position: "", message: "" });
//         setCvFile(null);
//         setDocFile(null);
//         (document.getElementById("applyForm") as HTMLFormElement)?.reset();
//       } else {
//         alert("API Pipeline rejected transaction package.");
//       }
//     } catch (err) {
//       alert("Network exception error handling file streaming nodes.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (!mounted) {
//     return <div className="max-w-3xl mx-auto h-96 bg-white/5 animate-pulse rounded-[2.5rem]" />;
//   }

//   return (
//     <motion.div 
//       initial="initial" animate="animate" variants={GLOBAL_VARIANTS.itemFadeUp}
//       className="max-w-3xl mx-auto bg-slate-950/40 border border-white/10 backdrop-blur-md rounded-[2.5rem] p-6 md:p-12 text-white shadow-2xl relative overflow-hidden"
//     >
//       <AnimatePresence mode="wait">
//         {!submitSuccess ? (
//           <motion.div key="form-view" exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
//             <header className="mb-8">
//               <div className="flex items-center gap-2 mb-2">
//                 <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
//                 <span className="text-[10px] uppercase tracking-widest font-mono text-slate-400">Weren Care Portal</span>
//               </div>
//               <h2 className="text-3xl font-black italic uppercase tracking-tight">Direct Application</h2>
//               <p className="text-xs text-slate-400 mt-1">Compile your operational dossiers, validation background parameters, and credentials pack.</p>
//             </header>

//             <form id="applyForm" className="space-y-6" onSubmit={handleApplySubmit}>
//               <div className="grid md:grid-cols-2 gap-6">
//                 <div className="space-y-1">
//                   <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Full Name *</label>
//                   <input 
//                     type="text" required placeholder="Alexander Weren"
//                     value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
//                     className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all text-white" 
//                   />
//                 </div>
//                 <div className="space-y-1">
//                   <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Email Address *</label>
//                   <input 
//                     type="email" required placeholder="alex@domain.com"
//                     value={formData.email} onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
//                     className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all text-white" 
//                   />
//                 </div>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Desired Track / Position *</label>
//                 <div className="relative">
//                   <select 
//                     required value={formData.position}
//                     onChange={e => setFormData(p => ({ ...p, position: e.target.value }))}
//                     className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all appearance-none cursor-pointer text-slate-300"
//                   >
//                     <option value="" disabled hidden>Select Core Dynamic Field Tracker</option>
//                     <option value="Medical Deployment Officer">Medical Deployment Officer</option>
//                     <option value="Field Logistics Manager">Field Logistics Manager</option>
//                     <option value="Crisis Relief Volunteer">Crisis Relief Volunteer</option>
//                     <option value="Regional Program Director">Regional Program Director</option>
//                   </select>
//                   <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-500">
//                     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"/></svg>
//                   </div>
//                 </div>
//               </div>

//               <div className="space-y-1">
//                 <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Cover Letter / Statement of Purpose *</label>
//                 <textarea 
//                   required rows={5} placeholder="Describe your field experiences, operational capability tracks, and alignment motivations here..."
//                   value={formData.message} onChange={e => setFormData(p => ({ ...p, message: e.target.value }))}
//                   className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all resize-none text-white" 
//                 />
//               </div>

//               <div className="grid md:grid-cols-2 gap-6">
//                 <div className="space-y-1">
//                   <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Curriculum Vitae / Resume (PDF Only)</label>
//                   <div className="relative border border-dashed border-white/10 hover:border-yellow-400/40 transition-colors rounded-xl p-4 bg-slate-900/30 flex flex-col items-center justify-center text-center group/file">
//                     <input type="file" accept=".pdf" onChange={e => handleFileConversion(e, "cv")} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
//                     <svg className="w-5 h-5 text-slate-500 group-hover/file:text-yellow-400/80 mb-1.5 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/></svg>
//                     <span className="text-xs font-medium truncate max-w-[220px] text-slate-300 block">
//                       {cvFile ? `✅ ${cvFile.name}` : "Upload CV Module"}
//                     </span>
//                     <span className="text-[9px] text-slate-500 mt-0.5 font-mono">Max size threshold: 4.5MB</span>
//                   </div>
//                 </div>

//                 <div className="space-y-1">
//                   <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Supporting Documents (Certificates/ID)</label>
//                   <div className="relative border border-dashed border-white/10 hover:border-yellow-400/40 transition-colors rounded-xl p-4 bg-slate-900/30 flex flex-col items-center justify-center text-center group/file">
//                     <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={e => handleFileConversion(e, "doc")} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
//                     <svg className="w-5 h-5 text-slate-500 group-hover/file:text-yellow-400/80 mb-1.5 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
//                     <span className="text-xs font-medium truncate max-w-[220px] text-slate-300 block">
//                       {docFile ? `✅ ${docFile.name}` : "Upload Supplementary Files"}
//                     </span>
//                     <span className="text-[9px] text-slate-500 mt-0.5 font-mono">PDF, PNG, JPG variants</span>
//                   </div>
//                 </div>
//               </div>

//               <motion.button 
//                 type="submit" disabled={loading}
//                 whileHover={!loading ? { scale: 1.01 } : {}} whileTap={!loading ? { scale: 0.99 } : {}}
//                 className="w-full py-4 mt-2 font-black rounded-xl uppercase tracking-widest text-xs text-center border-none transition-all disabled:opacity-40 cursor-pointer block font-mono"
//                 style={{ backgroundColor: timeTheme.accent, color: "#020617" }}
//               >
//                 {loading ? "Transmitting Matrix Data Blocks..." : !userSession?.isLoggedIn ? "Verify Identity & Execute Deployment" : "Submit Formal Application"}
//               </motion.button>
//             </form>
//           </motion.div>
//         ) : (
//           <motion.div 
//             key="success-view" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
//             className="text-center py-6 flex flex-col items-center justify-center text-white"
//           >
//             <div className="h-16 w-16 bg-gradient-to-br from-yellow-400 to-amber-500 text-slate-950 flex items-center justify-center rounded-2xl mb-6 shadow-xl shadow-yellow-500/10 rotate-3 transform transition-transform hover:rotate-12">
//               <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
//               </svg>
//             </div>

//             <h3 className="text-2xl font-black uppercase tracking-tight italic mb-2">
//               Dossier Transmitted <span className="text-yellow-400">Successfully!</span>
//             </h3>
//             <p className="text-xs text-slate-400 max-w-md mx-auto mb-6 leading-relaxed">
//               Your validation papers are secure within our node network. To access your live review graphs and verify your global assignment perks, authorize your login session.
//             </p>

//             <div className="w-full max-w-md bg-gradient-to-r from-amber-500/10 via-yellow-500/5 to-transparent border border-yellow-500/20 rounded-2xl p-5 mb-8 text-left relative overflow-hidden group">
//               <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:scale-110 transition-transform">
//                 <svg className="w-14 h-14 text-yellow-400" fill="currentColor" viewBox="0 0 20 20"><path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z"/></svg>
//               </div>
//               <span className="text-[9px] font-mono font-black uppercase bg-yellow-400 text-slate-950 px-2 py-0.5 rounded tracking-widest">
//                 Unlocked Perks Pending Verification
//               </span>
//               <ul className="mt-4 space-y-2 text-xs text-slate-300 font-medium">
//                 <li className="flex items-center gap-2 text-slate-200">
//                   <span className="text-yellow-400">⚡</span> Priority Application Evaluation Fast-Tracking
//                 </li>
//                 <li className="flex items-center gap-2 text-slate-200">
//                   <span className="text-yellow-400">🌍</span> Field Operations Medical Coverage Options
//                 </li>
//                 <li className="flex items-center gap-2 text-slate-200">
//                   <span className="text-yellow-400">💰</span> Base Compensation Optimization Tiers
//                 </li>
//               </ul>
//             </div>

//             <button 
//               type="button"
//               onClick={() => router.push("/auth/signup")}
//               className="w-full max-w-md py-4 bg-gradient-to-r from-yellow-400 to-amber-500 text-slate-950 font-black text-xs uppercase font-mono tracking-widest rounded-xl hover:brightness-110 active:scale-[0.99] transition-all shadow-lg shadow-yellow-500/10 cursor-pointer border-none"
//             >
//               Secure Login to Claim Offers →
//             </button>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </motion.div>
//   );
// }



// // 'use client';

// // import React, { useState, useEffect } from "react";
// // import { motion, AnimatePresence } from "framer-motion";
// // import { useRouter } from "next/navigation";

// // interface FilePayload {
// //   name: string;
// //   base64: string;
// // }

// // interface AdvancedApplicationFormProps {
// //   timeTheme?: { accent: string };
// //   GLOBAL_VARIANTS?: { itemFadeUp: any };
// // }

// // export default function AdvancedApplicationForm({ 
// //   timeTheme = { accent: "#fbbf24" }, 
// //   GLOBAL_VARIANTS = { itemFadeUp: { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } } } 
// // }: AdvancedApplicationFormProps) {
// //   const router = useRouter();
// //   const [mounted, setMounted] = useState(false);
// //   const [loading, setLoading] = useState(false);
// //   const [submitSuccess, setSubmitSuccess] = useState(false);
  
// //   // Dynamic Authentication Session Tracker
// //   const [userSession, setUserSession] = useState<{ isLoggedIn: boolean; userId?: string } | null>(null);

// //   // Form Fields State
// //   const [formData, setFormData] = useState({ name: "", email: "", position: "", message: "" });
// //   const [cvFile, setCvFile] = useState<FilePayload | null>(null);
// //   const [docFile, setDocFile] = useState<FilePayload | null>(null);

// //   useEffect(() => {
// //     setMounted(true);
    
// //     // 1. Check if user is logged in
// //     const sessionToken = localStorage.getItem("weren_user_session");
// //     if (sessionToken) {
// //       setUserSession({ isLoggedIn: true, userId: "user_98765" });
// //     }

// //     // 2. State Recovery Bridge: Check if user just returned from a signup redirection cycle
// //     const cachedApplication = localStorage.getItem("weren_pending_application");
// //     if (cachedApplication) {
// //       const parsed = JSON.parse(cachedApplication);
      
// //       // Re-populate the form inputs so the user doesn't lose their data
// //       setFormData(parsed.formData);
// //       setCvFile(parsed.cvFile);
// //       setDocFile(parsed.docFile);
      
// //       // If they successfully logged in/signed up during the redirect loop, auto-submit right away!
// //       if (sessionToken) {
// //         autoSubmitRecoveredApplication(parsed);
// //       }
// //     }
// //   }, []);

// //   const autoSubmitRecoveredApplication = async (payload: any) => {
// //     setLoading(true);
// //     try {
// //       const res = await fetch("/api/apply", {
// //         method: "POST",
// //         headers: { "Content-Type": "application/json" },
// //         body: JSON.stringify({
// //           ...payload.formData,
// //           cvFile: payload.cvFile,
// //           docFile: payload.docFile,
// //           userId: "user_98765"
// //         })
// //       });

// //       if (res.ok) {
// //         // Build tracking entry receipt for dashboard synchronization
// //         const applicationReceipt = {
// //           id: `APP-${Math.floor(1000 + Math.random() * 9000)}`,
// //           position: payload.formData.position,
// //           submittedAt: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
// //           status: "Under Review",
// //           statusColor: "text-blue-400 bg-blue-500/10 border-blue-500/20",
// //           files: [payload.cvFile?.name, payload.docFile?.name].filter(Boolean)
// //         };

// //         const existingApps = JSON.parse(localStorage.getItem("weren_user_applications") || "[]");
// //         existingApps.unshift(applicationReceipt);
// //         localStorage.setItem("weren_user_applications", JSON.stringify(existingApps));

// //         localStorage.removeItem("weren_pending_application");
// //         setSubmitSuccess(true);
// //         setFormData({ name: "", email: "", position: "", message: "" });
// //         setCvFile(null);
// //         setDocFile(null);
// //       } else {
// //         alert("Autosubmit processing encountered an API error.");
// //       }
// //     } catch (err) {
// //       console.error("Link processing crash during recovery:", err);
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   const handleFileConversion = (e: React.ChangeEvent<HTMLInputElement>, type: "cv" | "doc") => {
// //     const file = e.target.files?.[0];
// //     if (!file) return;

// //     if (file.size > 4.5 * 1024 * 1024) {
// //       alert("File limit threshold exceeded. Please compress your file below 4.5MB.");
// //       e.target.value = "";
// //       return;
// //     }

// //     const reader = new FileReader();
// //     reader.readAsDataURL(file);
// //     reader.onload = () => {
// //       const payload = { name: file.name, base64: reader.result as string };
// //       if (type === "cv") setCvFile(payload);
// //       if (type === "doc") setDocFile(payload);
// //     };
// //   };

// //   const handleApplySubmit = async (e: React.FormEvent) => {
// //     e.preventDefault();

// //     if (!formData.name || !formData.email || !formData.position || !formData.message) {
// //       alert("Please fill out all required fields before deploying application data.");
// //       return;
// //     }

// //     // ─── AUTHENTICATION GATEWAY BRIDGE ───
// //     if (!userSession || !userSession.isLoggedIn) {
// //       const stateToCache = { formData, cvFile, docFile };
// //       localStorage.setItem("weren_pending_application", JSON.stringify(stateToCache));
      
// //       alert("Verification Required: Your form progress and attachments have been cached safely. Please confirm your email identity to execute submission.");
// //       router.push("/auth/signup?redirect=/careers");
// //       return;
// //     }

// //     setLoading(true);
// //     try {
// //       const res = await fetch("/api/apply", {
// //         method: "POST",
// //         headers: { "Content-Type": "application/json" },
// //         body: JSON.stringify({ ...formData, cvFile, docFile, userId: userSession.userId })
// //       });

// //       if (res.ok) {
// //         const applicationReceipt = {
// //           id: `APP-${Math.floor(1000 + Math.random() * 9000)}`,
// //           position: formData.position,
// //           submittedAt: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
// //           status: "Under Review",
// //           statusColor: "text-blue-400 bg-blue-500/10 border-blue-500/20",
// //           files: [cvFile?.name, docFile?.name].filter(Boolean)
// //         };

// //         const existingApps = JSON.parse(localStorage.getItem("weren_user_applications") || "[]");
// //         existingApps.unshift(applicationReceipt);
// //         localStorage.setItem("weren_user_applications", JSON.stringify(existingApps));

// //         localStorage.removeItem("weren_pending_application");
// //         setSubmitSuccess(true);
// //         setFormData({ name: "", email: "", position: "", message: "" });
// //         setCvFile(null);
// //         setDocFile(null);
// //         (document.getElementById("applyForm") as HTMLFormElement)?.reset();
// //       } else {
// //         alert("API Pipeline rejected transaction package.");
// //       }
// //     } catch (err) {
// //       alert("Network exception error handling file streaming nodes.");
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   if (!mounted) {
// //     return <div className="max-w-3xl mx-auto h-96 bg-white/5 animate-pulse rounded-[2.5rem]" />;
// //   }

// //   return (
// //     <motion.div 
// //       initial="initial" animate="animate" variants={GLOBAL_VARIANTS.itemFadeUp}
// //       className="max-w-3xl mx-auto bg-slate-950/40 border border-white/10 backdrop-blur-md rounded-[2.5rem] p-6 md:p-12 text-white shadow-2xl relative overflow-hidden"
// //     >
// //       <AnimatePresence mode="wait">
// //         {!submitSuccess ? (
// //           <motion.div key="form-view" exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
// //             <header className="mb-8">
// //               <div className="flex items-center gap-2 mb-2">
// //                 <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
// //                 <span className="text-[10px] uppercase tracking-widest font-mono text-slate-400">Weren Care Portal</span>
// //               </div>
// //               <h2 className="text-3xl font-black italic uppercase tracking-tight">Direct Application</h2>
// //               <p className="text-xs text-slate-400 mt-1">Compile your operational dossiers, validation background parameters, and credentials pack.</p>
// //             </header>

// //             <form id="applyForm" className="space-y-6" onSubmit={handleApplySubmit}>
// //               <div className="grid md:grid-cols-2 gap-6">
// //                 <div className="space-y-1">
// //                   <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Full Name *</label>
// //                   <input 
// //                     type="text" required placeholder="Alexander Weren"
// //                     value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
// //                     className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all text-white" 
// //                   />
// //                 </div>
// //                 <div className="space-y-1">
// //                   <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Email Address *</label>
// //                   <input 
// //                     type="email" required placeholder="alex@domain.com"
// //                     value={formData.email} onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
// //                     className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all text-white" 
// //                   />
// //                 </div>
// //               </div>

// //               <div className="space-y-1">
// //                 <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Desired Track / Position *</label>
// //                 <div className="relative">
// //                   <select 
// //                     required value={formData.position}
// //                     onChange={e => setFormData(p => ({ ...p, position: e.target.value }))}
// //                     className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all appearance-none cursor-pointer text-slate-300"
// //                   >
// //                     <option value="" disabled hidden>Select Core Dynamic Field Tracker</option>
// //                     <option value="Medical Deployment Officer">Medical Deployment Officer</option>
// //                     <option value="Field Logistics Manager">Field Logistics Manager</option>
// //                     <option value="Crisis Relief Volunteer">Crisis Relief Volunteer</option>
// //                     <option value="Regional Program Director">Regional Program Director</option>
// //                   </select>
// //                   <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-500">
// //                     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"/></svg>
// //                   </div>
// //                 </div>
// //               </div>

// //               <div className="space-y-1">
// //                 <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Cover Letter / Statement of Purpose *</label>
// //                 <textarea 
// //                   required rows={5} placeholder="Describe your field experiences, operational capability tracks, and alignment motivations here..."
// //                   value={formData.message} onChange={e => setFormData(p => ({ ...p, message: e.target.value }))}
// //                   className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all resize-none text-white" 
// //                 />
// //               </div>

// //               <div className="grid md:grid-cols-2 gap-6">
// //                 <div className="space-y-1">
// //                   <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Curriculum Vitae / Resume (PDF Only)</label>
// //                   <div className="relative border border-dashed border-white/10 hover:border-yellow-400/40 transition-colors rounded-xl p-4 bg-slate-900/30 flex flex-col items-center justify-center text-center group/file">
// //                     <input type="file" accept=".pdf" onChange={e => handleFileConversion(e, "cv")} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
// //                     <svg className="w-5 h-5 text-slate-500 group-hover/file:text-yellow-400/80 mb-1.5 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/></svg>
// //                     <span className="text-xs font-medium truncate max-w-[220px] text-slate-300 block">
// //                       {cvFile ? `✅ ${cvFile.name}` : "Upload CV Module"}
// //                     </span>
// //                     <span className="text-[9px] text-slate-500 mt-0.5 font-mono">Max size threshold: 4.5MB</span>
// //                   </div>
// //                 </div>

// //                 <div className="space-y-1">
// //                   <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Supporting Documents (Certificates/ID)</label>
// //                   <div className="relative border border-dashed border-white/10 hover:border-yellow-400/40 transition-colors rounded-xl p-4 bg-slate-900/30 flex flex-col items-center justify-center text-center group/file">
// //                     <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={e => handleFileConversion(e, "doc")} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
// //                     <svg className="w-5 h-5 text-slate-500 group-hover/file:text-yellow-400/80 mb-1.5 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
// //                     <span className="text-xs font-medium truncate max-w-[220px] text-slate-300 block">
// //                       {docFile ? `✅ ${docFile.name}` : "Upload Supplementary Files"}
// //                     </span>
// //                     <span className="text-[9px] text-slate-500 mt-0.5 font-mono">PDF, PNG, JPG variants</span>
// //                   </div>
// //                 </div>
// //               </div>

// //               <motion.button 
// //                 type="submit" disabled={loading}
// //                 whileHover={!loading ? { scale: 1.01 } : {}} whileTap={!loading ? { scale: 0.99 } : {}}
// //                 className="w-full py-4 mt-2 font-black rounded-xl uppercase tracking-widest text-xs text-center border-none transition-all disabled:opacity-40 cursor-pointer block font-mono"
// //                 style={{ backgroundColor: timeTheme.accent, color: "#020617" }}
// //               >
// //                 {loading ? "Transmitting Matrix Data Blocks..." : !userSession?.isLoggedIn ? "Verify Identity & Execute Deployment" : "Submit Formal Application"}
// //               </motion.button>
// //             </form>
// //           </motion.div>
// //         ) : (
// //           /* ─── PREMIUM GOLDEN OFFERS SUCCESS VIEW ONBOARDING ACCELERATOR ─── */
// //           <motion.div 
// //             key="success-view" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
// //             className="text-center py-6 flex flex-col items-center justify-center text-white"
// //           >
// //             <div className="h-16 w-16 bg-gradient-to-br from-yellow-400 to-amber-500 text-slate-950 flex items-center justify-center rounded-2xl mb-6 shadow-xl shadow-yellow-500/10 rotate-3 transform transition-transform hover:rotate-12">
// //               <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
// //               </svg>
// //             </div>

// //             <h3 className="text-2xl font-black uppercase tracking-tight italic mb-2">
// //               Dossier Transmitted <span className="text-yellow-400">Successfully!</span>
// //             </h3>
// //             <p className="text-xs text-slate-400 max-w-md mx-auto mb-6 leading-relaxed">
// //               Your validation papers are secure within our node network. To access your live review graphs and verify your global assignment perks, authorize your login session.
// //             </p>

// //             {/* Golden Offers Premium Layout Badge */}
// //             <div className="w-full max-w-md bg-gradient-to-r from-amber-500/10 via-yellow-500/5 to-transparent border border-yellow-500/20 rounded-2xl p-5 mb-8 text-left relative overflow-hidden group">
// //               <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:scale-110 transition-transform">
// //                 <svg className="w-14 h-14 text-yellow-400" fill="currentColor" viewBox="0 0 20 20"><path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z"/></svg>
// //               </div>
// //               <span className="text-[9px] font-mono font-black uppercase bg-yellow-400 text-slate-950 px-2 py-0.5 rounded tracking-widest">
// //                 Unlocked Perks Pending Verification
// //               </span>
// //               <ul className="mt-4 space-y-2 text-xs text-slate-300 font-medium">
// //                 <li className="flex items-center gap-2 text-slate-200">
// //                   <span className="text-yellow-400">⚡</span> Priority Application Evaluation Fast-Tracking
// //                 </li>
// //                 <li className="flex items-center gap-2 text-slate-200">
// //                   <span className="text-yellow-400">🌍</span> Field Operations Medical Coverage Options
// //                 </li>
// //                 <li className="flex items-center gap-2 text-slate-200">
// //                   <span className="text-yellow-400">💰</span> Base Compensation Optimization Tiers
// //                 </li>
// //               </ul>
// //             </div>

// //             <button 
// //               type="button"
// //               onClick={() => router.push("/auth/login")}
// //               className="w-full max-w-md py-4 bg-gradient-to-r from-yellow-400 to-amber-500 text-slate-950 font-black text-xs uppercase font-mono tracking-widest rounded-xl hover:brightness-110 active:scale-[0.99] transition-all shadow-lg shadow-yellow-500/10 cursor-pointer border-none"
// //             >
// //               Secure Login to Claim Offers →
// //             </button>
// //           </motion.div>
// //         )}
// //       </AnimatePresence>
// //     </motion.div>
// //   );
// // }




// // 'use client';

// // import React, { useState, useEffect } from "react";
// // import { motion, AnimatePresence } from "framer-motion";
// // import { useRouter, useSearchParams } from "next/navigation";

// // export default function VerifiedSignUpForm() {
// //   const router = useRouter();
// //   const searchParams = useSearchParams();
  
// //   const [step, setStep] = useState(1); // 1 = Details, 2 = Code Verification Input
// //   const [formData, setFormData] = useState({ name: "", email: "", password: "", otp: "" });
// //   const [verificationPayload, setVerificationPayload] = useState("");
// //   const [loading, setLoading] = useState(false);
// //   const [errorMessage, setErrorMessage] = useState("");

// //   // Populate email automatically if they already typed it into the careers form
// //   useEffect(() => {
// //     const cachedApplication = localStorage.getItem("weren_pending_application");
// //     if (cachedApplication) {
// //       const parsed = JSON.parse(cachedApplication);
// //       if (parsed.formData?.email) {
// //         setFormData(p => ({ ...p, email: parsed.formData.email, name: parsed.formData.name }));
// //       }
// //     }
// //   }, []);

// //   // Step 1: Request Secure OTP via Resend Serverless Engine
// //   const handleRequestOTP = async (e: React.FormEvent) => {
// //     e.preventDefault();
// //     if (!formData.email || !formData.name || !formData.password) {
// //       setErrorMessage("Please fill all configuration vectors.");
// //       return;
// //     }
// //     setLoading(true);
// //     setErrorMessage("");

// //     try {
// //       const res = await fetch("/api/auth/send-otp", {
// //         method: "POST",
// //         headers: { "Content-Type": "application/json" },
// //         body: JSON.stringify({ email: formData.email, name: formData.name }),
// //       });
// //       const data = await res.json();

// //       if (res.ok) {
// //         setVerificationPayload(data.verificationPayload);
// //         setStep(2); // Morph layout over to code validation terminal entry view
// //       } else {
// //         setErrorMessage(data.error || "Failed to transmit secure code infrastructure.");
// //       }
// //     } catch (err) {
// //       setErrorMessage("Network socket interface timeout.");
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   // Step 2: Verify Cryptographic SHA Token Integrity & Authorize Session
// //   const handleVerifyAndSignUp = async (e: React.FormEvent) => {
// //     e.preventDefault();
// //     if (!formData.otp) return;
// //     setLoading(true);
// //     setErrorMessage("");

// //     try {
// //       const res = await fetch("/api/auth/verify-signup", {
// //         method: "POST",
// //         headers: { "Content-Type": "application/json" },
// //         body: JSON.stringify({
// //           ...formData,
// //           verificationPayload
// //         }),
// //       });
// //       const data = await res.json();

// //       if (res.ok) {
// //         // 1. Establish profile security session cookies/keys in client ecosystem
// //         localStorage.setItem("weren_user_session", "active_session_token_xyz");
        
// //         // 2. State preserve catch redirect checks: bounce back to career pipeline or go straight to dashboard
// //         const redirectTarget = searchParams.get("redirect") || "/dashboard";
        
// //         router.push(redirectTarget);
// //       } else {
// //         setErrorMessage(data.error || "Validation signature verification conflict.");
// //       }
// //     } catch (err) {
// //       setErrorMessage("Transmission array processing crash.");
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   return (
// //     <motion.div 
// //       initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
// //       className="max-w-md mx-auto bg-slate-950/50 border border-white/10 backdrop-blur-md rounded-[2.5rem] p-8 md:p-10 shadow-2xl text-white relative"
// //     >
// //       <header className="mb-6">
// //         <div className="flex items-center gap-1.5 mb-1">
// //           <span className="text-[9px] font-mono uppercase tracking-widest text-slate-500">Security Access Node</span>
// //         </div>
// //         <h2 className="text-2xl font-black uppercase tracking-tight italic">
// //           {step === 1 ? "Identity Core Creation" : "Confirm Security Matrix"}
// //         </h2>
// //         <p className="text-xs text-slate-400 mt-0.5">
// //           {step === 1 
// //             ? "Configure authentication vectors to generate email clearance verification codes." 
// //             : `A cryptographic code has moved to your inbox: ${formData.email}`}
// //         </p>
// //       </header>

// //       {errorMessage && (
// //         <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="p-4 mb-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-mono">
// //           ⚠️ {errorMessage}
// //         </motion.div>
// //       )}

// //       <AnimatePresence mode="wait">
// //         {step === 1 ? (
// //           /* STEP 1 FORM BLOCK: PROFILE DATA CAPTURE */
// //           <motion.form key="step1-inputs" initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 8 }} onSubmit={handleRequestOTP} className="space-y-4">
// //             <div className="space-y-1">
// //               <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Full Name</label>
// //               <input type="text" required placeholder="Alexander Weren" value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400 outline-none transition-all text-slate-200" />
// //             </div>
// //             <div className="space-y-1">
// //               <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Email Address</label>
// //               <input type="email" required placeholder="alex@domain.com" value={formData.email} onChange={e => setFormData(p => ({ ...p, email: e.target.value }))} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400 outline-none transition-all text-slate-200" />
// //             </div>
// //             <div className="space-y-1">
// //               <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Secret Access Password</label>
// //               <input type="password" required placeholder="••••••••••••" value={formData.password} onChange={e => setFormData(p => ({ ...p, password: e.target.value }))} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400 outline-none transition-all text-slate-200" />
// //             </div>
// //             <button type="submit" disabled={loading} className="w-full py-4 mt-2 font-black rounded-xl uppercase tracking-widest text-xs text-center bg-yellow-400 text-slate-950 disabled:opacity-40 cursor-pointer hover:brightness-110 active:scale-[0.99] border-none font-mono transition-all">
// //               {loading ? "Transmitting Code Node..." : "Verify Identity Initialization"}
// //             </button>
// //           </motion.form>
// //         ) : (
// //           /* STEP 2 FORM BLOCK: SECURE DIGITAL SECURITY KEY TERMINAL ENTRY */
// //           <motion.form key="step2-otp" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} onSubmit={handleVerifyAndSignUp} className="space-y-5">
// //             <div className="space-y-2 text-center">
// //               <label className="text-[10px] uppercase tracking-widest text-slate-400 font-black block">Enter 6-Digit Transmission Key</label>
// //               <input 
// //                 type="text" required maxLength={6} placeholder="000000" 
// //                 value={formData.otp} onChange={e => setFormData(p => ({ ...p, otp: e.target.value.replace(/\D/g, '') }))} 
// //                 className="w-44 mx-auto text-center font-mono tracking-[0.4em] text-2xl bg-slate-950 border border-white/10 rounded-xl py-3 focus:border-yellow-400 text-yellow-400 outline-none transition-all block" 
// //               />
// //             </div>
// //             <div className="space-y-2">
// //               <button type="submit" disabled={loading} className="w-full py-4 font-black rounded-xl uppercase tracking-widest text-xs text-center bg-gradient-to-r from-emerald-500 to-teal-600 text-white disabled:opacity-40 cursor-pointer shadow-lg shadow-emerald-500/10 hover:brightness-110 active:scale-[0.99] border-none font-mono transition-all">
// //                 {loading ? "Confirming Hash Blocks..." : "Complete Clearance Sign Up"}
// //               </button>
// //               <button type="button" onClick={() => setStep(1)} className="w-full text-center text-slate-500 hover:text-slate-300 transition-colors text-[10px] uppercase tracking-widest font-mono cursor-pointer bg-transparent border-none py-2 block">
// //                 ← Return to Inputs Module
// //               </button>
// //             </div>
// //           </motion.form>
// //         )}
// //       </AnimatePresence>
// //     </motion.div>
// //   );
// // }



// // // 'use client';

// // // import React, { useState } from "react";
// // // import { motion, AnimatePresence } from "framer-motion";

// // // export default function VerifiedSignUpForm() {
// // //   const [step, setStep] = useState(1); // Step 1: Input details, Step 2: Input OTP code
// // //   const [formData, setFormData] = useState({ name: "", email: "", password: "", otp: "" });
// // //   const [verificationPayload, setVerificationPayload] = useState("");
// // //   const [loading, setLoading] = useState(false);
// // //   const [errorMessage, setErrorMessage] = useState("");

// // //   // Step 1: Send OTP to email via Resend
// // //   const handleRequestOTP = async (e: React.FormEvent) => {
// // //     e.preventDefault();
// // //     if (!formData.email || !formData.name) return;
// // //     setLoading(true);
// // //     setErrorMessage("");

// // //     try {
// // //       const res = await fetch("/api/auth/send-otp", {
// // //         method: "POST",
// // //         headers: { "Content-Type": "application/json" },
// // //         body: JSON.stringify({ email: formData.email, name: formData.name }),
// // //       });
// // //       const data = await res.json();

// // //       if (res.ok) {
// // //         setVerificationPayload(data.verificationPayload);
// // //         setStep(2); // Move gracefully to OTP entry screen
// // //       } else {
// // //         setErrorMessage(data.error || "Failed to transmit secure code.");
// // //       }
// // //     } catch (err) {
// // //       setErrorMessage("Network interface timeout error.");
// // //     } finally {
// // //       setLoading(false);
// // //     }
// // //   };

// // //   // Step 2: Validate OTP and complete sign up
// // //   const handleVerifyAndSignUp = async (e: React.FormEvent) => {
// // //     e.preventDefault();
// // //     if (!formData.otp) return;
// // //     setLoading(true);
// // //     setErrorMessage("");

// // //     try {
// // //       const res = await fetch("/api/auth/verify-signup", {
// // //         method: "POST",
// // //         headers: { "Content-Type": "application/json" },
// // //         body: JSON.stringify({
// // //           ...formData,
// // //           verificationPayload
// // //         }),
// // //       });
// // //       const data = await res.json();

// // //       if (res.ok) {
// // //         alert("Account verified and setup complete!");
// // //         // Reset state or route them straight into your logged-in dashboard layout here
// // //       } else {
// // //         setErrorMessage(data.error || "Validation block mismatch.");
// // //       }
// // //     } catch (err) {
// // //       setErrorMessage("Transmission link processing crash.");
// // //     } finally {
// // //       setLoading(false);
// // //     }
// // //   };

// // //   return (
// // //     <motion.div className="max-w-md mx-auto bg-slate-900/50 border border-white/10 backdrop-blur-md rounded-[2.5rem] p-8 md:p-10 shadow-2xl text-white">
// // //       <header className="mb-6">
// // //         <h2 className="text-2xl font-black uppercase tracking-tight">
// // //           {step === 1 ? "Create Account" : "Confirm Security"}
// // //         </h2>
// // //         <p className="text-xs text-slate-400 mt-1">
// // //           {step === 1 ? "Enter valid credentials to request secure identity token." : `A verification code has traveled to ${formData.email}`}
// // //         </p>
// // //       </header>

// // //       {errorMessage && (
// // //         <div className="p-4 mb-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium">
// // //           ⚠️ {errorMessage}
// // //         </div>
// // //       )}

// // //       <AnimatePresence mode="wait">
// // //         {step === 1 ? (
// // //           /* STEP 1 FORM MODULE: MAIN CREDENTIALS */
// // //           <motion.form key="step1" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} onSubmit={handleRequestOTP} className="space-y-4">
// // //             <div className="space-y-1">
// // //               <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Full Name</label>
// // //               <input type="text" required placeholder="Alexander Weren" value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400 outline-none transition-all" />
// // //             </div>
// // //             <div className="space-y-1">
// // //               <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Email Address</label>
// // //               <input type="email" required placeholder="alex@domain.com" value={formData.email} onChange={e => setFormData(p => ({ ...p, email: e.target.value }))} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400 outline-none transition-all" />
// // //             </div>
// // //             <div className="space-y-1">
// // //               <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Password</label>
// // //               <input type="password" required placeholder="••••••••••••" value={formData.password} onChange={e => setFormData(p => ({ ...p, password: e.target.value }))} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400 outline-none transition-all" />
// // //             </div>
// // //             <button type="submit" disabled={loading} className="w-full py-4 mt-2 font-black rounded-xl uppercase tracking-widest text-xs text-center bg-yellow-400 text-slate-950 disabled:opacity-40 cursor-pointer hover:brightness-110 active:scale-[0.99] transition-all">
// // //               {loading ? "Sending Verification Code..." : "Verify Email Initialization"}
// // //             </button>
// // //           </motion.form>
// // //         ) : (
// // //           /* STEP 2 FORM MODULE: OTP VERIFICATION CODE ENTRY */
// // //           <motion.form key="step2" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} onSubmit={handleVerifyAndSignUp} className="space-y-5">
// // //             <div className="space-y-2 text-center">
// // //               <label className="text-[10px] uppercase tracking-widest text-slate-400 font-black block">Enter 6-Digit Code</label>
// // //               <input type="text" required maxLength={6} placeholder="000000" value={formData.otp} onChange={e => setFormData(p => ({ ...p, otp: e.target.value.replace(/\D/g, '') }))} className="w-40 mx-auto text-center font-mono tracking-[0.5em] text-2xl bg-slate-950 border border-white/10 rounded-xl py-3 focus:border-yellow-400 outline-none transition-all block" />
// // //             </div>
// // //             <div className="space-y-2">
// // //               <button type="submit" disabled={loading} className="w-full py-4 font-black rounded-xl uppercase tracking-widest text-xs text-center bg-gradient-to-r from-emerald-500 to-teal-600 text-white disabled:opacity-40 cursor-pointer shadow-lg shadow-emerald-500/10 hover:brightness-110 active:scale-[0.99] transition-all">
// // //                 {loading ? "Validating Security Hash..." : "Complete Final Registration"}
// // //               </button>
// // //               <button type="button" onClick={() => setStep(1)} className="w-full text-center text-slate-500 hover:text-slate-300 transition-colors text-xs font-bold underline cursor-pointer bg-transparent border-none py-2 block">
// // //                 ← Edit Credentials info
// // //               </button>
// // //             </div>
// // //           </motion.form>
// // //         )}
// // //       </AnimatePresence>
// // //     </motion.div>
// // //   );
// // // }


// // 'use client';

// // import React, { useState, useEffect } from "react";
// // import { motion, AnimatePresence } from "framer-motion";
// // import { useRouter } from "next/navigation";

// // interface FilePayload {
// //   name: string;
// //   base64: string;
// // }

// // interface AdvancedApplicationFormProps {
// //   timeTheme?: { accent: string };
// //   GLOBAL_VARIANTS?: { itemFadeUp: any };
// // }

// // export default function AdvancedApplicationForm({ 
// //   timeTheme = { accent: "#fbbf24" }, 
// //   GLOBAL_VARIANTS = { itemFadeUp: { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } } } 
// // }: AdvancedApplicationFormProps) {
// //   const router = useRouter();
// //   const [mounted, setMounted] = useState(false);
// //   const [loading, setLoading] = useState(false);
// //   const [submitSuccess, setSubmitSuccess] = useState(false);
  
// //   // Dynamic Authentication Session Tracker
// //   const [userSession, setUserSession] = useState<{ isLoggedIn: boolean; userId?: string } | null>(null);

// //   // Form Fields State
// //   const [formData, setFormData] = useState({ name: "", email: "", position: "", message: "" });
// //   const [cvFile, setCvFile] = useState<FilePayload | null>(null);
// //   const [docFile, setDocFile] = useState<FilePayload | null>(null);

// //   useEffect(() => {
// //     setMounted(true);
    
// //     // 1. Check if user is logged in
// //     const sessionToken = localStorage.getItem("weren_user_session");
// //     if (sessionToken) {
// //       setUserSession({ isLoggedIn: true, userId: "user_98765" });
// //     }

// //     // 2. State Recovery Bridge: Check if user just returned from a signup redirection cycle
// //     const cachedApplication = localStorage.getItem("weren_pending_application");
// //     if (cachedApplication) {
// //       const parsed = JSON.parse(cachedApplication);
      
// //       // Re-populate the form inputs so the user doesn't lose their data
// //       setFormData(parsed.formData);
// //       setCvFile(parsed.cvFile);
// //       setDocFile(parsed.docFile);
      
// //       // If they successfully logged in/signed up during the redirect loop, auto-submit right away!
// //       if (sessionToken) {
// //         autoSubmitRecoveredApplication(parsed);
// //       }
// //     }
// //   }, []);

// //   const autoSubmitRecoveredApplication = async (payload: any) => {
// //     setLoading(true);
// //     try {
// //       const res = await fetch("/api/apply", {
// //         method: "POST",
// //         headers: { "Content-Type": "application/json" },
// //         body: JSON.stringify({
// //           ...payload.formData,
// //           cvFile: payload.cvFile,
// //           docFile: payload.docFile,
// //           userId: "user_98765"
// //         })
// //       });

// //       if (res.ok) {
// //         // Build tracking entry receipt for dashboard synchronization
// //         const applicationReceipt = {
// //           id: `APP-${Math.floor(1000 + Math.random() * 9000)}`,
// //           position: payload.formData.position,
// //           submittedAt: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
// //           status: "Under Review",
// //           statusColor: "text-blue-400 bg-blue-500/10 border-blue-500/20",
// //           files: [payload.cvFile?.name, payload.docFile?.name].filter(Boolean)
// //         };

// //         const existingApps = JSON.parse(localStorage.getItem("weren_user_applications") || "[]");
// //         existingApps.unshift(applicationReceipt);
// //         localStorage.setItem("weren_user_applications", JSON.stringify(existingApps));

// //         localStorage.removeItem("weren_pending_application");
// //         setSubmitSuccess(true);
// //         setFormData({ name: "", email: "", position: "", message: "" });
// //         setCvFile(null);
// //         setDocFile(null);
// //       } else {
// //         alert("Autosubmit processing encountered an API error.");
// //       }
// //     } catch (err) {
// //       console.error("Link processing crash during recovery:", err);
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   const handleFileConversion = (e: React.ChangeEvent<HTMLInputElement>, type: "cv" | "doc") => {
// //     const file = e.target.files?.[0];
// //     if (!file) return;

// //     // Strict 4.5MB Serverless Function guard rail limit
// //     if (file.size > 4.5 * 1024 * 1024) {
// //       alert("File limit threshold exceeded. Please compress your file below 4.5MB.");
// //       e.target.value = "";
// //       return;
// //     }

// //     const reader = new FileReader();
// //     reader.readAsDataURL(file);
// //     reader.onload = () => {
// //       const payload = { name: file.name, base64: reader.result as string };
// //       if (type === "cv") setCvFile(payload);
// //       if (type === "doc") setDocFile(payload);
// //     };
// //   };

// //   const handleApplySubmit = async (e: React.FormEvent) => {
// //     e.preventDefault();

// //     if (!formData.name || !formData.email || !formData.position || !formData.message) {
// //       alert("Please fill out all required fields before deploying application data.");
// //       return;
// //     }

// //     // ─── AUTHENTICATION GATEWAY BRIDGE ───
// //     if (!userSession || !userSession.isLoggedIn) {
// //       // Securely cache form details into local browser memory storage
// //       const stateToCache = { formData, cvFile, docFile };
// //       localStorage.setItem("weren_pending_application", JSON.stringify(stateToCache));
      
// //       alert("Verification Required: Your form progress and attachments have been cached safely. Please confirm your email identity to execute submission.");
      
// //       // Bounce to registration module with explicit redirect parameter back here
// //       router.push("/auth/signup?redirect=/careers");
// //       return;
// //     }

// //     // Standard logged-in submission routine
// //     setLoading(true);
// //     try {
// //       const res = await fetch("/api/apply", {
// //         method: "POST",
// //         headers: { "Content-Type": "application/json" },
// //         body: JSON.stringify({ ...formData, cvFile, docFile, userId: userSession.userId })
// //       });

// //       if (res.ok) {
// //         // Create tracking receipt for live dashboard syncing
// //         const applicationReceipt = {
// //           id: `APP-${Math.floor(1000 + Math.random() * 9000)}`,
// //           position: formData.position,
// //           submittedAt: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
// //           status: "Under Review",
// //           statusColor: "text-blue-400 bg-blue-500/10 border-blue-500/20",
// //           files: [cvFile?.name, docFile?.name].filter(Boolean)
// //         };

// //         const existingApps = JSON.parse(localStorage.getItem("weren_user_applications") || "[]");
// //         existingApps.unshift(applicationReceipt);
// //         localStorage.setItem("weren_user_applications", JSON.stringify(existingApps));

// //         localStorage.removeItem("weren_pending_application");
// //         setSubmitSuccess(true);
// //         setFormData({ name: "", email: "", position: "", message: "" });
// //         setCvFile(null);
// //         setDocFile(null);
// //         (document.getElementById("applyForm") as HTMLFormElement)?.reset();
// //       } else {
// //         alert("API Pipeline rejected transaction package.");
// //       }
// //     } catch (err) {
// //       alert("Network exception error handling file streaming nodes.");
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   // Next.js Hydration & Mounting Guard
// //   if (!mounted) {
// //     return <div className="max-w-3xl mx-auto h-96 bg-white/5 animate-pulse rounded-[2.5rem]" />;
// //   }

// //   return (
// //     <motion.div 
// //       initial="initial" animate="animate" variants={GLOBAL_VARIANTS.itemFadeUp}
// //       className="max-w-3xl mx-auto bg-slate-950/40 border border-white/10 backdrop-blur-md rounded-[2.5rem] p-6 md:p-12 text-white shadow-2xl relative overflow-hidden"
// //     >
// //       <AnimatePresence mode="wait">
// //         {!submitSuccess ? (
// //           <motion.div key="form-view" exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
// //             <header className="mb-8">
// //               <div className="flex items-center gap-2 mb-2">
// //                 <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
// //                 <span className="text-[10px] uppercase tracking-widest font-mono text-slate-400">Weren Care Portal</span>
// //               </div>
// //               <h2 className="text-3xl font-black italic uppercase tracking-tight">Direct Application</h2>
// //               <p className="text-xs text-slate-400 mt-1">Compile your operational dossiers, validation background parameters, and credentials pack.</p>
// //             </header>

// //             <form id="applyForm" className="space-y-6" onSubmit={handleApplySubmit}>
// //               {/* Name & Email Field Blocks */}
// //               <div className="grid md:grid-cols-2 gap-6">
// //                 <div className="space-y-1">
// //                   <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Full Name *</label>
// //                   <input 
// //                     type="text" required placeholder="Alexander Weren"
// //                     value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
// //                     className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all text-white" 
// //                   />
// //                 </div>
// //                 <div className="space-y-1">
// //                   <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Email Address *</label>
// //                   <input 
// //                     type="email" required placeholder="alex@domain.com"
// //                     value={formData.email} onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
// //                     className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all text-white" 
// //                   />
// //                 </div>
// //               </div>

// //               {/* Job Dropdown */}
// //               <div className="space-y-1">
// //                 <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Desired Track / Position *</label>
// //                 <div className="relative">
// //                   <select 
// //                     required value={formData.position}
// //                     onChange={e => setFormData(p => ({ ...p, position: e.target.value }))}
// //                     className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all appearance-none cursor-pointer text-slate-300"
// //                   >
// //                     <option value="" disabled hidden>Select Core Dynamic Field Tracker</option>
// //                     <option value="Medical Deployment Officer">Medical Deployment Officer</option>
// //                     <option value="Field Logistics Manager">Field Logistics Manager</option>
// //                     <option value="Crisis Relief Volunteer">Crisis Relief Volunteer</option>
// //                     <option value="Regional Program Director">Regional Program Director</option>
// //                   </select>
// //                   <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-500">
// //                     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"/></svg>
// //                   </div>
// //                 </div>
// //               </div>

// //               {/* Cover Letter Input */}
// //               <div className="space-y-1">
// //                 <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Cover Letter / Statement of Purpose *</label>
// //                 <textarea 
// //                   required rows={5} placeholder="Describe your field experiences, operational capability tracks, and alignment motivations here..."
// //                   value={formData.message} onChange={e => setFormData(p => ({ ...p, message: e.target.value }))}
// //                   className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all resize-none text-white" 
// //                 />
// //               </div>

// //               {/* File Upload Panels */}
// //               <div className="grid md:grid-cols-2 gap-6">
// //                 {/* CV Uploader */}
// //                 <div className="space-y-1">
// //                   <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Curriculum Vitae / Resume (PDF Only)</label>
// //                   <div className="relative border border-dashed border-white/10 hover:border-yellow-400/40 transition-colors rounded-xl p-4 bg-slate-900/30 flex flex-col items-center justify-center text-center group/file">
// //                     <input type="file" accept=".pdf" onChange={e => handleFileConversion(e, "cv")} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
// //                     <svg className="w-5 h-5 text-slate-500 group-hover/file:text-yellow-400/80 mb-1.5 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/></svg>
// //                     <span className="text-xs font-medium truncate max-w-[220px] text-slate-300 block">
// //                       {cvFile ? `✅ ${cvFile.name}` : "Upload CV Module"}
// //                     </span>
// //                     <span className="text-[9px] text-slate-500 mt-0.5 font-mono">Max size threshold: 4.5MB</span>
// //                   </div>
// //                 </div>

// //                 {/* Supporting Papers */}
// //                 <div className="space-y-1">
// //                   <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Supporting Documents (Certificates/ID)</label>
// //                   <div className="relative border border-dashed border-white/10 hover:border-yellow-400/40 transition-colors rounded-xl p-4 bg-slate-900/30 flex flex-col items-center justify-center text-center group/file">
// //                     <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={e => handleFileConversion(e, "doc")} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
// //                     <svg className="w-5 h-5 text-slate-500 group-hover/file:text-yellow-400/80 mb-1.5 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
// //                     <span className="text-xs font-medium truncate max-w-[220px] text-slate-300 block">
// //                       {docFile ? `✅ ${docFile.name}` : "Upload Supplementary Files"}
// //                     </span>
// //                     <span className="text-[9px] text-slate-500 mt-0.5 font-mono">PDF, PNG, JPG variants</span>
// //                   </div>
// //                 </div>
// //               </div>

// //               {/* Submission CTA Trigger Button */}
// //               <motion.button 
// //                 type="submit" disabled={loading}
// //                 whileHover={!loading ? { scale: 1.01 } : {}} whileTap={!loading ? { scale: 0.99 } : {}}
// //                 className="w-full py-4 mt-2 font-black rounded-xl uppercase tracking-widest text-xs text-center border-none transition-all disabled:opacity-40 cursor-pointer block font-mono"
// //                 style={{ backgroundColor: timeTheme.accent, color: "#020617" }}
// //               >
// //                 {loading ? "Transmitting Matrix Data Blocks..." : !userSession?.isLoggedIn ? "Verify Identity & Execute Deployment" : "Submit Formal Application"}
// //               </motion.button>
// //             </form>
// //           </motion.div>
// //         ) : (
// //           /* Modern Success State Card */
// //           <motion.div 
// //             key="success-view" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
// //             className="text-center py-12 flex flex-col items-center justify-center"
// //           >
// //             <div className="h-16 w-16 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center rounded-full mb-6 shadow-xl shadow-emerald-500/5">
// //               <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"/></svg>
// //             </div>
// //             <h3 className="text-2xl font-black uppercase tracking-tight italic text-white mb-2">Dossier Safely Registered</h3>
// //             <p className="text-sm text-slate-400 max-w-md mx-auto mb-6">
// //               Your application credentials and verification papers have crossed into our core systems. A synchronized pipeline tracking record has been pushed onto your dashboard.
// //             </p>
// //             <button 
// //               type="button"
// //               onClick={() => router.push("/dashboard")}
// //               className="px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs uppercase font-mono tracking-widest text-slate-200 transition-all cursor-pointer"
// //             >
// //               Access Identity Dashboard →
// //             </button>
// //           </motion.div>
// //         )}
// //       </AnimatePresence>
// //     </motion.div>
// //   );
// // }


// // // 'use client';

// // // import React, { useState, useEffect } from "react";
// // // import { motion, AnimatePresence } from "framer-motion";
// // // import { useRouter } from "next/navigation";

// // // interface FilePayload {
// // //   name: string;
// // //   base64: string;
// // // }

// // // interface AdvancedApplicationFormProps {
// // //   timeTheme?: { accent: string };
// // //   GLOBAL_VARIANTS?: { itemFadeUp: any };
// // // }

// // // export default function AdvancedApplicationForm({ 
// // //   timeTheme = { accent: "#fbbf24" }, 
// // //   GLOBAL_VARIANTS = { itemFadeUp: { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } } } 
// // // }: AdvancedApplicationFormProps) {
// // //   const router = useRouter();
// // //   const [mounted, setMounted] = useState(false);
// // //   const [loading, setLoading] = useState(false);
// // //   const [submitSuccess, setSubmitSuccess] = useState(false);
  
// // //   // Dynamic Authentication Session Tracker
// // //   const [userSession, setUserSession] = useState<{ isLoggedIn: boolean; userId?: string } | null>(null);

// // //   // Form Fields State
// // //   const [formData, setFormData] = useState({ name: "", email: "", position: "", message: "" });
// // //   const [cvFile, setCvFile] = useState<FilePayload | null>(null);
// // //   const [docFile, setDocFile] = useState<FilePayload | null>(null);

// // //   useEffect(() => {
// // //     setMounted(true);
    
// // //     // 1. Check if user is logged in
// // //     const sessionToken = localStorage.getItem("weren_user_session");
// // //     let activeSession = null;
// // //     if (sessionToken) {
// // //       activeSession = { isLoggedIn: true, userId: "user_98765" };
// // //       setUserSession(activeSession);
// // //     }

// // //     // 2. State Recovery Bridge: Check if user just returned from a signup redirection cycle
// // //     const cachedApplication = localStorage.getItem("weren_pending_application");
// // //     if (cachedApplication) {
// // //       const parsed = JSON.parse(cachedApplication);
      
// // //       // Re-populate the form inputs so the user doesn't lose their data
// // //       setFormData(parsed.formData);
// // //       setCvFile(parsed.cvFile);
// // //       setDocFile(parsed.docFile);
      
// // //       // If they successfully logged in/signed up during the redirect loop, auto-submit right away!
// // //       if (sessionToken) {
// // //         autoSubmitRecoveredApplication(parsed);
// // //       }
// // //     }
// // //   }, []);

// // //   const autoSubmitRecoveredApplication = async (payload: any) => {
// // //     setLoading(true);
// // //     try {
// // //       const res = await fetch("/api/apply", {
// // //         method: "POST",
// // //         headers: { "Content-Type": "application/json" },
// // //         body: JSON.stringify({
// // //           ...payload.formData,
// // //           cvFile: payload.cvFile,
// // //           docFile: payload.docFile,
// // //           userId: "user_98765" // Maps submission to their newly generated profile node
// // //         })
// // //       });

// // //       if (res.ok) {
// // //         localStorage.removeItem("weren_pending_application");
// // //         setSubmitSuccess(true);
// // //         setFormData({ name: "", email: "", position: "", message: "" });
// // //         setCvFile(null);
// // //         setDocFile(null);
// // //       } else {
// // //         alert("Autosubmit processing encountered an API error.");
// // //       }
// // //     } catch (err) {
// // //       console.error("Link processing crash during recovery:", err);
// // //     } finally {
// // //       setLoading(false);
// // //     }
// // //   };

// // //   const handleFileConversion = (e: React.ChangeEvent<HTMLInputElement>, type: "cv" | "doc") => {
// // //     const file = e.target.files?.[0];
// // //     if (!file) return;

// // //     // Strict 4.5MB Serverless Function guard rail limit
// // //     if (file.size > 4.5 * 1024 * 1024) {
// // //       alert("File limit threshold exceeded. Please compress your file below 4.5MB.");
// // //       e.target.value = "";
// // //       return;
// // //     }

// // //     const reader = new FileReader();
// // //     reader.readAsDataURL(file);
// // //     reader.onload = () => {
// // //       const payload = { name: file.name, base64: reader.result as string };
// // //       if (type === "cv") setCvFile(payload);
// // //       if (type === "doc") setDocFile(payload);
// // //     };
// // //   };

// // //   const handleApplySubmit = async (e: React.FormEvent) => {
// // //     e.preventDefault();

// // //     if (!formData.name || !formData.email || !formData.position || !formData.message) {
// // //       alert("Please fill out all required fields before deploying application data.");
// // //       return;
// // //     }

// // //     // ─── AUTHENTICATION GATEWAY BRIDGE ───
// // //     if (!userSession || !userSession.isLoggedIn) {
// // //       // Securely encrypt form details into local memory storage
// // //       const stateToCache = { formData, cvFile, docFile };
// // //       localStorage.setItem("weren_pending_application", JSON.stringify(stateToCache));
      
// // //       alert("Verification Required: Your form progress and attachments have been cached safely. Please confirm your email identity to execute submission.");
      
// // //       // Bounce to registration module with explicit path parameters returning back here
// // //       router.push("/auth/signup?redirect=/careers");
// // //       return;
// // //     }

// // //     // Standard logged-in submission routine
// // //     setLoading(true);
// // //     try {
// // //       const res = await fetch("/api/apply", {
// // //         method: "POST",
// // //         headers: { "Content-Type": "application/json" },
// // //         body: JSON.stringify({ ...formData, cvFile, docFile, userId: userSession.userId })
// // //       });

// // //       if (res.ok) {
// // //         localStorage.removeItem("weren_pending_application");
// // //         setSubmitSuccess(true);
// // //         setFormData({ name: "", email: "", position: "", message: "" });
// // //         setCvFile(null);
// // //         setDocFile(null);
// // //         (document.getElementById("applyForm") as HTMLFormElement)?.reset();
// // //       } else {
// // //         alert("API Pipeline rejected transaction package.");
// // //       }
// // //     } catch (err) {
// // //       alert("Network exception error handling file streaming nodes.");
// // //     } finally {
// // //       setLoading(false);
// // //     }
// // //   };

// // //   if (!mounted) {
// // //     return <div className="max-w-3xl mx-auto h-96 bg-white/5 animate-pulse rounded-[2.5rem]" />;
// // //   }

// // //   return (
// // //     <motion.div 
// // //       initial="initial" animate="animate" variants={GLOBAL_VARIANTS.itemFadeUp}
// // //       className="max-w-3xl mx-auto bg-slate-950/40 border border-white/10 backdrop-blur-md rounded-[2.5rem] p-6 md:p-12 text-white shadow-2xl relative overflow-hidden"
// // //     >
// // //       <AnimatePresence mode="wait">
// // //         {!submitSuccess ? (
// // //           <motion.div key="form-view" exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
// // //             <header className="mb-8">
// // //               <div className="flex items-center gap-2 mb-2">
// // //                 <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
// // //                 <span className="text-[10px] uppercase tracking-widest font-mono text-slate-400">Weren Care Portal</span>
// // //               </div>
// // //               <h2 className="text-3xl font-black italic uppercase tracking-tight">Direct Application</h2>
// // //               <p className="text-xs text-slate-400 mt-1">Compile your operational dossiers, validation background parameters, and credentials pack.</p>
// // //             </header>

// // //             <form id="applyForm" className="space-y-6" onSubmit={handleApplySubmit}>
// // //               {/* Name & Email Field Blocks */}
// // //               <div className="grid md:grid-cols-2 gap-6">
// // //                 <div className="space-y-1">
// // //                   <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Full Name *</label>
// // //                   <input 
// // //                     type="text" required placeholder="Alexander Weren"
// // //                     value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
// // //                     className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all" 
// // //                   />
// // //                 </div>
// // //                 <div className="space-y-1">
// // //                   <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Email Address *</label>
// // //                   <input 
// // //                     type="email" required placeholder="alex@domain.com"
// // //                     value={formData.email} onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
// // //                     className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all" 
// // //                   />
// // //                 </div>
// // //               </div>

// // //               {/* Job Dropdown Target Tracker */}
// // //               <div className="space-y-1">
// // //                 <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Desired Track / Position *</label>
// // //                 <div className="relative">
// // //                   <select 
// // //                     required value={formData.position}
// // //                     onChange={e => setFormData(p => ({ ...p, position: e.target.value }))}
// // //                     className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all appearance-none cursor-pointer text-slate-300"
// // //                   >
// // //                     <option value="" disabled hidden>Select Core Dynamic Field Tracker</option>
// // //                     <option value="Medical Deployment Officer">Medical Deployment Officer</option>
// // //                     <option value="Field Logistics Manager">Field Logistics Manager</option>
// // //                     <option value="Crisis Relief Volunteer">Crisis Relief Volunteer</option>
// // //                     <option value="Regional Program Director">Regional Program Director</option>
// // //                   </select>
// // //                   <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-500">
// // //                     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"/></svg>
// // //                   </div>
// // //                 </div>
// // //               </div>

// // //               {/* Cover Letter Input Container */}
// // //               <div className="space-y-1">
// // //                 <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Cover Letter / Statement of Purpose *</label>
// // //                 <textarea 
// // //                   required rows={5} placeholder="Describe your field experiences, operational capability tracks, and alignment motivations here..."
// // //                   value={formData.message} onChange={e => setFormData(p => ({ ...p, message: e.target.value }))}
// // //                   className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-yellow-400/70 focus:bg-slate-900 outline-none transition-all resize-none" 
// // //                 />
// // //               </div>

// // //               {/* Dynamic Binary Drag/Drop File Upload Panels */}
// // //               <div className="grid md:grid-cols-2 gap-6">
// // //                 {/* CV Uploader Block */}
// // //                 <div className="space-y-1">
// // //                   <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Curriculum Vitae / Resume (PDF Only)</label>
// // //                   <div className="relative border border-dashed border-white/10 hover:border-yellow-400/40 transition-colors rounded-xl p-4 bg-slate-900/30 flex flex-col items-center justify-center text-center group/file">
// // //                     <input type="file" accept=".pdf" onChange={e => handleFileConversion(e, "cv")} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
// // //                     <svg className="w-5 h-5 text-slate-500 group-hover/file:text-yellow-400/80 mb-1.5 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/></svg>
// // //                     <span className="text-xs font-medium truncate max-w-[220px] text-slate-300 block">
// // //                       {cvFile ? `✅ ${cvFile.name}` : "Upload CV Module"}
// // //                     </span>
// // //                     <span className="text-[9px] text-slate-500 mt-0.5 font-mono">Max size threshold: 4.5MB</span>
// // //                   </div>
// // //                 </div>

// // //                 {/* Credentials Supporting Papers Block */}
// // //                 <div className="space-y-1">
// // //                   <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black block">Supporting Documents (Certificates/ID)</label>
// // //                   <div className="relative border border-dashed border-white/10 hover:border-yellow-400/40 transition-colors rounded-xl p-4 bg-slate-900/30 flex flex-col items-center justify-center text-center group/file">
// // //                     <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={e => handleFileConversion(e, "doc")} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
// // //                     <svg className="w-5 h-5 text-slate-500 group-hover/file:text-yellow-400/80 mb-1.5 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
// // //                     <span className="text-xs font-medium truncate max-w-[220px] text-slate-300 block">
// // //                       {docFile ? `✅ ${docFile.name}` : "Upload Supplementary Files"}
// // //                     </span>
// // //                     <span className="text-[9px] text-slate-500 mt-0.5 font-mono">PDF, PNG, JPG variants</span>
// // //                   </div>
// // //                 </div>
// // //               </div>

// // //               {/* Execution Fire Trigger Button */}
// // //               <motion.button 
// // //                 type="submit" disabled={loading}
// // //                 whileHover={!loading ? { scale: 1.01 } : {}} whileTap={!loading ? { scale: 0.99 } : {}}
// // //                 className="w-full py-4 mt-2 font-black rounded-xl uppercase tracking-widest text-xs text-center border-none transition-all disabled:opacity-40 cursor-pointer block font-mono"
// // //                 style={{ backgroundColor: timeTheme.accent, color: "#020617" }}
// // //               >
// // //                 {loading ? "Transmitting Matrix Data Blocks..." : !userSession?.isLoggedIn ? "Verify Identity & Execute Deployment" : "Submit Formal Application"}
// // //               </motion.button>
// // //             </form>
// // //           </motion.div>
// // //         ) : (
// // //           /* Modern Success State Card View Overlay */
// // //           <motion.div 
// // //             key="success-view" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
// // //             className="text-center py-12 flex flex-col items-center justify-center"
// // //           >
// // //             <div className="h-16 w-16 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center rounded-full mb-6 shadow-xl shadow-emerald-500/5">
// // //               <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"/></svg>
// // //             </div>
// // //             <h3 className="text-2xl font-black uppercase tracking-tight italic text-white mb-2">Dossier Safely Registered</h3>
// // //             <p className="text-sm text-slate-400 max-w-md mx-auto mb-6">
// // //               Your application credentials and binary verification papers have crossed into our core checking systems. A pipeline tracking record has been pushed onto your dashboard.
// // //             </p>
// // //             <button 
// // //               onClick={() => router.push("/dashboard")}
// // //               className="px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs uppercase font-mono tracking-widest text-slate-200 transition-all cursor-pointer"
// // //             >
// // //               Access Identity Dashboard →
// // //             </button>
// // //           </motion.div>
// // //         )}
// // //       </AnimatePresence>
// // //     </motion.div>
// // //   );
// // // }


// // // // 'use client';

// // // // import React, { useEffect, useState } from "react";
// // // // import { motion } from "framer-motion";
// // // // import { useRouter } from "next/navigation";

// // // // interface FilePayload {
// // // //   name: string;
// // // //   base64: string;
// // // // }

// // // // export default function AdvancedApplicationForm({ timeTheme = { accent: "#fbbf24" }, GLOBAL_VARIANTS = { itemFadeUp: {} } }) {
// // // //   const router = useRouter();
// // // //   const [mounted, setMounted] = useState(false);
// // // //   const [loading, setLoading] = useState(false);
// // // //   const [formData, setFormData] = useState({ name: "", email: "", position: "", message: "" });
  
// // // //   // Real authentication check state (replace with your actual auth context/session logic later)
// // // //   const [userSession, setUserSession] = useState<{ isLoggedIn: boolean; userId?: string } | null>(null);
// // // //   const [cvFile, setCvFile] = useState<FilePayload | null>(null);
// // // //   const [docFile, setDocFile] = useState<FilePayload | null>(null);


// // // //   useEffect(() => {
// // // //     setMounted(true);
// // // //     // 1. Mock Check: Look for an active user session in your environment
// // // //     const sessionToken = localStorage.getItem("weren_user_session");
// // // //     if (sessionToken) {
// // // //       setUserSession({ isLoggedIn: true, userId: "user_98765" });
// // // //     }

// // // //     // 2. Intercept Recovery: Check if the user just returned from a signup redirection cycle
// // // //     const cachedApplication = localStorage.getItem("weren_pending_application");
// // // //     if (cachedApplication && sessionToken) {
// // // //       const parsed = JSON.parse(cachedApplication);
// // // //       setFormData(parsed.formData);
// // // //       setCvFile(parsed.cvFile);
// // // //       setDocFile(parsed.docFile);
      
// // // //       // Auto-trigger submission now that they are authenticated!
// // // //       autoSubmitRecoveredApplication(parsed);
// // // //     }
// // // //   }, []);

// // // //   const autoSubmitRecoveredApplication = async (payload: any) => {
// // // //     setLoading(true);
// // // //     try {
// // // //       const res = await fetch("/api/apply", {
// // // //         method: "POST",
// // // //         headers: { "Content-Type": "application/json" },
// // // //         body: JSON.stringify({
// // // //           ...payload.formData,
// // // //           cvFile: payload.cvFile,
// // // //           docFile: payload.docFile,
// // // //           userId: "user_98765" // Links the record directly to their new profile account
// // // //         })
// // // //       });

// // // //       if (res.ok) {
// // // //         // Clear caches so it doesn't loop infinitely
// // // //         localStorage.removeItem("weren_pending_application");
// // // //         alert("Verification clear! Your application data has been submitted and mapped to your dashboard.");
// // // //         setFormData({ name: "", email: "", position: "", message: "" });
// // // //         setCvFile(null);
// // // //         setDocFile(null);
// // // //       }
// // // //     } catch (err) {
// // // //       console.error(err);
// // // //     } finally {
// // // //       setLoading(false);
// // // //     }
// // // //   };

// // // //   const handleApplySubmit = async (e: React.FormEvent) => {
// // // //     e.preventDefault();

// // // //     // Guard Clause: If user is not logged in, catch application state and route them to verification gateway
// // // //     if (!userSession || !userSession.isLoggedIn) {
// // // //       const stateToCache = { formData, cvFile, docFile };
// // // //       localStorage.setItem("weren_pending_application", JSON.stringify(stateToCache));
      
// // // //       alert("Authentication Required: To protect operational pipelines, please verify your email identity first. Your progress has been saved.");
      
// // // //       // Navigate to your sign-up sequence block route (e.g., /register page)
// // // //       router.push("/auth/signup?redirect=/careers");
// // // //       return;
// // // //     }

// // // //     // Normal Submission Path if already authenticated
// // // //     setLoading(true);
// // // //     try {
// // // //       const res = await fetch("/api/apply", {
// // // //         method: "POST",
// // // //         headers: { "Content-Type": "application/json" },
// // // //         body: JSON.stringify({ ...formData, cvFile, docFile, userId: userSession.userId })
// // // //       });

// // // //       if (res.ok) {
// // // //         alert("Dossier and verification paperwork dispatched successfully!");
// // // //         setFormData({ name: "", email: "", position: "", message: "" });
// // // //         setCvFile(null);
// // // //         setDocFile(null);
// // // //       }
// // // //     } catch (err) {
// // // //       alert("Transmission processing error.");
// // // //     } finally {
// // // //       setLoading(false);
// // // //     }
// // // //   };

// // // //   if (!mounted) return <div className="max-w-3xl mx-auto h-96 bg-white/5 animate-pulse rounded-[2.5rem]" />;
  
// // // //   // Helper utility to convert raw file logs to safe Base64 text streams
// // // //   const handleFileConversion = (e: React.ChangeEvent<HTMLInputElement>, type: "cv" | "doc") => {
// // // //     const file = e.target.files?.[0];
// // // //     if (!file) return;

// // // //     // Reject files greater than 4.5MB to protect serverless transmission size thresholds
// // // //     if (file.size > 4.5 * 1024 * 1024) {
// // // //       alert("File size limit exceeded. Please upload files smaller than 4.5MB.");
// // // //       e.target.value = "";
// // // //       return;
// // // //     }

// // // //     const reader = new FileReader();
// // // //     reader.readAsDataURL(file);
// // // //     reader.onload = () => {
// // // //       const payload = { name: file.name, base64: reader.result as string };
// // // //       if (type === "cv") setCvFile(payload);
// // // //       if (type === "doc") setDocFile(payload);
// // // //     };
// // // //   };


// // // //   return (
// // // //     <motion.div 
// // // //       variants={GLOBAL_VARIANTS.itemFadeUp}
// // // //       className="max-w-3xl mx-auto bg-white/5 border border-white/10 backdrop-blur-md rounded-[2.5rem] p-6 md:p-12 text-white shadow-2xl"
// // // //     >
// // // //       <header className="mb-8">
// // // //         <h2 className="text-3xl font-black italic uppercase text-white tracking-tight">Direct Application</h2>
// // // //         <p className="text-xs text-slate-400 mt-1">Submit your verification parameters and field capabilities pack.</p>
// // // //       </header>

// // // //       <form id="applyForm" className="space-y-6" onSubmit={handleApplySubmit}>
// // // //         {/* Row 1: Core Details */}
// // // //         <div className="grid md:grid-cols-2 gap-6">
// // // //           <div className="space-y-1">
// // // //             <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black">Full Name *</label>
// // // //             <input 
// // // //               type="text" required placeholder="Alexander Weren"
// // // //               value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
// // // //               className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-white outline-none transition-all" 
// // // //             />
// // // //           </div>
// // // //           <div className="space-y-1">
// // // //             <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black">Email Address *</label>
// // // //             <input 
// // // //               type="email" required placeholder="alex@domain.com"
// // // //               value={formData.email} onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
// // // //               className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-white outline-none transition-all" 
// // // //             />
// // // //           </div>
// // // //         </div>

// // // //         {/* Row 2: Selected Position Category Selector */}
// // // //         <div className="space-y-1">
// // // //           <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black">Desired Track / Position *</label>
// // // //           <div className="relative">
// // // //             <select 
// // // //               required defaultValue=""
// // // //               onChange={e => setFormData(p => ({ ...p, position: e.target.value }))}
// // // //               className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-white outline-none transition-all appearance-none cursor-pointer"
// // // //               style={{ colorScheme: "dark" }}
// // // //             >
// // // //               <option value="" disabled>Select Core Dynamic Field Tracker</option>
// // // //               <option value="Medical Deployment Officer">Medical Deployment Officer</option>
// // // //               <option value="Field Logistics Manager">Field Logistics Manager</option>
// // // //               <option value="Crisis Relief Volunteer">Crisis Relief Volunteer</option>
// // // //               <option value="Regional Program Director">Regional Program Director</option>
// // // //             </select>
// // // //             <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-500">
// // // //               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"/></svg>
// // // //             </div>
// // // //           </div>
// // // //         </div>

// // // //         {/* Row 3: Covering Message Block */}
// // // //         <div className="space-y-1">
// // // //           <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black">Cover Letter / Statement of Purpose *</label>
// // // //           <textarea 
// // // //             required rows={5} placeholder="Describe your field capabilities and alignment motivations here..."
// // // //             value={formData.message} onChange={e => setFormData(p => ({ ...p, message: e.target.value }))}
// // // //             className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-white outline-none transition-all resize-none" 
// // // //           />
// // // //         </div>

// // // //         {/* Row 4: Specialized File Systems Inputs */}
// // // //         <div className="grid md:grid-cols-2 gap-6">
// // // //           {/* CV Attachment Channel */}
// // // //           <div className="space-y-1">
// // // //             <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black">Curriculum Vitae / Resume (PDF Only)</label>
// // // //             <div className="relative border border-dashed border-white/20 hover:border-white/40 transition-colors rounded-xl p-4 bg-slate-900/30 flex flex-col items-center justify-center text-center">
// // // //               <input 
// // // //                 type="file" accept=".pdf" 
// // // //                 onChange={e => handleFileConversion(e, "cv")}
// // // //                 className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
// // // //               />
// // // //               <svg className="w-6 h-6 text-slate-400 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/></svg>
// // // //               <span className="text-xs text-slate-300 font-medium truncate max-w-xs block">
// // // //                 {cvFile ? `✅ ${cvFile.name}` : "Upload CV / Resume Package"}
// // // //               </span>
// // // //               <span className="text-[9px] text-slate-500 mt-0.5">Max file threshold size: 4.5MB</span>
// // // //             </div>
// // // //           </div>

// // // //           {/* Supporting Credentials Attachment Channel */}
// // // //           <div className="space-y-1">
// // // //             <label className="text-[10px] uppercase tracking-widest text-slate-500 font-black">Supporting Documents (Certificates/ID)</label>
// // // //             <div className="relative border border-dashed border-white/20 hover:border-white/40 transition-colors rounded-xl p-4 bg-slate-900/30 flex flex-col items-center justify-center text-center">
// // // //               <input 
// // // //                 type="file" accept=".pdf,.png,.jpg,.jpeg" 
// // // //                 onChange={e => handleFileConversion(e, "doc")}
// // // //                 className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
// // // //               />
// // // //               <svg className="w-6 h-6 text-slate-400 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
// // // //               <span className="text-xs text-slate-300 font-medium truncate max-w-xs block">
// // // //                 {docFile ? `✅ ${docFile.name}` : "Upload Additional Credentials"}
// // // //               </span>
// // // //               <span className="text-[9px] text-slate-500 mt-0.5">PDF, PNG, JPG accepted</span>
// // // //             </div>
// // // //           </div>
// // // //         </div>

// // // //         {/* Form Action Fire Control Button */}
// // // //         <motion.button 
// // // //           type="submit" 
// // // //           disabled={loading}
// // // //           whileHover={!loading ? { scale: 1.02, boxShadow: `0 0 25px ${timeTheme.accent}33` } : {}}
// // // //           className="w-full py-4.5 font-black rounded-2xl uppercase tracking-widest text-[11px] text-center transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer block border-none"
// // // //           style={{ backgroundColor: timeTheme.accent, color: "#000" }}
// // // //         >
// // // //           {loading ? "Packing Asset Data Modules..." : "Submit Formal Application"}
// // // //         </motion.button>
// // // //       </form>
// // // //     </motion.div>
// // // //   );
// // // // }