export const themes = {
  light: {
    name: 'light',
    bg: '#F5F7FA',
    bgAlt: '#ffffff',
    text: '#111827',
    textDim: '#4B5563',
    border: 'rgba(17,24,39,0.08)',
    cardBg: '#ffffff',
    gradientPrimary: 'linear-gradient(120deg,#6366F1,#8B5CF6)',
    gradientStat: 'linear-gradient(140deg,#6366F1,#3B82F6)',
    neonFocus: '#6366F1'
  },
  dark: {
    name: 'dark',
    bg: '#05060A',
    bgAlt: '#0C111A',
    text: '#FFFFFF',
    textDim: '#94A3B8',
    border: 'rgba(255,255,255,0.08)',
    cardBg: 'rgba(255,255,255,0.04)',
    gradientPrimary: 'linear-gradient(120deg,#6366F1,#9D4DFF)',
    gradientStat: 'linear-gradient(140deg,#2E3A59,#4C1D95)',
    neonFocus: '#9D4DFF'
  },
  neon: {
    name: 'neon',
    bg: '#05060A',
    bgAlt: '#090E15',
    text: '#FFFFFF',
    textDim: '#8AA0B8',
    border: 'rgba(255,255,255,0.10)',
    cardBg: 'rgba(255,255,255,0.06)',
    gradientPrimary: 'linear-gradient(120deg,#00F5FF,#9D4DFF)',
    gradientStat: 'linear-gradient(140deg,#00F5FF,#FF38FF)',
    neonFocus: '#00F5FF',
    glowMagenta: '#FF38FF',
    glowGreen: '#2CFF9D'
  }
};

export function applyTheme(themeObj) {
  const r = document.documentElement.style;
  for (const [k,v] of Object.entries(themeObj)) {
    r.setProperty(`--${k}`, v);
  }
}