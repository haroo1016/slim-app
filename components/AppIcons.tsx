
import React from 'react';

/**
 * 사용자님이 보내주신 '화난 코치님' 프로필 이미지 재현 (SVG)
 */
export const CoachProfileIcon = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="coachBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#D9289F" />
        <stop offset="100%" stopColor="#FF7A00" />
      </linearGradient>
    </defs>
    {/* 배경 원형 그라데이션 */}
    <circle cx="50" cy="50" r="50" fill="url(#coachBg)" />
    
    {/* 머리카락 (갈색) */}
    <path d="M22 45 Q22 15 50 15 Q78 15 78 45 L78 65 Q50 75 22 65 Z" fill="#4E342E" />
    
    {/* 얼굴 */}
    <path d="M30 48 Q30 35 50 35 Q70 35 70 48 L70 65 Q50 75 30 65 Z" fill="#FFCCBC" />
    
    {/* 화난 눈썹 (짙은 갈색) */}
    <path d="M35 43 L47 47" stroke="#3E2723" strokeWidth="4" strokeLinecap="round" />
    <path d="M65 43 L53 47" stroke="#3E2723" strokeWidth="4" strokeLinecap="round" />
    
    {/* 눈 */}
    <circle cx="42" cy="52" r="2.5" fill="#3E2723" />
    <circle cx="58" cy="52" r="2.5" fill="#3E2723" />

    {/* 입과 이빨 (클립보드 씹는 부분) */}
    <rect x="40" y="60" width="20" height="10" rx="2" fill="#3E2723" />
    <path d="M42 60 L45 64 L48 60 L51 64 L54 60 L57 64 L60 60" stroke="white" strokeWidth="1.5" />

    {/* 클립보드 (물고 있는 모습) */}
    <g transform="rotate(-15, 50, 75)">
      <rect x="35" y="62" width="40" height="50" rx="3" fill="#A1887F" /> {/* 판자 */}
      <rect x="40" y="68" width="30" height="40" fill="#FFFFFF" /> {/* 종이 */}
      <path d="M40 75 L55 85" stroke="#A1887F" strokeWidth="1.5" /> {/* 종이 찢어진 효과 */}
      <rect x="48" y="58" width="14" height="8" rx="2" fill="#90A4AE" /> {/* 클립 금속 */}
    </g>
    
    {/* 손 (클립보드 잡고 있음) */}
    <circle cx="28" cy="78" r="8" fill="#FFCCBC" />
    <circle cx="72" cy="78" r="8" fill="#FFCCBC" />
  </svg>
);

/**
 * 앱 로고 아이콘 - 사용자 요청에 맞춘 주황 그라데이션 버전
 */
export const AppLogoIcon = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="logoBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#f97316" />
        <stop offset="100%" stopColor="#dc2626" />
      </linearGradient>
    </defs>
    {/* 주황-레드 그라데이션 배경 */}
    <rect width="100" height="100" rx="25" fill="url(#logoBgGrad)" />
    {/* 상단 디스플레이 창 ('0 0' 느낌) */}
    <rect x="28" y="12" width="44" height="16" rx="8" fill="black" fillOpacity="0.8" />
    <circle cx="38" cy="20" r="3" fill="#333" />
    <circle cx="62" cy="20" r="3" fill="#333" />
    {/* 화이트 저울 심볼 */}
    <path d="M25 55 L40 65 L55 45 L75 75" stroke="white" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
