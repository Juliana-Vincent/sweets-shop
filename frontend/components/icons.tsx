type Props = { size?: number; className?: string };

function Icon({ size = 20, className, children, strokeWidth = 2 }: Props & { children: React.ReactNode; strokeWidth?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

export const PlusIcon = (p: Props) => <Icon {...p}><path d="M12 5v14M5 12h14" /></Icon>;
export const CheckIcon = (p: Props) => <Icon {...p}><path d="M5 12l5 5 9-10" /></Icon>;
export const ChevronIcon = (p: Props) => <Icon {...p}><path d="M6 9l6 6 6-6" /></Icon>;
export const ClockIcon = (p: Props) => (
  <Icon {...p} strokeWidth={1.8}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Icon>
);
export const BagIcon = (p: Props) => (
  <Icon {...p} strokeWidth={1.8}><path d="M6 8h12l-1 12H7L6 8z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></Icon>
);
export const BowIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
    <path d="M12 12c-2.6-3.6-8-5.2-8-1.2s5.2 3 8 1.2z" />
    <path d="M12 12c2.6-3.6 8-5.2 8-1.2s-5.2 3-8 1.2z" />
    <path d="M11.2 12.8 8.4 20.2l2-.8 1.2 1.6.4-8.2" />
    <path d="M12.8 12.8l2.8 7.4-2-.8-1.2 1.6-.4-8.2" />
    <circle cx="12" cy="12" r="1.5" />
  </svg>
);
