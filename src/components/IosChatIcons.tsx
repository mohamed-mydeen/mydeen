import React from 'react';

interface IconProps {
  size?: number;
  className?: string;
}

const baseProps = (size: number, className?: string) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  className,
  'aria-hidden': true as const,
});

export const IosMenuIcon: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <line x1="4" y1="8" x2="20" y2="8" />
    <line x1="4" y1="12" x2="20" y2="12" />
    <line x1="4" y1="16" x2="20" y2="16" />
  </svg>
);

export const IosCloseIcon: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <line x1="6" y1="6" x2="18" y2="18" />
    <line x1="18" y1="6" x2="6" y2="18" />
  </svg>
);

export const IosExpandIcon: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <polyline points="14 4 20 4 20 10" />
    <polyline points="10 20 4 20 4 14" />
    <line x1="20" y1="4" x2="13.5" y2="10.5" />
    <line x1="4" y1="20" x2="10.5" y2="13.5" />
  </svg>
);

export const IosRestoreIcon: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <polyline points="4 14 10 14 10 20" />
    <polyline points="20 10 14 10 14 4" />
    <line x1="14" y1="10" x2="20" y2="4" />
    <line x1="4" y1="20" x2="10" y2="14" />
  </svg>
);

export const IosNewChatIcon: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6" />
    <path d="M18.5 3.5a1.8 1.8 0 0 1 2.5 2.5L12 15l-3.5.9.9-3.5Z" />
  </svg>
);

export const IosTrashIcon: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M4 7h16" />
    <path d="M9 7V4.8c0-.44.36-.8.8-.8h4.4c.44 0 .8.36.8.8V7" />
    <path d="M6.5 7l1 12a1.8 1.8 0 0 0 1.8 1.7h5.4a1.8 1.8 0 0 0 1.8-1.7l1-12" />
    <line x1="10" y1="11" x2="10" y2="16.5" />
    <line x1="14" y1="11" x2="14" y2="16.5" />
  </svg>
);

export const IosCopyIcon: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="8.5" y="8.5" width="11" height="12" rx="2.2" />
    <path d="M15.5 8.5V6a2 2 0 0 0-2-2H6.5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h2" />
  </svg>
);

export const IosCheckIcon: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <polyline points="5 12.5 9.5 17 19 7.5" />
  </svg>
);

export const IosRegenerateIcon: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" />
    <polyline points="19.5 4.5 19.5 8.5 15.5 8.5" />
  </svg>
);

export const IosPlusIcon: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

export const IosArrowUpIcon: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <line x1="12" y1="19" x2="12" y2="5" />
    <polyline points="6.5 10.5 12 5 17.5 10.5" />
  </svg>
);

export const IosMailIcon: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="3.5" y="5.5" width="17" height="13" rx="2.2" />
    <polyline points="4.5 7 12 13 19.5 7" />
  </svg>
);

export const IosPaperclipIcon: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M18.5 10.5 10.6 18.4a4.2 4.2 0 0 1-5.9-5.9l8.5-8.5a2.8 2.8 0 0 1 4 4l-8.5 8.5a1.4 1.4 0 0 1-2-2l7.4-7.4" />
  </svg>
);

export const IosArrowUpRightIcon: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M7 17 17 7" />
    <polyline points="8 7 17 7 17 16" />
  </svg>
);
