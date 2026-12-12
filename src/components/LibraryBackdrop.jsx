import React from 'react';
import '../styles/libraryBackdrop.css';

// Subtle, atmospheric architectural library shelves, arched windows & lamp light
export function LibraryBackdrop() {
  return (
    <div className="virtual-library-backdrop" aria-hidden="true">
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        style={{ width: '100%', height: '100%', opacity: 0.26 }}
      >
        <defs>
          <linearGradient id="archLight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF7DC" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#E6D5B0" stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {/* Distant Library Arched Windows */}
        <path d="M520 760 V260 A200 200 0 0 1 920 260 V760 Z" fill="url(#archLight)" />
        <line x1="720" y1="60" x2="720" y2="760" stroke="#C8B998" strokeWidth="3" />
        <line x1="520" y1="310" x2="920" y2="310" stroke="#C8B998" strokeWidth="3" />
        <line x1="520" y1="510" x2="920" y2="510" stroke="#C8B998" strokeWidth="3" />

        {/* Left Tall Wooden Bookcase */}
        <g fill="#7A5A3A">
          <rect x="24" y="80" width="240" height="740" rx="6" fill="none" stroke="#6B4C2E" strokeWidth="10" />
          <rect x="24" y="240" width="240" height="10" />
          <rect x="24" y="420" width="240" height="10" />
          <rect x="24" y="600" width="240" height="10" />
          <rect x="24" y="780" width="240" height="14" />
        </g>
        {/* Left Shelf Books */}
        <g opacity="0.8">
          <rect x="40" y="130" width="20" height="110" rx="2" fill="#2C3527" />
          <rect x="64" y="142" width="16" height="98" rx="2" fill="#B86B3B" />
          <rect x="84" y="122" width="22" height="118" rx="2" fill="#466D5E" />
          <rect x="110" y="148" width="18" height="92" rx="2" fill="#9E4B47" />
          <rect x="132" y="132" width="24" height="108" rx="2" fill="#3B4F66" />
          <rect x="160" y="150" width="18" height="90" rx="2" fill="#C49A45" />
          <rect x="184" y="128" width="22" height="112" rx="2" fill="#5B6248" />

          <rect x="42" y="305" width="22" height="115" rx="2" fill="#9E4B47" />
          <rect x="68" y="320" width="18" height="100" rx="2" fill="#2A3A4A" />
          <rect x="90" y="310" width="24" height="110" rx="2" fill="#6AA88D" />
          <rect x="118" y="330" width="18" height="90" rx="2" fill="#D4883E" />
          <rect x="142" y="312" width="20" height="108" rx="2" fill="#2C3527" />
          <rect x="168" y="325" width="22" height="95" rx="2" fill="#7C5738" />

          <rect x="44" y="490" width="24" height="110" rx="2" fill="#3B4F66" />
          <rect x="72" y="505" width="18" height="95" rx="2" fill="#C47D4E" />
          <rect x="94" y="485" width="20" height="115" rx="2" fill="#2C3527" />
          <rect x="120" y="502" width="22" height="98" rx="2" fill="#A16207" />
          <rect x="148" y="495" width="18" height="105" rx="2" fill="#4B8B70" />
        </g>

        {/* Right Tall Wooden Bookcase */}
        <g fill="#7A5A3A">
          <rect x="1176" y="80" width="240" height="740" rx="6" fill="none" stroke="#6B4C2E" strokeWidth="10" />
          <rect x="1176" y="240" width="240" height="10" />
          <rect x="1176" y="420" width="240" height="10" />
          <rect x="1176" y="600" width="240" height="10" />
          <rect x="1176" y="780" width="240" height="14" />
        </g>
        {/* Right Shelf Books */}
        <g opacity="0.8">
          <rect x="1194" y="135" width="22" height="105" rx="2" fill="#3B4F66" />
          <rect x="1220" y="120" width="24" height="120" rx="2" fill="#2C3527" />
          <rect x="1248" y="145" width="18" height="95" rx="2" fill="#D4883E" />
          <rect x="1270" y="130" width="20" height="110" rx="2" fill="#9E4B47" />
          <rect x="1296" y="140" width="22" height="100" rx="2" fill="#4B8B70" />
          <rect x="1324" y="128" width="18" height="112" rx="2" fill="#B86B3B" />

          <rect x="1198" y="315" width="20" height="105" rx="2" fill="#6AA88D" />
          <rect x="1222" y="302" width="24" height="118" rx="2" fill="#9E4B47" />
          <rect x="1250" y="324" width="18" height="96" rx="2" fill="#2A3A4A" />
          <rect x="1274" y="310" width="22" height="110" rx="2" fill="#C49A45" />
          <rect x="1302" y="322" width="20" height="98" rx="2" fill="#2C3527" />

          <rect x="1196" y="492" width="22" height="108" rx="2" fill="#B86B3B" />
          <rect x="1224" y="504" width="20" height="96" rx="2" fill="#3B4F66" />
          <rect x="1248" y="486" width="24" height="114" rx="2" fill="#466D5E" />
          <rect x="1278" y="502" width="18" height="98" rx="2" fill="#9E4B47" />
        </g>

        {/* Hanging Brass Library Pendant Lamps */}
        <g>
          <line x1="420" y1="0" x2="420" y2="110" stroke="#7A5A3A" strokeWidth="3" />
          <path d="M385 110 H455 L470 138 H370 Z" fill="#2C3527" />
          <ellipse cx="420" cy="140" rx="34" ry="8" fill="#FBE5A2" opacity="0.9" />

          <line x1="1020" y1="0" x2="1020" y2="110" stroke="#7A5A3A" strokeWidth="3" />
          <path d="M985 110 H1055 L1070 138 H970 Z" fill="#2C3527" />
          <ellipse cx="1020" cy="140" rx="34" ry="8" fill="#FBE5A2" opacity="0.9" />
        </g>

        {/* Wooden Reading Room Wainscoting Floor Line */}
        <rect x="0" y="820" width="1440" height="80" fill="#7A5A3A" opacity="0.45" />
      </svg>
    </div>
  );
}
