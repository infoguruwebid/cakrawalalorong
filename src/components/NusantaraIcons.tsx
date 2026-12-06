import React from "react";

interface IconProps {
  className?: string;
}

export function RajahSigilIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <path d="M12 2L20 12L12 22L4 12L12 2Z" />
      <path d="M12 7L16 12L12 17L8 12L12 7Z" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function KerisIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 3C16.5 4.2 15.8 6.4 14 7.8C12.2 9.2 13.5 11.4 11.4 13C9.6 14.4 10.6 16.5 8.5 18" />
      <path d="M5 19L9.5 19L5 14.5" />
      <path d="M3.5 20.5L6.5 17.5" />
    </svg>
  );
}

export function SilatShieldIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3L19 6.5V12C19 16.5 15.8 20 12 21.5C8.2 20 5 16.5 5 12V6.5L12 3Z" />
      <path d="M9 12.5L11 14.5L15.5 9.5" />
    </svg>
  );
}

export function TapaBrataIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="6" r="2.2" />
      <path d="M7 15C7 12.2 9.2 10 12 10C14.8 10 17 12.2 17 15" />
      <path d="M4 18.5H20" />
      <path d="M9 21H15" />
    </svg>
  );
}

export function BukaLorongIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M13 2L5 13H12L11 22L19 11H12L13 2Z" />
    </svg>
  );
}

export function PotionBottleIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 3H15" />
      <path d="M10 3V7L6 13.5C5.2 15.2 6.4 20 9.5 20H14.5C17.6 20 18.8 15.2 18 13.5L14 7V3" />
      <path d="M7.5 14.5H16.5" />
    </svg>
  );
}

export function CompassMapIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <polygon points="15.5,8.5 13.5,13.5 8.5,15.5 10.5,10.5" />
    </svg>
  );
}

export function ScrollCodexIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 4H17C18.7 4 20 5.3 20 7V19C20 19.6 19.6 20 19 20H7C5.3 20 4 18.7 4 17V6C4 4.9 4.9 4 6 4Z" />
      <path d="M8 9H16M8 13H14" />
    </svg>
  );
}

export function TrophyIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 4H17V10C17 12.8 14.8 15 12 15C9.2 15 7 12.8 7 10V4Z" />
      <path d="M7 6H4V9C4 10.6 5.3 11.8 7 12" />
      <path d="M17 6H20V9C20 10.6 18.7 11.8 17 12" />
      <path d="M12 15V19M8 20H16" />
    </svg>
  );
}

export function SettingsGearIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15A1.65 1.65 0 0 0 19.7 16.8L19.8 16.9A2 2 0 1 1 17 19.7L16.9 19.6A1.65 1.65 0 0 0 15.1 19.4A1.65 1.65 0 0 0 14 20.9V21A2 2 0 1 1 10 21V20.9A1.65 1.65 0 0 0 8.9 19.4A1.65 1.65 0 0 0 7.1 19.7L7 19.8A2 2 0 1 1 4.2 17L4.3 16.9A1.65 1.65 0 0 0 4.6 15.1A1.65 1.65 0 0 0 3.1 14H3A2 2 0 1 1 3 10H3.1A1.65 1.65 0 0 0 4.6 8.9A1.65 1.65 0 0 0 4.3 7.1L4.2 7A2 2 0 1 1 7 4.2L7.1 4.3A1.65 1.65 0 0 0 8.9 4.6H9A1.65 1.65 0 0 0 10 3.1V3A2 2 0 1 1 14 3V3.1A1.65 1.65 0 0 0 15.1 4.6A1.65 1.65 0 0 0 16.9 4.3L17 4.2A2 2 0 1 1 19.8 7L19.7 7.1A1.65 1.65 0 0 0 19.4 8.9V9A1.65 1.65 0 0 0 20.9 10H21A2 2 0 1 1 21 14H20.9A1.65 1.65 0 0 0 19.4 15Z" />
    </svg>
  );
}

export function PauseIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
      <path d="M8 5V19M16 5V19" />
    </svg>
  );
}

export function SoundWaveIcon({ className = "w-5 h-5", muted = false }: IconProps & { muted?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="11,5 6,9 2,9 2,15 6,15 11,19" />
      {muted ? (
        <path d="M21 9L15 15M15 9L21 15" />
      ) : (
        <>
          <path d="M15.5 8.5C16.8 9.8 16.8 14.2 15.5 15.5" />
          <path d="M18.5 6C21 8.8 21 15.2 18.5 18" />
        </>
      )}
    </svg>
  );
}

export function StatusBadgeIcon({ type, className = "w-3.5 h-3.5" }: { type: string; className?: string }) {
  if (type === "bleed") {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
        <path d="M12 2.5C12 2.5 6 10.2 6 14.5C6 18.1 8.7 21 12 21C15.3 21 18 18.1 18 14.5C18 10.2 12 2.5 12 2.5Z" />
      </svg>
    );
  }
  if (type === "poison_blind") {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="12" cy="12" r="8" />
        <path d="M8.5 12H15.5M12 8.5V15.5" />
      </svg>
    );
  }
  if (type === "moss_armor") {
    return <SilatShieldIcon className={className} />;
  }
  if (type === "tulah" || type === "lotus_curse") {
    return <BukaLorongIcon className={className} />;
  }
  return <RajahSigilIcon className={className} />;
}
