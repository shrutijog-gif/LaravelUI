import React from 'react';

interface InstitutionLogoBadgeProps {
  unitId: string;
  size?: number;
}

/**
 * Distinct bespoke vector emblem / crest logos for each independent college & school
 * under Educational Institute (Gyanodaya Education Society) and Constituent Colleges.
 */
export const InstitutionLogoBadge: React.FC<InstitutionLogoBadgeProps> = ({
  unitId,
  size = 42,
}) => {
  switch (unitId) {
    // Multi-College University Constituent Colleges (ITM Skills University)
    // A. College of Engineering — Cobalt Blue & Gold Engineering Compass Shield
    case 'school-eng':
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" className="shrink-0">
          <rect width="44" height="44" rx="12" fill="#EFF6FF" />
          <path
            d="M22 5.5L35 10.2V22C35 29.8 29.2 35.4 22 38.8C14.8 35.4 9 29.8 9 22V10.2L22 5.5Z"
            fill="#1D4ED8"
            stroke="#93C5FD"
            strokeWidth="1.6"
          />
          <circle cx="22" cy="14.5" r="2.2" fill="#FBBF24" />
          <path
            d="M22 16.7L15 30.5M22 16.7L29 30.5"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M15.8 24.5C17.8 26 20 26.6 22 26.6C24 26.6 26.2 26 28.2 24.5"
            stroke="#FDE047"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    // B. Business School — Emerald & Gold Classical Executive Columns Crest
    case 'school-biz':
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" className="shrink-0">
          <rect width="44" height="44" rx="12" fill="#ECFDF5" />
          <circle cx="22" cy="22" r="16" fill="#047857" stroke="#6EE7B7" strokeWidth="1.6" />
          <path d="M13 18.5L22 12.5L31 18.5H13Z" fill="#FDE047" />
          <rect x="15" y="20" width="2.8" height="8.5" rx="0.8" fill="#FFFFFF" />
          <rect x="20.6" y="20" width="2.8" height="8.5" rx="0.8" fill="#FFFFFF" />
          <rect x="26.2" y="20" width="2.8" height="8.5" rx="0.8" fill="#FFFFFF" />
          <rect x="13" y="29.5" width="18" height="2.4" rx="1" fill="#A7F3D0" />
        </svg>
      );

    // C. College of Design & Media — Violet & Gold Creative Pen-Nib Studio Shield
    case 'school-design':
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" className="shrink-0">
          <rect width="44" height="44" rx="12" fill="#F5F3FF" />
          <path
            d="M22 5.5L35 10.2V22C35 29.8 29.2 35.4 22 38.8C14.8 35.4 9 29.8 9 22V10.2L22 5.5Z"
            fill="#6D28D9"
            stroke="#C4B5FD"
            strokeWidth="1.6"
          />
          <path
            d="M22 11.5L29 22.5L24.8 31H19.2L15 22.5L22 11.5Z"
            fill="#FFFFFF"
            fillOpacity="0.95"
          />
          <path d="M22 11.5V21.5" stroke="#6D28D9" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="22" cy="22.8" r="2.2" fill="#F59E0B" />
          <rect x="18.5" y="31.2" width="7" height="2" rx="1" fill="#FDE047" />
        </svg>
      );

    // D. School of Health & Allied Sciences — Rose Medical Cross Shield
    case 'school-health':
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" className="shrink-0">
          <rect width="44" height="44" rx="12" fill="#FFF1F2" />
          <path
            d="M22 5.5L35 10.2V22C35 29.8 29.2 35.4 22 38.8C14.8 35.4 9 29.8 9 22V10.2L22 5.5Z"
            fill="#E11D48"
            stroke="#FDA4AF"
            strokeWidth="1.6"
          />
          <rect x="19.5" y="13.5" width="5" height="16" rx="1.2" fill="#FFFFFF" />
          <rect x="14" y="19" width="16" height="5" rx="1.2" fill="#FFFFFF" />
        </svg>
      );

    // E. School of Hospitality & Tourism — Amber & Gold Crest
    case 'school-hosp':
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" className="shrink-0">
          <rect width="44" height="44" rx="12" fill="#FFFBEB" />
          <path
            d="M22 5.5L35 10.2V22C35 29.8 29.2 35.4 22 38.8C14.8 35.4 9 29.8 9 22V10.2L22 5.5Z"
            fill="#D97706"
            stroke="#FDE68A"
            strokeWidth="1.6"
          />
          <path
            d="M15 26.5C15 21.8 18.1 18.5 22 18.5C25.9 18.5 29 21.8 29 26.5H15Z"
            fill="#FFFFFF"
            fillOpacity="0.95"
          />
          <circle cx="22" cy="16" r="1.8" fill="#FDE68A" />
          <rect x="13.5" y="28" width="17" height="2.2" rx="1" fill="#FDE68A" />
        </svg>
      );

    // 1. Gyanodaya Senior College — Royal Navy & Gold Heritage Shield
    case 'ges-senior':
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" className="shrink-0">
          <rect width="44" height="44" rx="12" fill="#EEF2FF" />
          <path
            d="M22 5L35 9.8V21.5C35 29.8 29.4 35.6 22 39C14.6 35.6 9 29.8 9 21.5V9.8L22 5Z"
            fill="#1E3A8A"
            stroke="#F59E0B"
            strokeWidth="1.8"
          />
          <path
            d="M14.5 16.5C17.2 15.6 19.8 16.1 22 17.6C24.2 16.1 26.8 15.6 29.5 16.5V26.2C26.8 25.3 24.2 25.8 22 27.3C19.8 25.8 17.2 25.3 14.5 26.2V16.5Z"
            fill="#FFFFFF"
            fillOpacity="0.95"
          />
          <path d="M22 17.6V27.3" stroke="#1E3A8A" strokeWidth="1.4" />
          <circle cx="22" cy="12" r="2" fill="#FBBF24" />
        </svg>
      );

    // 2. Gyanodaya Engineering College — Teal & Slate Precision Hexagon Gear
    case 'ges-engg':
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" className="shrink-0">
          <rect width="44" height="44" rx="12" fill="#ECFDF5" />
          <path
            d="M22 5L36 13V31L22 39L8 31V13L22 5Z"
            fill="#0F766E"
            stroke="#34D399"
            strokeWidth="1.6"
          />
          <circle cx="22" cy="22" r="6.5" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="22" cy="22" r="2.2" fill="#FDE047" />
          <path
            d="M22 12V15M22 29V32M12 22H15M29 22H32M15 15L17.2 17.2M26.8 26.8L29 29M29 15L26.8 17.2M17.2 26.8L15 29"
            stroke="#A7F3D0"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    // 3. Gyanodaya College of Pharmacy — Violet & Mint Mortar / Medical Cross Crest
    case 'ges-pharm':
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" className="shrink-0">
          <rect width="44" height="44" rx="12" fill="#F5F3FF" />
          <circle cx="22" cy="22" r="16" fill="#6D28D9" stroke="#C4B5FD" strokeWidth="1.6" />
          <rect x="19.5" y="12.5" width="5" height="19" rx="1.8" fill="#FFFFFF" />
          <rect x="12.5" y="19.5" width="19" height="5" rx="1.8" fill="#FFFFFF" />
          <path
            d="M26 15.5C29.5 14 31.5 11.5 31.5 11.5C31.5 11.5 31.8 15.8 28.5 18C27.4 18.7 26.2 18.6 25.5 18C24.9 17.3 25 16 26 15.5Z"
            fill="#34D399"
          />
        </svg>
      );

    // 4. Gyanodaya Law College — Deep Burgundy & Gold Judicial Scales Shield
    case 'ges-law':
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" className="shrink-0">
          <rect width="44" height="44" rx="12" fill="#FFF1F2" />
          <path
            d="M22 5.5L35 10V22C35 29.8 29.2 35.4 22 38.8C14.8 35.4 9 29.8 9 22V10L22 5.5Z"
            fill="#881337"
            stroke="#FBBF24"
            strokeWidth="1.6"
          />
          <path d="M22 12V30M16.5 30H27.5M14.5 16.5H29.5" stroke="#FDE68A" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M14.5 16.5L12 22.5H17L14.5 16.5Z" fill="#FBBF24" />
          <path d="M29.5 16.5L27 22.5H32L29.5 16.5Z" fill="#FBBF24" />
          <circle cx="22" cy="12" r="1.8" fill="#FDE68A" />
        </svg>
      );

    // 5. Gyanodaya Management Institute — Cobalt Blue & Gold Rising Pillars Crest
    case 'ges-mgmt':
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" className="shrink-0">
          <rect width="44" height="44" rx="12" fill="#EFF6FF" />
          <circle cx="22" cy="22" r="16" fill="#0369A1" stroke="#38BDF8" strokeWidth="1.6" />
          <rect x="13.5" y="23" width="3.8" height="8" rx="1.2" fill="#BAE6FD" />
          <rect x="20.1" y="18.5" width="3.8" height="12.5" rx="1.2" fill="#FFFFFF" />
          <rect x="26.7" y="14" width="3.8" height="17" rx="1.2" fill="#FBBF24" />
          <path d="M13 19.5L20 14.5L28 11.5" stroke="#FDE047" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    // 6. Gyanodaya College of Education (B.Ed.) — Rose Crimson Torch of Knowledge
    case 'ges-bed':
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" className="shrink-0">
          <rect width="44" height="44" rx="12" fill="#FDF2F8" />
          <circle cx="22" cy="22" r="16" fill="#BE185D" stroke="#F9A8D4" strokeWidth="1.6" />
          <path
            d="M22 10.5C24.5 13.5 26 15.8 26 18C26 20.2 24.2 22 22 22C19.8 22 18 20.2 18 18C18 15.8 19.5 13.5 22 10.5Z"
            fill="#FDE047"
          />
          <path d="M18.5 23H25.5L23.8 33H20.2L18.5 23Z" fill="#FFFFFF" />
          <path d="M17.5 23H26.5" stroke="#FBCFE8" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    // 7. Gyanodaya Junior College — Indigo & Sunrise Crest
    case 'ges-junior':
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" className="shrink-0">
          <rect width="44" height="44" rx="12" fill="#EEF2FF" />
          <circle cx="22" cy="22" r="16" fill="#4338CA" stroke="#A5B4FC" strokeWidth="1.6" />
          <path d="M14 25C14 20.6 17.6 17 22 17C26.4 17 30 20.6 30 25H14Z" fill="#FBBF24" />
          <path d="M22 11.5V14.5M14.5 15L16.5 17M29.5 15L27.5 17" stroke="#FDE68A" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M12.5 27.5H31.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <path d="M15.5 31H28.5" stroke="#C7D2FE" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    // 8. Gyanodaya Primary School — Warm Sunshine Star & Sprout Crest
    case 'ges-primary':
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" className="shrink-0">
          <rect width="44" height="44" rx="12" fill="#FFFBEB" />
          <circle cx="22" cy="22" r="16" fill="#EA580C" stroke="#FDBA74" strokeWidth="1.6" />
          <path
            d="M22 11L24.9 17.1L31.6 18L26.7 22.7L27.9 29.4L22 26.2L16.1 29.4L17.3 22.7L12.4 18L19.1 17.1L22 11Z"
            fill="#FEF08A"
          />
        </svg>
      );

    // 9. Gyanodaya High School — Forest Emerald & Gold Laurel Badge
    case 'ges-high':
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" className="shrink-0">
          <rect width="44" height="44" rx="12" fill="#F0FDF4" />
          <path
            d="M22 5.5L35 10.2V22C35 29.8 29.2 35.4 22 38.8C14.8 35.4 9 29.8 9 22V10.2L22 5.5Z"
            fill="#15803D"
            stroke="#86EFAC"
            strokeWidth="1.6"
          />
          <text
            x="22"
            y="25.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="11"
            fontWeight="800"
            fontFamily="system-ui, sans-serif"
          >
            GHS
          </text>
          <path d="M15 30.5H29" stroke="#FDE047" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    // 10. Gyanodaya Public School — Royal Maroon & Gold Crown Shield (CBSE)
    case 'ges-public':
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" className="shrink-0">
          <rect width="44" height="44" rx="12" fill="#FEF3C7" />
          <path
            d="M22 5.5L35 10.2V22C35 29.8 29.2 35.4 22 38.8C14.8 35.4 9 29.8 9 22V10.2L22 5.5Z"
            fill="#9A3412"
            stroke="#F59E0B"
            strokeWidth="1.8"
          />
          <path
            d="M14 24L15.8 16.5L19.5 20L22 14.5L24.5 20L28.2 16.5L30 24H14Z"
            fill="#FDE047"
          />
          <rect x="14.5" y="25.8" width="15" height="2.6" rx="1.2" fill="#FFFFFF" />
        </svg>
      );

    default:
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" className="shrink-0">
          <rect width="44" height="44" rx="12" fill="#EFF6FF" />
          <circle cx="22" cy="22" r="15" fill="#1D4ED8" />
          <circle cx="22" cy="22" r="6" fill="#FFFFFF" />
        </svg>
      );
  }
};
