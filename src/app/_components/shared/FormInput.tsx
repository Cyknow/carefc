'use client';

interface FormInputProps {
  label: string;
  error?: string;
  children: React.ReactNode;
}

export const FormInput = ({ label, error, children }: FormInputProps) => (
  <div className="w-full">
    <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest">
      {label}
    </label>
    {children}
    {error && (
      <span className="text-red-500 text-[10px] font-bold mt-2 block animate-in fade-in slide-in-from-top-1">
        {error}
      </span>
    )}
  </div>
);