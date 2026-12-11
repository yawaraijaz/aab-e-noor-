import React from 'react';
import { Phone, MessageCircle, ShieldCheck } from 'lucide-react';

interface WaterLogoProps {
  companyName?: string;
  tagline?: string;
  urduTitle?: string;
  freeDeliveryPhone?: string;
  whatsappPhone?: string;
  theme?: 'dark' | 'paper';
}

export const WaterLogo: React.FC<WaterLogoProps> = ({
  companyName = 'AAB-E-NOOR',
  tagline = 'Pure Water, Better Life.',
  freeDeliveryPhone = '0333-8811797',
  whatsappPhone = '0334-0139611',
  theme = 'dark',
}) => {
  return (
    <div className={`w-full overflow-hidden transition-colors ${theme === 'paper' ? 'bg-white border-b border-slate-300' : 'bg-white rounded-t-xl'}`}>
      {/* Top Banner with Droplet & Brand */}
      <div className="p-3.5 sm:p-5 flex flex-col items-center justify-center text-center relative bg-gradient-to-b from-white via-sky-50/50 to-white">
        <div className="w-full flex items-center justify-between mb-1.5 px-1">
          {/* Left Tagline */}
          <div className="text-left text-[11px] sm:text-xs font-semibold text-slate-700 leading-tight">
            <span className="text-slate-500 block">Quality Drinking Water</span>
            <span className="text-sky-700 font-extrabold text-[12px] sm:text-[13px] tracking-tight block">
              {tagline || 'Pure Water, Better Life.'}
            </span>
            <span className="inline-flex items-center gap-1 text-[9px] text-emerald-700 font-medium mt-0.5">
              <ShieldCheck className="w-2.5 h-2.5" />
              <span>RO & UV Purified</span>
            </span>
          </div>

          {/* Center Water Droplet Icon with Wave Animation */}
          <div className="relative flex items-center justify-center -mt-1 group">
            <div className="absolute -inset-2 rounded-full bg-sky-400/20 blur-md group-hover:bg-sky-400/30 transition-all pointer-events-none"></div>
            <svg
              className="w-14 h-14 sm:w-16 sm:h-16 text-sky-500 drop-shadow-md relative z-10"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Water Droplet Body */}
              <path
                d="M32 5C32 5 11 30 11 44C11 55.598 20.402 60 32 60C43.598 60 53 55.598 53 44C53 30 32 5 32 5Z"
                fill="#0284C7"
              />

              {/* Specular Highlight */}
              <path
                d="M32 9C32 9 15 31 15 43C15 51.5 22 55.5 31 55.5C25 55.5 19 49.5 19 42C19 32 32 15 32 9Z"
                fill="#38BDF8"
              />

              {/* Internal Reflections */}
              <ellipse cx="28" cy="46" rx="6" ry="3.5" fill="#ffffff" fillOpacity="0.4" />
              <circle cx="36" cy="36" r="2" fill="#ffffff" fillOpacity="0.6" />

              {/* Waves beneath droplet */}
              <path
                d="M18 50 Q32 56 46 50"
                stroke="#E0F2FE"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Right Standard Certification & Subtitle */}
          <div className="text-right leading-tight">
            <span className="text-slate-800 text-[11px] sm:text-[12px] font-bold block">
              19-Liter Bottle Service
            </span>
            <span className="text-sky-700 font-extrabold text-[12px] sm:text-[13px] block">
              Doorstep Delivery
            </span>
            <span className="text-[9px] text-slate-500 font-sans font-medium mt-0.5 block">
              PSQCA Certified Quality
            </span>
          </div>
        </div>

        {/* Brand Main Title */}
        <div className="mt-0.5 mb-1">
          <h1 className="text-2xl sm:text-[28px] font-black tracking-wide text-[#1A365D] uppercase font-sans leading-none">
            {companyName}
          </h1>
          <div className="text-xs sm:text-sm font-bold tracking-widest text-[#1E3A8A] uppercase mt-1">
            PREMIUM MINERAL WATER
          </div>
        </div>

        {/* Pure Water Pill Badge */}
        <div className="inline-flex items-center gap-1.5 bg-[#0095D9] hover:bg-[#0084C2] text-white font-bold text-[10px] sm:text-[11px] tracking-wider px-3.5 py-0.5 rounded-full shadow-xs uppercase">
          <span>PURE WATER • PURE LIFE</span>
        </div>
      </div>

      {/* Free Delivery & WhatsApp Ribbon Strip */}
      <div className="bg-[#3730A3] text-white px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs font-medium tracking-tight">
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <Phone className="w-3.5 h-3.5 text-sky-300 shrink-0" />
          <span className="font-semibold text-sky-200">Free Delivery:</span>
          <span className="font-bold tabular-nums tracking-normal">{freeDeliveryPhone}</span>
        </div>
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <MessageCircle className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
          <span className="font-semibold text-emerald-300">WhatsApp:</span>
          <span className="font-bold tabular-nums tracking-normal">{whatsappPhone}</span>
        </div>
      </div>
    </div>
  );
};
