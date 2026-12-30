import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function IconBroadcast(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true" {...props}>
      <circle cx="10" cy="10" r="2.2" />
      <path strokeLinecap="round" d="M6.3 6.3a5.2 5.2 0 0 0 0 7.4M13.7 6.3a5.2 5.2 0 0 1 0 7.4M3.5 3.5a9.2 9.2 0 0 0 0 13M16.5 3.5a9.2 9.2 0 0 1 0 13" />
    </svg>
  );
}

export function IconCheck(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 10.5 3.5 3.5 7.5-8" />
    </svg>
  );
}

export function IconChat(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.5 4.75h13a1.25 1.25 0 0 1 1.25 1.25v7.5a1.25 1.25 0 0 1-1.25 1.25H8l-4 2.75v-2.75h-.5A1.25 1.25 0 0 1 2.25 13.5V6A1.25 1.25 0 0 1 3.5 4.75Z" />
    </svg>
  );
}

export function IconBox(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 2.5 16.5 6v8L10 17.5 3.5 14V6L10 2.5Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 10v7.5M10 10l6.5-4M10 10 3.5 6" />
    </svg>
  );
}

export function IconArrowRight(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10h11M11 5.5 15.5 10 11 14.5" />
    </svg>
  );
}

export function IconArrowLeft(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.5 10h-11M9 5.5 4.5 10 9 14.5" />
    </svg>
  );
}

export function IconDocument(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 2.75h5.5L15.75 7v10.25A1 1 0 0 1 14.75 18.25h-8.5a1 1 0 0 1-1-1v-13.5a1 1 0 0 1 1-1Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 2.75V7h4.5M7.5 10.5h5M7.5 13.75h3.5" />
    </svg>
  );
}

export function IconPlus(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true" {...props}>
      <path strokeLinecap="round" d="M10 4.5v11M4.5 10h11" />
    </svg>
  );
}

export function IconPin(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 17.5s5.5-4.3 5.5-8.75a5.5 5.5 0 1 0-11 0C4.5 13.2 10 17.5 10 17.5Z" />
      <circle cx="10" cy="8.75" r="1.75" />
    </svg>
  );
}

export function IconClock(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true" {...props}>
      <circle cx="10" cy="10" r="7" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 6.25V10l2.5 1.75" />
    </svg>
  );
}

export function IconStar(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M10 2.5 12.3 7.1l5.1.75-3.7 3.6.88 5.1L10 14.1l-4.58 2.45.88-5.1-3.7-3.6 5.1-.75L10 2.5Z" />
    </svg>
  );
}

export function IconPrinter(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 7V3.5h8V7M5 14H3.75A1.25 1.25 0 0 1 2.5 12.75v-4.5A1.25 1.25 0 0 1 3.75 7h12.5a1.25 1.25 0 0 1 1.25 1.25v4.5A1.25 1.25 0 0 1 16.25 14H15" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 11.5h8v5H6v-5Z" />
    </svg>
  );
}
