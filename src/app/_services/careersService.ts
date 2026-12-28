export interface ApplicationDraft {
  formData: {
    fullName: string;
    email: string;
    phone: string;
    position: string;
    skills: string[];
    linkedinUrl: string;
    coverLetter: string;
  };
  cvFile: { name: string; base64: string } | null;
  docFile: { name: string; base64: string } | null;
}

export interface ApplicationReceipt {
  id: string;
  position: string;
  submittedAt: string;
  status: string;
  files: string[];
}

export const CareersService = {
  isUserLoggedIn(): boolean {
    if (typeof window === "undefined") return false;
    return !!localStorage.getItem("weren_user");
  },

  getCurrentUser() {
    if (typeof window === "undefined") return null;
    const user = localStorage.getItem("weren_user");
    try {
      return user ? JSON.parse(user) : null;
    } catch {
      return null;
    }
  },

  cachePendingApplication(draft: ApplicationDraft) {
    if (typeof window !== "undefined") {
      localStorage.setItem("weren_pending_application", JSON.stringify(draft));
    }
  },

  getCachedPendingApplication(): ApplicationDraft | null {
    if (typeof window === "undefined") return null;
    const item = localStorage.getItem("weren_pending_application");
    return item ? JSON.parse(item) : null;
  },

  purgePendingApplication() {
    if (typeof window !== "undefined") {
      localStorage.removeItem("weren_pending_application");
    }
  },

  getApplications(): ApplicationReceipt[] {
    if (typeof window === "undefined") return [];
    const item = localStorage.getItem("weren_user_applications");
    return item ? JSON.parse(item) : [];
  },

  commitApplicationReceipt(position: string, files: string[]) {
    if (typeof window === "undefined") return;
    const existing = JSON.parse(localStorage.getItem("weren_user_applications") || "[]");
    const newReceipt: ApplicationReceipt = {
      id: `APP-${Math.floor(1000 + Math.random() * 9000)}`,
      position,
      submittedAt: new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
      status: "Under Evaluation",
      files,
    };
    existing.unshift(newReceipt);
    localStorage.setItem("weren_user_applications", JSON.stringify(existing));
  },
};



// export interface ApplicationDraft {
//   formData: { name: string; email: string; position: string; message: string };
//   cvFile: { name: string; base64: string } | null;
//   docFile: { name: string; base64: string } | null;
// }

// export interface ApplicationReceipt {
//   id: string;
//   position: string;
//   submittedAt: string;
//   statusColor: string;
//   status: string;
//   files: string[];
// }

// export const CareersService = {
//   isUserLoggedIn(): boolean {
//     if (typeof window === "undefined") return false;
//     return !!localStorage.getItem("weren_user");
//   },

//   cachePendingApplication(draft: ApplicationDraft) {
//     if (typeof window !== "undefined") {
//       localStorage.setItem("weren_pending_application", JSON.stringify(draft));
//     }
//   },

//   getCachedPendingApplication(): ApplicationDraft | null {
//     if (typeof window === "undefined") return null;
//     const item = localStorage.getItem("weren_pending_application");
//     return item ? JSON.parse(item) : null;
//   },

//   purgePendingApplication() {
//     if (typeof window !== "undefined") {
//       localStorage.removeItem("weren_pending_application");
//     }
//   },

//   // FIXED: Added missing getApplications() method
//   getApplications(): ApplicationReceipt[] {
//     if (typeof window === "undefined") return [];
//     const item = localStorage.getItem("weren_user_applications");
//     return item ? JSON.parse(item) : [];
//   },

//   commitApplicationReceipt(position: string, files: string[]) {
//     if (typeof window === "undefined") return;
//     const existing = JSON.parse(localStorage.getItem("weren_user_applications") || "[]");
//     const newReceipt = {
//       id: `APP-${Math.floor(1000 + Math.random() * 9000)}`,
//       position,
//       submittedAt: new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
//       status: "Under Evaluation",
//       files,
//     };
//     existing.unshift(newReceipt);
//     localStorage.setItem("weren_user_applications", JSON.stringify(existing));
//   },
// };


// export interface ApplicationReceipt {
//   id: string;
//   position: string;
//   submittedAt: string;
//   status: string;
//   statusColor: string;
//   files: string[];
// }

// const APPLICATIONS_KEY = "weren_user_applications";
// const PENDING_APP_KEY = "weren_pending_application";
// const SESSION_KEY = "weren_user_session";

// export const CareersService = {
//   // Session Accessor
//   isUserLoggedIn(): boolean {
//     if (typeof window === "undefined") return false;
//     return !!localStorage.getItem(SESSION_KEY);
//   },

//   // Active User Storage Operations
//   getApplications(): ApplicationReceipt[] {
//     if (typeof window === "undefined") return [];
//     try {
//       return JSON.parse(localStorage.getItem(APPLICATIONS_KEY) || "[]");
//     } catch (e) {
//       console.error("Failed parsing pipeline nodes", e);
//       return [];
//     }
//   },

//   commitApplicationReceipt(position: string, fileNames: string[]): ApplicationReceipt[] {
//   const receipt: ApplicationReceipt = {
//     id: `APP-${Math.floor(1000 + Math.random() * 9000)}`,
//     position,
//     submittedAt: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
//     status: "Under Review",
//     statusColor: "text-blue-400 bg-blue-500/10 border-blue-500/20",
//     files: fileNames
//   };

//   const current = this.getApplications();
//   current.unshift(receipt);
//   localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(current));
//   return current;
// },

//   // State Recovery Engine Operations
//   getCachedPendingApplication(): any | null {
//     if (typeof window === "undefined") return null;
//     try {
//       const data = localStorage.getItem(PENDING_APP_KEY);
//       return data ? JSON.parse(data) : null;
//     } catch {
//       return null;
//     }
//   },

//   cachePendingApplication(payload: any): void {
//     localStorage.setItem(PENDING_APP_KEY, JSON.stringify(payload));
//   },

//   purgePendingApplication(): void {
//     localStorage.removeItem(PENDING_APP_KEY);
//   }
// };