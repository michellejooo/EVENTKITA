import React from 'react';
import { ShieldCheck, UserCheck, GraduationCap } from 'lucide-react';

export const RoleBadge = ({ role, size = 'md', showIcon = true }) => {
  const getStyles = () => {
    switch (role) {
      case 'mahasiswa':
        return {
          bg: 'bg-[#F1EDFF]',
          text: 'text-[#7048E8]',
          border: 'border border-[#7048E8]/20',
          label: 'Mahasiswa',
          icon: GraduationCap,
        };
      case 'panitia':
        return {
          bg: 'bg-[#EBF1FF]',
          text: 'text-[#4169E1]',
          border: 'border border-[#4169E1]/20',
          label: 'Panitia',
          icon: UserCheck,
        };
      case 'admin':
      default:
        return {
          bg: 'bg-[#EDE9FE]',
          text: 'text-[#4930A8]',
          border: 'border border-[#4930A8] font-bold',
          label: 'Admin Kampus',
          icon: ShieldCheck,
        };
    }
  };

  const { bg, text, border, label, icon: Icon } = getStyles();

  const sizeClasses = {
    sm: 'text-[11px] px-2 py-0.5 tracking-wider uppercase',
    md: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-3.5 py-1.5',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold rounded-full ${bg} ${text} ${border} ${sizeClasses[size]}`}
    >
      {showIcon && <Icon className={size === 'sm' ? 'w-3 h-3' : size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} />}
      <span>{label}</span>
    </span>
  );
};
