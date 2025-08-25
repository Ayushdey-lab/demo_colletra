import React, { useEffect, useState } from 'react';
import { themes, applyTheme } from '../../theme/tokens';

export default function ThemeToggle() {
  const [mode, setMode] = useState('neon');
  useEffect(() => { applyTheme(themes[mode]); }, [mode]);
  return (
    <div style={{
      display:'flex',
      background:'var(--cardBg)',
      border:'1px solid var(--border)',
      borderRadius:14,
      overflow:'hidden'
    }}>
      {['light','dark','neon'].map(m => (
        <button key={m}
          onClick={() => setMode(m)}
          style={{
            background: mode === m ? 'var(--gradientPrimary)' : 'transparent',
            border:'none',
            color:'#fff',
            padding:'.45rem .8rem',
            fontSize:'.55rem',
            letterSpacing:'.6px',
            cursor:'pointer',
            textTransform:'uppercase',
            fontWeight:600
          }}
        >{m}</button>
      ))}
    </div>
  );
}