// src/app/_components/shared/FormField.tsx
interface FormFieldProps {
  label: string;
  error?: string;
  touched?: boolean;
  children: React.ReactNode;
}

export const FormField = ({ label, error, touched, children }: FormFieldProps) => (
  <div className="w-full">
    <label className="block text-sm font-bold text-slate-300 mb-2 ml-1 uppercase tracking-tighter">
      {label}
    </label>
    {children}
    {touched && error && (
      <p className="text-red-500 text-[10px] font-bold mt-2 ml-1 uppercase tracking-widest italic animate-pulse">
        ⚠️ {error}
      </p>
    )}
  </div>
);