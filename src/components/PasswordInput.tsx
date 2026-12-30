import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface PasswordInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  autoComplete?: string;
}

/**
 * Reusable password field with a small, vertically centered eye toggle
 * strictly contained inside the input border.
 */
export const PasswordInput: React.FC<PasswordInputProps> = ({
  id,
  value,
  onChange,
  placeholder = 'Entrez le mot de passe',
  autoFocus = false,
  autoComplete,
}) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative mt-1.5 w-full">
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        autoComplete={autoComplete}
        className="block w-full rounded-lg border border-[#EAE3E4] bg-white py-2.5 pl-3.5 pr-11 text-sm text-[#241719] focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white dark:placeholder-[#B9A4A8]"
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
        title={visible ? 'Masquer' : 'Afficher'}
        className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-[#635054] transition-colors hover:bg-[#FAF9F7] hover:text-[#6B0F1A] dark:text-[#E8DADD] dark:hover:bg-[#3D0F16] dark:hover:text-[#D4BE8A] cursor-pointer focus-visible:outline-none"
      >
        {visible ? <EyeOff className="h-4 w-4 shrink-0" /> : <Eye className="h-4 w-4 shrink-0" />}
      </button>
    </div>
  );
};
