// Landing page -> theme sombre Apple (visuel uniquement, zero contenu touche)
const fs = require('fs');
const p = __dirname + '/../frontend/src/pages/LandingPage.jsx';
let s = fs.readFileSync(p, 'utf8');
const orig = s;

// === FOND PRINCIPAL ===
s = s.replace(/bg-\[#F8FAFC\]/g, 'bg-[#0D0D0F]');

// === NAV ===
s = s.replace(/bg-white\/95 backdrop-blur-md border-b border-slate-200/g, 'bg-black/70 backdrop-blur-2xl border-b border-white/[0.08]');
s = s.replace(/bg-\[#1E40AF\] rounded-xl/g, 'bg-[#007AFF] rounded-xl');
s = s.replace(/shadow-blue-900\/10/g, 'shadow-[#007AFF]/20');

// === HERO SECTION ===
s = s.replace(/bg-gradient-to-b from-white to-\[#F8FAFC\]/g, 'bg-gradient-to-b from-[#0D0D0F] to-[#111113]');
s = s.replace(/bg-blue-50 border border-blue-200/g, 'bg-[#007AFF]/10 border border-[#007AFF]/25');
s = s.replace(/text-\[#1E40AF\]/g, 'text-[#007AFF]');

// === MOCKUP DASHBOARD (dans le hero) ===
s = s.replace(/rounded-2xl border border-slate-300\/80 bg-white p-5 shadow-xl shadow-slate-200\/70/g, 'rounded-2xl border border-white/[0.08] bg-[#1C1C1E] p-5 shadow-2xl shadow-black/60');
s = s.replace(/border-b border-slate-100/g, 'border-b border-white/[0.06]');
s = s.replace(/bg-slate-300/g, 'bg-zinc-600');
s = s.replace(/bg-slate-50 border border-slate-200 rounded-xl p-3/g, 'bg-[#2C2C2E] border border-white/[0.06] rounded-xl p-3');
s = s.replace(/bg-emerald-50\/60 border border-emerald-200 rounded-xl p-3/g, 'bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3');
s = s.replace(/text-emerald-800/g, 'text-emerald-400');
s = s.replace(/text-emerald-700/g, 'text-emerald-400');
s = s.replace(/bg-rose-50 border border-rose-200 rounded-xl p-3/g, 'bg-red-500/10 border border-red-500/20 rounded-xl p-3');
s = s.replace(/text-rose-700/g, 'text-red-400');
s = s.replace(/text-rose-600/g, 'text-red-400');
s = s.replace(/border border-slate-200 rounded-xl p-3 bg-white mb-3/g, 'border border-white/[0.08] rounded-xl p-3 bg-[#1C1C1E] mb-3');
s = s.replace(/bg-blue-50 text-blue-700 px-2\.5 py-1 rounded-full border border-blue-200/g, 'bg-[#007AFF]/15 text-[#007AFF] px-2.5 py-1 rounded-full border border-[#007AFF]/25');
s = s.replace(/bg-emerald-50 text-emerald-700 px-2\.5 py-1 rounded-full border border-emerald-200/g, 'bg-emerald-500/15 text-emerald-400 px-2.5 py-1 rounded-full border border-emerald-500/25');
s = s.replace(/bg-slate-900 text-white rounded-xl p-3 flex/g, 'bg-[#000000] text-white rounded-xl p-3 flex');
s = s.replace(/bg-blue-600/g, 'bg-[#007AFF]');

// === SECTIONS (chiffres, comparatif, modules, etc.) ===
s = s.replace(/bg-white border-b border-slate-200/g, 'bg-[#111113] border-b border-white/[0.06]');
s = s.replace(/bg-white border-t border-slate-200/g, 'bg-[#111113] border-t border-white/[0.06]');
s = s.replace(/bg-\[#F8FAFC\] border-t border-slate-200/g, 'bg-[#0D0D0F] border-t border-white/[0.06]');
s = s.replace(/bg-\[#F8FAFC\]/g, 'bg-[#0D0D0F]');

// === TABLE COMPARATIF ===
s = s.replace(/rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-md/g, 'rounded-2xl border border-white/[0.08] bg-[#1C1C1E] overflow-hidden shadow-xl shadow-black/40');
s = s.replace(/bg-slate-100 p-4 text-xs font-bold text-slate-700 border-b border-slate-200/g, 'bg-[#2C2C2E] p-4 text-xs font-bold text-zinc-400 border-b border-white/[0.06]');
s = s.replace(/divide-y divide-slate-100/g, 'divide-y divide-white/[0.06]');
s = s.replace(/bg-emerald-50 py-1\.5 rounded-lg border border-emerald-200/g, 'bg-emerald-500/10 py-1.5 rounded-lg border border-emerald-500/20');
s = s.replace(/text-emerald-800/g, 'text-emerald-400');

// === MODULES (4 cartes) ===
s = s.replace(/bg-slate-50 border border-slate-200\/90 rounded-2xl p-8 hover:border-blue-400 transition-all shadow-sm hover:shadow-md/g, 'bg-[#1C1C1E] border border-white/[0.08] rounded-2xl p-8 hover:border-[#007AFF]/40 transition-all shadow-lg shadow-black/30 hover:shadow-black/50');
s = s.replace(/bg-slate-50 border border-slate-200\/90 rounded-2xl p-8 hover:border-emerald-400 transition-all shadow-sm hover:shadow-md/g, 'bg-[#1C1C1E] border border-white/[0.08] rounded-2xl p-8 hover:border-emerald-500/40 transition-all shadow-lg shadow-black/30 hover:shadow-black/50');
s = s.replace(/bg-slate-50 border border-slate-200\/90 rounded-2xl p-8 hover:border-amber-400 transition-all shadow-sm hover:shadow-md/g, 'bg-[#1C1C1E] border border-white/[0.08] rounded-2xl p-8 hover:border-amber-500/40 transition-all shadow-lg shadow-black/30 hover:shadow-black/50');
s = s.replace(/bg-blue-100 text-\[#1E40AF\]/g, 'bg-[#007AFF]/15 text-[#007AFF]');
s = s.replace(/bg-emerald-100 text-\[#059669\]/g, 'bg-emerald-500/15 text-emerald-400');
s = s.replace(/bg-indigo-100 text-indigo-700/g, 'bg-indigo-500/15 text-indigo-400');
s = s.replace(/bg-amber-100 text-amber-800/g, 'bg-amber-500/15 text-amber-400');

// === TARIFS (cartes) ===
s = s.replace(/bg-white border border-slate-200 rounded-2xl p-7 flex flex-col justify-between hover:shadow-lg transition-all/g, 'bg-[#1C1C1E] border border-white/[0.08] rounded-2xl p-7 flex flex-col justify-between hover:shadow-xl hover:shadow-black/50 transition-all');
s = s.replace(/bg-white border-2 border-\[#2563EB\] rounded-2xl p-7 flex flex-col justify-between relative shadow-xl shadow-blue-500\/10 scale-105/g, 'bg-[#1C1C1E] border-2 border-[#007AFF] rounded-2xl p-7 flex flex-col justify-between relative shadow-xl shadow-[#007AFF]/20 scale-105');
s = s.replace(/bg-\[#2563EB\] text-white/g, 'bg-[#007AFF] text-white');
s = s.replace(/bg-blue-50 text-\[#1E40AF\]/g, 'bg-[#007AFF]/10 text-[#007AFF]');
s = s.replace(/bg-slate-900 text-white/g, 'bg-[#000000] text-white');
s = s.replace(/bg-slate-900 text-white px-2 py-0\.5 rounded-full font-bold/g, 'bg-[#000000] text-white px-2 py-0.5 rounded-full font-bold');
s = s.replace(/text-blue-400/g, 'text-[#007AFF]');
s = s.replace(/text-blue-300/g, 'text-[#007AFF]');
s = s.replace(/text-blue-800/g, 'text-blue-400');
s = s.replace(/text-blue-900/g, 'text-blue-300');
s = s.replace(/border-blue-200/g, 'border-[#007AFF]/20');
s = s.replace(/bg-blue-50\/80 border border-blue-200/g, 'bg-[#007AFF]/10 border border-[#007AFF]/20');
s = s.replace(/bg-blue-600/g, 'bg-[#007AFF]');
s = s.replace(/bg-emerald-50\/70 border border-emerald-200\/90/g, 'bg-emerald-500/10 border border-emerald-500/20');

// === SEPARATEURS ===
s = s.replace(/border border-slate-200/g, 'border border-white/[0.08]');
s = s.replace(/border border-slate-300/g, 'border border-white/[0.12]');
s = s.replace(/border-t border-slate-100/g, 'border-t border-white/[0.06]');
s = s.replace(/hover:bg-slate-50/g, 'hover:bg-[#2C2C2E]');

// === COULEURS DE TEXTE ===
s = s.replace(/text-slate-900/g, 'text-white');
s = s.replace(/text-slate-800/g, 'text-zinc-200');
s = s.replace(/text-slate-700/g, 'text-zinc-400');
s = s.replace(/text-slate-600/g, 'text-zinc-500');
s = s.replace(/text-slate-500/g, 'text-zinc-500');
s = s.replace(/text-slate-400/g, 'text-zinc-600');
s = s.replace(/text-slate-300/g, 'text-zinc-400');

// === ACCENT BLUE (#2563EB -> #007AFF) ===
s = s.replace(/#2563EB/g, '#007AFF');
s = s.replace(/#1D4ED8/g, '#0055D4');
s = s.replace(/#1E40AF/g, '#007AFF');
s = s.replace(/hover:bg-\[#0055D4\]/g, 'hover:bg-[#0055D4]');
s = s.replace(/shadow-blue-600\/20/g, 'shadow-[#007AFF]/25');
s = s.replace(/shadow-blue-500\/10/g, 'shadow-[#007AFF]/20');
s = s.replace(/bg-blue-500\/20/g, 'bg-[#007AFF]/20');
s = s.replace(/text-blue-300/g, 'text-[#007AFF]');
s = s.replace(/border-blue-400\/30/g, 'border-[#007AFF]/30');
s = s.replace(/bg-blue-50/g, 'bg-[#007AFF]/10');
s = s.replace(/accent-blue-600/g, 'accent-[#007AFF]');
s = s.replace(/accent-\[#007AFF\]/g, 'accent-[#007AFF]');

// === BANDEAU FINAL (slate-900 -> noir) ===
s = s.replace(/py-20 px-6 bg-slate-900 text-white text-center/g, 'py-20 px-6 bg-[#000000] text-white text-center');
s = s.replace(/text-slate-400 text-sm mb-8/g, 'text-zinc-400 text-sm mb-8');

// === FAQ ===
s = s.replace(/bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm/g, 'bg-[#1C1C1E] border border-white/[0.08] rounded-xl overflow-hidden shadow-lg shadow-black/30');

// === ROICalculator ===
s = s.replace(/bg-white border border-slate-200 rounded-2xl p-6 shadow-sm/g, 'bg-[#1C1C1E] border border-white/[0.08] rounded-2xl p-6 shadow-lg shadow-black/30');
s = s.replace(/bg-rose-50 border border-rose-200/g, 'bg-red-500/10 border border-red-500/20');
s = s.replace(/bg-emerald-50 border border-emerald-200/g, 'bg-emerald-500/10 border border-emerald-500/20');
s = s.replace(/bg-blue-50 border border-blue-200/g, 'bg-[#007AFF]/10 border border-[#007AFF]/20');
s = s.replace(/text-blue-700/g, 'text-[#007AFF]');
s = s.replace(/text-rose-600/g, 'text-red-400');

// === CONTROLES TARIF (slider + toggles) ===
s = s.replace(/bg-slate-50 border border-slate-200 rounded-2xl p-6 max-w-2xl/g, 'bg-[#1C1C1E] border border-white/[0.08] rounded-2xl p-6 max-w-2xl');
s = s.replace(/bg-white rounded-full border border-slate-200 p-1 shadow-sm/g, 'bg-[#2C2C2E] rounded-full border border-white/[0.08] p-1');
s = s.replace(/bg-slate-100 text-slate-600/g, 'bg-[#2C2C2E] text-zinc-400');
s = s.replace(/bg-blue-100 text-blue-700/g, 'bg-[#007AFF]/15 text-[#007AFF]');
s = s.replace(/bg-emerald-100 text-emerald-700/g, 'bg-emerald-500/15 text-emerald-400');
s = s.replace(/bg-white border border-orange-200/g, 'bg-[#1C1C1E] border border-orange-500/30');
s = s.replace(/hover:border-orange-400/g, 'hover:border-orange-500/50');
s = s.replace(/bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2\.5/g, 'bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-2.5');
s = s.replace(/bg-slate-100 rounded-2xl border border-slate-200/g, 'bg-[#2C2C2E] rounded-2xl border border-white/[0.08]');
s = s.replace(/bg-slate-100 text-slate-700 text-xs font-bold/g, 'bg-[#2C2C2E] text-zinc-400 text-xs font-bold');

// === BUTTONS ===
s = s.replace(/rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-800/g, 'rounded-xl border border-white/[0.12] hover:bg-[#2C2C2E] text-zinc-200');
s = s.replace(/text-slate-700 hover:text-slate-900 bg-white border border-slate-300 hover:bg-slate-50/g, 'text-zinc-300 hover:text-white bg-[#1C1C1E] border border-white/[0.12] hover:bg-[#2C2C2E]');

// === SLIDER INPUT ===
s = s.replace(/bg-slate-200/g, 'bg-[#2C2C2E]');

// === NAV CTA ===
s = s.replace(/shadow-blue-600\/20 flex/g, 'shadow-[#007AFF]/25 flex');

// === Selection ===
s = s.replace(/selection:bg-blue-100/g, 'selection:bg-[#007AFF]/30');

// === BANDEAU TOP (slate-900) ===
s = s.replace(/bg-slate-900 text-white text-xs py-2\.5/g, 'bg-[#000000] text-white text-xs py-2.5');

fs.writeFileSync(p, s);
console.log('LandingPage: conversion theme sombre appliquee');
console.log('Modifications detectees:', orig.length !== s.length ? 'oui (fichier modifie)' : 'NON');
