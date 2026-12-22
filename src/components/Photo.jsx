import { useState } from 'react'
import { photoUrl } from '../data/photos.js'

// Overhead steel thali, drawn for when a photo has not loaded (offline demo, blocked CDN).
const FILL = {
  paneer: ['#E8762C', '#F2C14E'], vegCurry: ['#C9502A', '#E9B44C'], chicken: ['#A63D1E', '#E9B44C'], soya: ['#8C4A22', '#E9B44C'],
  tikka: ['#E5A823', '#D9542B'], greenThali: ['#7A9A3A', '#E9B44C'], fullThali: ['#E3C23C', '#B7C95A'], dalThali: ['#D98A2B', '#C9502A'],
  biryani: ['#D9932F', '#A63D1E'], pulao: ['#D8B66A', '#6FA04B'], steelThali: ['#D9542B', '#E3A32C'], trayThali: ['#C98B2B', '#E8762C'],
}
function Plate({ k }) {
  if (k === 'sandwich') return (
    <svg viewBox="0 0 400 300" className="size-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="300" fill="#F6E3CF" /><circle cx="200" cy="150" r="118" fill="#fff" />
      <path d="M118 196 200 78l82 118z" fill="#D99A4E" /><path d="M138 186 200 98l62 88z" fill="#EFC07C" />
      <path d="m160 172 40-56m-16 62 40-46m-14 50 28-30" stroke="#B87833" strokeWidth="6" strokeLinecap="round" />
      <path d="M118 196h164v10q-20 12-41 0t-41 0-41 0-41 0z" fill="#7DAA45" /><path d="M118 210h164v12H118z" fill="#D99A4E" />
    </svg>)
  if (k === 'roll') return (
    <svg viewBox="0 0 400 300" className="size-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="300" fill="#F6E3CF" /><rect x="60" y="70" width="280" height="160" rx="20" fill="#C99360" />
      {[0, 74].map((y) => <g key={y} transform={`translate(${y / 2} ${y})`}><rect x="95" y="92" width="190" height="52" rx="26" fill="#F0D6A8" /><ellipse cx="270" cy="118" rx="17" ry="25" fill="#E8762C" /><circle cx="267" cy="110" r="6" fill="#fff" /><circle cx="274" cy="126" r="6" fill="#7DAA45" /><path d="M120 105q12 12 4 28m40-30q10 12 2 30m46-30q8 12 0 30" stroke="#C9964E" strokeWidth="4" fill="none" /></g>)}
    </svg>)
  const [a, b] = FILL[k] ?? FILL.steelThali
  if (k === 'bowl') return (
    <svg viewBox="0 0 400 300" className="size-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="300" fill="#F6E3CF" /><circle cx="200" cy="150" r="122" fill="#fff" /><circle cx="200" cy="150" r="106" fill="#E9EFD9" />
      <path d="M200 150V44a106 106 0 0 1 92 53z" fill="#7DAA45" /><path d="m200 150 92-53a106 106 0 0 1 0 106z" fill="#E8762C" />
      <path d="m200 150 92 53a106 106 0 0 1-92 53z" fill="#8E4B8F" /><path d="M200 150v106a106 106 0 0 1-92-53z" fill="#A9C46C" /><path d="m200 150-92-53a106 106 0 0 1 92-53z" fill="#D9542B" />
      {[...Array(14)].map((_, i) => <circle key={i} cx={200 + Math.cos(i * 2.4) * (8 + i * 2.4)} cy={150 + Math.sin(i * 2.4) * (8 + i * 2.4)} r="9" fill="#EBCB8B" stroke="#D9B26A" />)}
    </svg>)
  const bowl = (x, y, r, fill) => <g><circle cx={x} cy={y} r={r} fill="#C9CDD2" /><circle cx={x} cy={y} r={r - 5} fill={fill} /><path d={`M${x - r * 0.5} ${y - r * 0.3}q${r * 0.5}-${r * 0.35} ${r} 0`} stroke="#fff" strokeOpacity=".35" strokeWidth="4" fill="none" strokeLinecap="round" /></g>
  return (
    <svg viewBox="0 0 400 300" className="size-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="300" fill="#F6E3CF" /><circle cx="200" cy="154" r="138" fill="#B9BEC4" /><circle cx="200" cy="150" r="138" fill="#DDE1E5" /><circle cx="200" cy="150" r="124" fill="#EDEFF1" />
      {bowl(138, 92, 40, a)}{bowl(222, 74, 36, '#E3B02E')}{bowl(288, 124, 33, '#FBFAF5')}
      <ellipse cx="232" cy="170" rx="50" ry="38" fill="#fff" />{[...Array(26)].map((_, i) => <ellipse key={i} cx={232 + Math.cos(i * 2.4) * i * 1.6} cy={170 + Math.sin(i * 2.4) * i * 1.15} rx="6" ry="2" transform={`rotate(${i * 47} ${232 + Math.cos(i * 2.4) * i * 1.6} ${170 + Math.sin(i * 2.4) * i * 1.15})`} fill="#EDE8DC" />)}
      <circle cx="138" cy="190" r="52" fill="#E6BE84" /><circle cx="150" cy="202" r="52" fill="#EFCF9C" />
      {[[135, 190], [160, 215], [172, 188], [140, 222], [150, 200]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={7 + (i % 3) * 2} ry="5" fill="#B87833" opacity=".6" />)}
      {[[262, 226], [240, 238], [282, 206]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="13" fill="#8DB654" /><circle cx={x} cy={y} r="9.5" fill="#DDEBBB" /></g>)}
      <circle cx="214" cy="232" r="12" fill={b} />
      {[[128, 86], [146, 98], [140, 80]].map(([x, y]) => <path key={x} d={`M${x} ${y}q6-8 10 0q-4 7-10 0`} fill="#4E8A3A" />)}
    </svg>)
}

export default function Photo({ k, alt, w, className = '' }) {
  const src = photoUrl(k, w)
  const [st, setSt] = useState({ src: null, s: 'loading' })
  const s = st.src === src ? st.s : 'loading'
  return (
    <div className={`relative overflow-hidden bg-tint ${className}`}>
      {(!src || s === 'error') ? <div role="img" aria-label={alt} className="size-full"><Plate k={k} /></div> : (
        <>
          {s === 'loading' && <div className="skeleton absolute inset-0" />}
          <img src={src} alt={alt} className={`size-full object-cover transition-opacity duration-300 ${s === 'ok' ? 'opacity-100' : 'opacity-0'}`}
            onLoad={() => setSt({ src, s: 'ok' })} onError={() => setSt({ src, s: 'error' })} />
        </>
      )}
    </div>
  )
}
