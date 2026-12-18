import { useEffect, useState, type ReactElement } from "react";

function norm(s?: string): string {
  return (s ?? "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9+#]/g, "");
}

/**
 * Authentic multi-color vector brand marks (48×48 viewBox).
 * Rendered inline so AWS, Azure, Docker, Oracle, Windows, Linux, etc. never
 * break or 404 on external CDNs and display in their true brand colors.
 */
function getInlineBrandSvg(key: string): ReactElement | null {
  switch (key) {
    /* ---------------------------- CLOUD ---------------------------- */
    case "aws":
    case "amazonaws":
    case "amazonwebservices":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          {/* aws wordmark */}
          <text
            x="24"
            y="25"
            textAnchor="middle"
            fontFamily="Manrope, Arial, sans-serif"
            fontWeight="800"
            fontSize="16.5"
            letterSpacing="-0.6"
            fill="#FFFFFF"
          >
            aws
          </text>
          {/* iconic orange AWS smile curve + arrowhead */}
          <path
            d="M8.5 31.2C14.8 35.8 23.8 37.2 35.8 32.3"
            fill="none"
            stroke="#FF9900"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M33.2 29.6C36.4 29.2 39.2 30.1 39.8 30.8C40.3 31.4 39.7 34.4 37.6 36.6"
            fill="none"
            stroke="#FF9900"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "azure":
    case "microsoftazure":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <defs>
            <linearGradient id="az-a" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#114A8B" />
              <stop offset="100%" stopColor="#0669BC" />
            </linearGradient>
            <linearGradient id="az-b" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3CCBF4" />
              <stop offset="100%" stopColor="#2892DF" />
            </linearGradient>
          </defs>
          <path d="M18.6 7h11.3L17.7 40.5a1.8 1.8 0 0 1-1.7 1.2H7.2a1.6 1.6 0 0 1-1.5-2.2L17 8.2A1.8 1.8 0 0 1 18.6 7z" fill="url(#az-a)" />
          <path d="M34.8 27.2H18.4a1 1 0 0 0-.7 1.7l11.2 10.6c.5.5 1.1.7 1.8.7h9.8l-5.7-13z" fill="#0078D4" />
          <path d="M18.6 7a1.8 1.8 0 0 0-1.7 1.2L5.7 39.5a1.6 1.6 0 0 0 1.5 2.2h9.1a2 2 0 0 0 1.6-1.2l2.5-6.9 9.2 8.6c.4.4 1 .5 1.5.5h9.6L29.9 7H18.6z" fill="url(#az-b)" clipPath="inset(0 0 0 42%)" />
          <path d="M29.9 7L19.6 33.4l10.2 8.3h10.9L29.9 7z" fill="url(#az-b)" />
        </svg>
      );

    case "gcp":
    case "googlecloud":
    case "googlecloudplatform":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <path
            d="M30.2 17.4l4.8-4.8.3-1.9A15.4 15.4 0 0 0 10.4 18l1.6-.2 6.6-1.1s.5-.8.8-.7a8.6 8.6 0 0 1 10.8 1.4z"
            fill="#EA4335"
          />
          <path
            d="M38.4 18a15.4 15.4 0 0 0-4.6-8.4l-4.9 4.9a8.6 8.6 0 0 1 3.2 6.8v.9a4.3 4.3 0 0 1 0 8.6H24l-.9 1v5l.9.9h8.1a11.1 11.1 0 0 0 6.3-19.7z"
            fill="#4285F4"
          />
          <path
            d="M15.9 37.7H24v-6.9h-8.1a4.3 4.3 0 0 1-1.8-.4l-1.3.4-4.9 4.9-.4 1.5a11 11 0 0 0 8.4.5z"
            fill="#34A853"
          />
          <path
            d="M15.9 15.5a11.1 11.1 0 0 0-8.4 18.4l5.2-5.2a4.3 4.3 0 1 1 5.7-5.7l5.2-5.2a11 11 0 0 0-7.7-2.3z"
            fill="#FBBC05"
          />
        </svg>
      );

    case "oci":
    case "oracle":
    case "oraclecloud":
    case "oraclecloudinfrastructure":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <rect x="5" y="14" width="38" height="20" rx="10" fill="none" stroke="#F80000" strokeWidth="5.2" />
          <circle cx="35" cy="14" r="3" fill="#FF4D4D" />
        </svg>
      );

    /* ----------------------- DEVOPS & AUTOMATION ----------------------- */
    case "docker":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          {/* container stack */}
          <g fill="#2496ED">
            <rect x="8" y="21" width="4.6" height="4.2" rx="0.6" />
            <rect x="13.5" y="21" width="4.6" height="4.2" rx="0.6" />
            <rect x="19" y="21" width="4.6" height="4.2" rx="0.6" />
            <rect x="24.5" y="21" width="4.6" height="4.2" rx="0.6" />
            <rect x="30" y="21" width="4.6" height="4.2" rx="0.6" />
            <rect x="13.5" y="15.8" width="4.6" height="4.2" rx="0.6" />
            <rect x="19" y="15.8" width="4.6" height="4.2" rx="0.6" />
            <rect x="24.5" y="15.8" width="4.6" height="4.2" rx="0.6" />
            <rect x="24.5" y="10.6" width="4.6" height="4.2" rx="0.6" />
          </g>
          {/* whale body */}
          <path
            d="M43.8 23.4c-1.1-.7-3.5-.9-5.2-.5-.3-2.2-1.6-4-3.7-5.2l-.9-.5-.6.9c-1.1 1.7-1.4 4.3-.3 6.3-.9.5-2.5 1-4.6 1H5.6c-.6 3.7.4 8.5 3.4 11.7 2.8 3 7 4.5 12.5 4.5 11.7 0 20.4-5.4 24.4-15.2 1.6.1 3.2 0 4.3-2.1l.3-.5-.7-.4z"
            fill="#0DB7ED"
          />
          <circle cx="15.5" cy="31.5" r="1.4" fill="#FFFFFF" />
        </svg>
      );

    case "kubernetes":
    case "k8s":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <polygon
            points="24,4 40,11.8 44,29.2 32.8,43 15.2,43 4,29.2 8,11.8"
            fill="#326CE5"
          />
          <circle cx="24" cy="24.5" r="9.5" fill="none" stroke="#FFFFFF" strokeWidth="2.3" />
          <circle cx="24" cy="24.5" r="3" fill="#FFFFFF" />
          {[0, 51.4, 102.8, 154.2, 205.7, 257.1, 308.5].map((deg) => (
            <line
              key={deg}
              x1="24"
              y1="24.5"
              x2="24"
              y2="11.2"
              stroke="#FFFFFF"
              strokeWidth="2.1"
              strokeLinecap="round"
              transform={`rotate(${deg} 24 24.5)`}
            />
          ))}
        </svg>
      );

    case "jenkins":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <ellipse cx="24" cy="24" rx="17.5" ry="20" fill="#D33833" />
          <ellipse cx="24" cy="24" rx="14.2" ry="16.7" fill="#335061" />
          <circle cx="24" cy="19.5" r="8" fill="#F0D6B7" />
          <path d="M16.5 17c1.5-4.8 13.5-4.8 15 0-3-1.4-12-1.4-15 0z" fill="#335061" />
          <circle cx="21.5" cy="19" r="1.1" fill="#335061" />
          <circle cx="26.5" cy="19" r="1.1" fill="#335061" />
          <path d="M21 22.8q3 2 6 0" fill="none" stroke="#335061" strokeWidth="1.4" strokeLinecap="round" />
          {/* red bow tie */}
          <polygon points="24,30 18.5,27.2 18.5,32.8" fill="#D33833" />
          <polygon points="24,30 29.5,27.2 29.5,32.8" fill="#D33833" />
          <circle cx="24" cy="30" r="1.6" fill="#FFFFFF" />
        </svg>
      );

    case "githubactions":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <circle cx="16" cy="15" r="8.5" fill="none" stroke="#2088FF" strokeWidth="3" />
          <polygon points="14.2,11.5 20.2,15 14.2,18.5" fill="#2088FF" />
          <path d="M16 23.5V34a4 4 0 0 0 4 4h8" fill="none" stroke="#2088FF" strokeWidth="3" strokeLinecap="round" />
          <path d="M16 27h12" fill="none" stroke="#79B8FF" strokeWidth="3" strokeLinecap="round" />
          <rect x="28" y="22.5" width="11" height="9" rx="2.5" fill="#2088FF" />
          <rect x="28" y="33.5" width="11" height="9" rx="2.5" fill="#79B8FF" />
        </svg>
      );

    case "terraform":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <polygon points="6,7 17,13.4 17,26.2 6,19.8" fill="#7B42BC" />
          <polygon points="18.8,14.4 29.8,20.8 29.8,33.6 18.8,27.2" fill="#7B42BC" />
          <polygon points="31.6,20.8 42.6,14.4 42.6,27.2 31.6,33.6" fill="#5C4EE5" />
          <polygon points="18.8,29.2 29.8,35.6 29.8,46 18.8,39.6" fill="#7B42BC" />
        </svg>
      );

    case "ansible":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <circle cx="24" cy="24" r="19" fill="#EE0000" />
          <path
            d="M24.6 13.2L32.8 33l-12.5-9.8 4.3-10zm-1.6-2.4L14.2 33.4h3.2l2.4-6 11.4 8.8c.5.4 1.1.6 1.6.6 1.1 0 2-.8 2-2 0-.3-.1-.7-.3-1.1L25.4 10.8c-.3-.7-1-.9-1.5-.9-.5 0-.7.3-.9.9z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case "maven":
    case "apachemaven":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <defs>
            <linearGradient id="mvn" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#9E2064" />
              <stop offset="50%" stopColor="#C71A36" />
              <stop offset="100%" stopColor="#F7941E" />
            </linearGradient>
          </defs>
          <path
            d="M37.5 6.5C27 10.5 17.5 21 12 36.5l4.2 1.8c3.2-6.8 6.8-12 11.8-16.4-2.2 4.2-3.4 7.5-4 10.6 7.8-4.2 13.8-12.5 16.5-23.5-1-.9-1.9-1.8-3-2.5z"
            fill="url(#mvn)"
          />
          <text x="27" y="40" fontFamily="Space Grotesk, sans-serif" fontWeight="800" fontSize="15" fill="#F7941E">
            M
          </text>
        </svg>
      );

    case "sonarqube":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <path d="M9 36c0-13.8 11.2-25 25-25" fill="none" stroke="#4E9BCD" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M16 36c0-9.9 8.1-18 18-18" fill="none" stroke="#549DD0" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M23 36c0-6.1 4.9-11 11-11" fill="none" stroke="#7CC0EE" strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="34" cy="35" r="3.4" fill="#FD3456" />
        </svg>
      );

    /* ------------------------- NETWORKING ------------------------- */
    case "cisco":
    case "ccna":
    case "ccnaconcepts":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <g fill="#049FD9">
            <rect x="5" y="21" width="3" height="8" rx="1.5" />
            <rect x="9.5" y="16" width="3" height="13" rx="1.5" />
            <rect x="14" y="10" width="3" height="19" rx="1.5" />
            <rect x="18.5" y="16" width="3" height="13" rx="1.5" />
            <rect x="23" y="21" width="3" height="8" rx="1.5" />
            <rect x="27.5" y="16" width="3" height="13" rx="1.5" />
            <rect x="32" y="10" width="3" height="19" rx="1.5" />
            <rect x="36.5" y="16" width="3" height="13" rx="1.5" />
            <rect x="41" y="21" width="3" height="8" rx="1.5" />
          </g>
          <text x="24" y="40" textAnchor="middle" fontFamily="Space Grotesk, sans-serif" fontWeight="800" fontSize="9.5" letterSpacing="1.6" fill="#049FD9">
            CISCO
          </text>
        </svg>
      );

    case "vlan":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <rect x="6" y="14" width="36" height="20" rx="4" fill="#0F2847" stroke="#38BDF8" strokeWidth="2.2" />
          <rect x="10.5" y="19" width="6.5" height="6.5" rx="1.2" fill="#22D3EE" />
          <rect x="19" y="19" width="6.5" height="6.5" rx="1.2" fill="#A78BFA" />
          <rect x="27.5" y="19" width="6.5" height="6.5" rx="1.2" fill="#34D399" />
          <circle cx="38" cy="22.2" r="2" fill="#FBBF24" />
          <text x="24" y="31.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontWeight="700" fontSize="5.8" fill="#93C5FD">
            802.1Q
          </text>
        </svg>
      );

    case "routingswitching":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <ellipse cx="24" cy="29" rx="18" ry="8.5" fill="#0277BD" />
          <path d="M6 20v9c0 4.7 8 8.5 18 8.5s18-3.8 18-8.5v-9z" fill="#0288D1" />
          <ellipse cx="24" cy="20" rx="18" ry="8.5" fill="#29B6F6" />
          <path d="M15 20h7m4 0h7M24 15v4m0 2v4" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      );

    case "ospf":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <line x1="11" y1="24" x2="24" y2="11" stroke="#34D399" strokeWidth="2.8" />
          <line x1="24" y1="11" x2="37" y2="24" stroke="#34D399" strokeWidth="2.8" />
          <line x1="11" y1="24" x2="24" y2="37" stroke="#64748B" strokeWidth="2" strokeDasharray="3 2" />
          <line x1="24" y1="37" x2="37" y2="24" stroke="#64748B" strokeWidth="2" strokeDasharray="3 2" />
          <circle cx="11" cy="24" r="5" fill="#22D3EE" />
          <circle cx="24" cy="11" r="5" fill="#34D399" />
          <circle cx="37" cy="24" r="5" fill="#22D3EE" />
          <circle cx="24" cy="37" r="4.5" fill="#475569" />
        </svg>
      );

    case "nat":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <rect x="20" y="9" width="8" height="30" rx="3" fill="#38BDF8" />
          <path d="M7 18h10m0 0l-3-3m3 3l-3 3" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M31 18h10m0 0l-3-3m3 3l-3 3" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M41 30H31m0 0l3-3m-3 3l3 3" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M17 30H7m0 0l3-3m-3 3l3 3" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case "dhcp":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <rect x="8" y="10" width="32" height="11" rx="3" fill="#3B82F6" />
          <circle cx="14" cy="15.5" r="2" fill="#FFFFFF" />
          <path d="M24 21v7m-11 0h22m-22 0v5m11-5v5m11-5v5" stroke="#60A5FA" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="13" cy="36.5" r="3.2" fill="#22D3EE" />
          <circle cx="24" cy="36.5" r="3.2" fill="#34D399" />
          <circle cx="35" cy="36.5" r="3.2" fill="#A78BFA" />
        </svg>
      );

    case "dns":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <circle cx="24" cy="24" r="16" fill="none" stroke="#22D3EE" strokeWidth="2.5" />
          <ellipse cx="24" cy="24" rx="8" ry="16" fill="none" stroke="#38BDF8" strokeWidth="2" />
          <line x1="8" y1="24" x2="40" y2="24" stroke="#38BDF8" strokeWidth="2" />
          <rect x="13" y="19" width="22" height="10" rx="3" fill="#0F172A" stroke="#22D3EE" strokeWidth="1.6" />
          <text x="24" y="26.3" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontWeight="700" fontSize="7.5" fill="#22D3EE">
            DNS
          </text>
        </svg>
      );

    case "tcpip":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <polygon points="24,8 40,15 24,22 8,15" fill="#22D3EE" />
          <polygon points="8,21 24,28 40,21" fill="none" stroke="#60A5FA" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <polygon points="8,27.5 24,34.5 40,27.5" fill="none" stroke="#818CF8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <polygon points="8,34 24,41 40,34" fill="none" stroke="#34D399" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case "networksecurity":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <path d="M24 5L9 11.5v11.2C9 33 15.4 40.5 24 43c8.6-2.5 15-10 15-20.3V11.5L24 5z" fill="#0D9488" stroke="#2DD4BF" strokeWidth="2" />
          <rect x="18.5" y="23" width="11" height="9" rx="2" fill="#FFFFFF" />
          <path d="M20.5 23v-2.8a3.5 3.5 0 0 1 7 0V23" fill="none" stroke="#FFFFFF" strokeWidth="2.4" />
        </svg>
      );

    /* --------------------- OPERATING SYSTEMS --------------------- */
    case "linux":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          {/* Tux penguin */}
          <ellipse cx="24" cy="28" rx="11.5" ry="13.5" fill="#1F2937" />
          <circle cx="24" cy="14.5" r="8" fill="#1F2937" />
          <ellipse cx="24" cy="29.5" rx="7.5" ry="9.8" fill="#FFFFFF" />
          {/* flippers */}
          <ellipse cx="12.5" cy="27" rx="3" ry="7.5" transform="rotate(18 12.5 27)" fill="#1F2937" />
          <ellipse cx="35.5" cy="27" rx="3" ry="7.5" transform="rotate(-18 35.5 27)" fill="#1F2937" />
          {/* eyes */}
          <ellipse cx="21.5" cy="13.5" rx="2.1" ry="2.7" fill="#FFFFFF" />
          <ellipse cx="26.5" cy="13.5" rx="2.1" ry="2.7" fill="#FFFFFF" />
          <circle cx="22" cy="14" r="1.1" fill="#111827" />
          <circle cx="26" cy="14" r="1.1" fill="#111827" />
          {/* yellow beak & feet */}
          <polygon points="24,19.5 19.5,16.5 28.5,16.5" fill="#FCC624" />
          <ellipse cx="18" cy="41" rx="5.2" ry="2.7" fill="#FCC624" />
          <ellipse cx="30" cy="41" rx="5.2" ry="2.7" fill="#FCC624" />
        </svg>
      );

    case "redhat":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          {/* Red Hat fedora */}
          <ellipse cx="24" cy="31.5" rx="19" ry="6.2" fill="#EE0000" />
          <path d="M13 28c1.2-9 3.6-14.5 7.5-14.5 2.2 0 3.4 1.3 5 1.3 1.5 0 2.7-1.1 4.2-1.1 3.1 0 5.2 4.8 6.3 14.3H13z" fill="#EE0000" />
          <path d="M12.5 27.2c5.5 2.5 17.5 2.5 23 0l.4 2.7c-6.2 2.8-17.6 2.8-23.8 0l.4-2.7z" fill="#111827" />
        </svg>
      );

    case "windows":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <rect x="7" y="7" width="15.5" height="15.5" rx="1.6" fill="#0078D4" />
          <rect x="25.5" y="7" width="15.5" height="15.5" rx="1.6" fill="#0078D4" />
          <rect x="7" y="25.5" width="15.5" height="15.5" rx="1.6" fill="#0078D4" />
          <rect x="25.5" y="25.5" width="15.5" height="15.5" rx="1.6" fill="#0078D4" />
        </svg>
      );

    case "kalilinux":
    case "kali":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <circle cx="24" cy="24" r="18" fill="#10203A" stroke="#367BF0" strokeWidth="2.2" />
          <path
            d="M15 33c1.5-6.5 6.8-10.5 14-12-3.5-2.8-8.2-3.4-12.5-1.8 3.2-4.6 9.5-6.8 16.5-5.2l-3.8 3.2c4.2 1.2 6.8 4.2 7.3 8.5-3.4-2.8-7.5-3-11.8-.8-3.8 2-6.2 5.2-6.8 9.6L15 33z"
            fill="#4DA3FF"
          />
        </svg>
      );

    /* ------------------- PROGRAMMING & SCRIPTING ------------------- */
    case "python":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <path
            d="M23.8 6c-8.2 0-7.7 3.6-7.7 3.6v3.7h7.8v1.2H13c-5.3 0-6.8 3.8-6.8 7.8s1.3 7.6 5.6 7.6h3.3v-4.2c0-3.5 3-6.4 6.5-6.4h8.2c2.9 0 5.2-2.4 5.2-5.3V9.8C35 7.2 30.8 6 23.8 6zm-4.3 2.8a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z"
            fill="#3776AB"
          />
          <path
            d="M24.2 42c8.2 0 7.7-3.6 7.7-3.6v-3.7h-7.8v-1.2H35c5.3 0 6.8-3.8 6.8-7.8s-1.3-7.6-5.6-7.6h-3.3v4.2c0 3.5-3 6.4-6.5 6.4H18.2c-2.9 0-5.2 2.4-5.2 5.3v4.2c0 2.6 4.2 3.8 11.2 3.8zm4.3-2.8a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"
            fill="#FFD43B"
          />
        </svg>
      );

    case "cplusplus":
    case "c++":
    case "cpp":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <polygon points="24,4 41,14 41,34 24,44 7,34 7,14" fill="#00599C" />
          <polygon points="24,24 41,14 41,34 24,44" fill="#004482" />
          <path
            d="M25.5 30.5a7.5 7.5 0 1 1 0-13"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M30.5 22v4m-2-2h4M36.5 22v4m-2-2h4"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );

    case "javascript":
    case "js":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <rect x="6" y="6" width="36" height="36" rx="5" fill="#F7DF1E" />
          <text
            x="38.5"
            y="38"
            textAnchor="end"
            fontFamily="Space Grotesk, Arial, sans-serif"
            fontWeight="800"
            fontSize="19"
            fill="#111827"
          >
            JS
          </text>
        </svg>
      );

    case "typescript":
    case "ts":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <rect x="6" y="6" width="36" height="36" rx="5" fill="#3178C6" />
          <text
            x="38.5"
            y="38"
            textAnchor="end"
            fontFamily="Space Grotesk, Arial, sans-serif"
            fontWeight="800"
            fontSize="18"
            fill="#FFFFFF"
          >
            TS
          </text>
        </svg>
      );

    case "gnubash":
    case "bash":
    case "shell":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <rect x="6" y="8" width="36" height="32" rx="6" fill="#293138" stroke="#4EAA25" strokeWidth="2.2" />
          <text x="12" y="29" fontFamily="JetBrains Mono, monospace" fontWeight="800" fontSize="16" fill="#FFFFFF">
            $
          </text>
          <rect x="24" y="26.5" width="11" height="3.2" rx="1" fill="#4EAA25" />
        </svg>
      );

    case "yaml":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <rect x="5" y="10" width="38" height="28" rx="5" fill="#CB171E" />
          <text
            x="24"
            y="28.5"
            textAnchor="middle"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="800"
            fontSize="12.5"
            fill="#FFFFFF"
          >
            YAML
          </text>
        </svg>
      );

    case "html5":
    case "html":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <polygon points="9,6 39,6 36.2,37.8 24,42 11.8,37.8" fill="#E44D26" />
          <polygon points="24,8.8 36,8.8 33.7,35.6 24,38.8" fill="#F16529" />
          <path d="M15.5 15h17l-.4 4H19.8l.4 4.2h11.5l-1 10.2-6.7 2-6.7-2-.5-5.2h4l.2 2.4 3 .8 3-.8.3-3.6H16.4L15.5 15z" fill="#FFFFFF" />
        </svg>
      );

    case "css3":
    case "css":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <polygon points="9,6 39,6 36.2,37.8 24,42 11.8,37.8" fill="#1572B6" />
          <polygon points="24,8.8 36,8.8 33.7,35.6 24,38.8" fill="#33A9DC" />
          <path d="M15.5 15h17l-.4 4h-12l.3 4h11.3l-1 10.4-6.7 2-6.7-2-.5-5.2h4l.2 2.4 3 .8 3-.8.3-3.6H16.5l-.3-4h12l.2-4H15.5z" fill="#FFFFFF" />
        </svg>
      );

    /* ------------------------ DEVELOPMENT ------------------------ */
    case "react":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <circle cx="24" cy="24" r="3.6" fill="#61DAFB" />
          <g fill="none" stroke="#61DAFB" strokeWidth="2.1">
            <ellipse cx="24" cy="24" rx="18" ry="7" />
            <ellipse cx="24" cy="24" rx="18" ry="7" transform="rotate(60 24 24)" />
            <ellipse cx="24" cy="24" rx="18" ry="7" transform="rotate(120 24 24)" />
          </g>
        </svg>
      );

    case "nextdotjs":
    case "nextjs":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <circle cx="24" cy="24" r="19" fill="#0B0F17" stroke="#FFFFFF" strokeWidth="1.8" />
          <path d="M17.5 32V16h3l14.5 20.5a19 19 0 0 1-2.6 2L20.2 20.6V32h-2.7z" fill="#FFFFFF" />
          <rect x="28.5" y="16" width="2.8" height="11" fill="#FFFFFF" />
        </svg>
      );

    case "nodedotjs":
    case "nodejs":
    case "node":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <polygon points="24,4.5 40.5,14 40.5,34 24,43.5 7.5,34 7.5,14" fill="#5FA04E" />
          <text
            x="24"
            y="29"
            textAnchor="middle"
            fontFamily="Space Grotesk, sans-serif"
            fontWeight="800"
            fontSize="14.5"
            fill="#FFFFFF"
          >
            JS
          </text>
        </svg>
      );

    case "express":
    case "expressjs":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <text
            x="24"
            y="30"
            textAnchor="middle"
            fontFamily="Space Grotesk, sans-serif"
            fontWeight="600"
            fontSize="22"
            letterSpacing="-0.8"
            fill="#FFFFFF"
          >
            ex
          </text>
        </svg>
      );

    case "mongodb":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <path
            d="M24 5c4.8 6.4 10.5 11.8 10.5 20.5 0 7.2-4.8 12.6-10.5 14.8V5z"
            fill="#47A248"
          />
          <path
            d="M24 5C19.2 11.4 13.5 16.8 13.5 25.5c0 7.2 4.8 12.6 10.5 14.8V5z"
            fill="#58AA50"
          />
          <rect x="23.1" y="38" width="1.8" height="5.5" rx="0.9" fill="#C2BFBF" />
        </svg>
      );

    case "postgresql":
    case "postgres":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <path
            d="M34 11c-2.6-2-6.3-2.6-9.8-1.8-3.8-1-8.2-.2-10.8 2.6-3.2 3.4-3.2 10.2-.4 14.6 1.5 2.4 3.8 3.6 6 3.4v5.8c0 2.5 2 4.4 4.5 4.4s4.3-2 4.3-4.5v-3.2c4.4-.6 8.2-4.2 9.2-9.5 1-5-0.4-9.8-3-11.8z"
            fill="#336791"
            stroke="#60A5FA"
            strokeWidth="1.6"
          />
          <circle cx="27.5" cy="19" r="1.8" fill="#FFFFFF" />
          <path d="M23 26c1.5 2.4 4.5 2.8 7 1.2" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case "restapis":
    case "restapi":
    case "rest":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <path d="M15 13c-3.5 0-4.5 2-4.5 4.8V21c0 2-1.5 3-3 3 1.5 0 3 1 3 3v3.2c0 2.8 1 4.8 4.5 4.8" fill="none" stroke="#22D3EE" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M33 13c3.5 0 4.5 2 4.5 4.8V21c0 2 1.5 3 3 3-1.5 0-3 1-3 3v3.2c0 2.8-1 4.8-4.5 4.8" fill="none" stroke="#A78BFA" strokeWidth="2.6" strokeLinecap="round" />
          <text x="24" y="27.2" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontWeight="800" fontSize="8.8" fill="#FFFFFF">
            API
          </text>
        </svg>
      );

    /* ------------------- EXTRA CLOUD / DEVOPS ------------------- */
    case "git":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <rect x="10" y="10" width="28" height="28" rx="4" transform="rotate(45 24 24)" fill="#F05032" />
          <path d="M19 13l11 11M24 18v12" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="24" cy="18" r="2.6" fill="#FFFFFF" />
          <circle cx="30" cy="24" r="2.6" fill="#FFFFFF" />
          <circle cx="24" cy="30" r="2.6" fill="#FFFFFF" />
        </svg>
      );

    case "github":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <path
            d="M24 6C14 6 6 14 6 24c0 8 5.2 14.7 12.3 17.1.9.2 1.2-.4 1.2-.9v-3.3c-5 1.1-6.1-2.1-6.1-2.1-.8-2.1-2-2.6-2-2.6-1.6-1.1.1-1.1.1-1.1 1.8.1 2.8 1.9 2.8 1.9 1.6 2.7 4.2 1.9 5.3 1.5.2-1.2.6-2 1.1-2.4-4-.5-8.2-2-8.2-8.9 0-2 .7-3.6 1.9-4.8-.2-.5-.8-2.3.2-4.8 0 0 1.5-.5 5 1.9a17.2 17.2 0 0 1 9 0c3.4-2.4 5-1.9 5-1.9 1 2.5.4 4.3.2 4.8 1.2 1.2 1.9 2.8 1.9 4.8 0 6.9-4.2 8.4-8.2 8.9.7.6 1.2 1.7 1.2 3.4v5c0 .5.3 1.1 1.2.9A18 18 0 0 0 42 24c0-10-8-18-18-18z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case "vpc":
    case "ec2":
    case "rds":
    case "route53":
    case "elb":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <rect x="6" y="6" width="36" height="36" rx="8" fill="#232F3E" stroke="#FF9900" strokeWidth="2" />
          <text
            x="24"
            y="27.5"
            textAnchor="middle"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="800"
            fontSize="10"
            fill="#FF9900"
          >
            {key.toUpperCase().slice(0, 4)}
          </text>
        </svg>
      );

    case "wireshark":
    case "wiresharkconcepts":
      return (
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
          <circle cx="24" cy="24" r="18" fill="#1679A7" />
          <path d="M9 30h8c2-9 7-15 14-16-2 6-1 11 2 16h6" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    default:
      return null;
  }
}

export function BrandLogoMark({
  name,
  slug,
  color,
  customSrc,
  size = 24,
  bare = false,
}: {
  name: string;
  slug?: string;
  color?: string;
  customSrc?: string;
  size?: number;
  /** Render SVG without outer tile box (for inline mini chips / badges) */
  bare?: boolean;
}) {
  const [cdnFailed, setCdnFailed] = useState(false);
  useEffect(() => setCdnFailed(false), [slug, customSrc]);

  const inline = getInlineBrandSvg(norm(slug)) ?? getInlineBrandSvg(norm(name));

  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  if (bare) {
    if (customSrc) {
      return <img src={customSrc} alt="" width={size} height={size} className="shrink-0 object-contain" loading="lazy" />;
    }
    if (inline) {
      return (
        <span className="inline-grid shrink-0 place-items-center" style={{ width: size, height: size }}>
          {inline}
        </span>
      );
    }
    return null;
  }

  const box = size + 16;

  if (customSrc) {
    return (
      <span className="tech-chip grid shrink-0 place-items-center overflow-hidden rounded-xl p-1.5" style={{ width: box, height: box }}>
        <img src={customSrc} alt="" width={size} height={size} className="h-full w-full object-contain" loading="lazy" />
      </span>
    );
  }

  if (inline) {
    return (
      <span
        className="tech-chip grid shrink-0 place-items-center rounded-xl transition-transform duration-200 group-hover:scale-105"
        style={{ width: box, height: box, padding: Math.max(5, Math.round(size * 0.22)) }}
      >
        {inline}
      </span>
    );
  }

  if (slug && !cdnFailed) {
    return (
      <span className="tech-chip grid shrink-0 place-items-center rounded-xl" style={{ width: box, height: box }}>
        <img
          src={`https://cdn.simpleicons.org/${slug}/${color ?? "FFFFFF"}`}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          onError={() => setCdnFailed(true)}
        />
      </span>
    );
  }

  return (
    <span
      className="grid shrink-0 place-items-center rounded-xl border border-[rgba(148,163,184,0.25)] bg-[#101a30] font-mono font-semibold text-[#8fd3e8]"
      style={{ width: box, height: box, fontSize: size * 0.42 }}
      aria-hidden
    >
      {initials}
    </span>
  );
}
