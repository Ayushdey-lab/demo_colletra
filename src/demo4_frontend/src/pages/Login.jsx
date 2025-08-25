import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../components/auth/AuthContext';

export default function Login() {
  const { connectII, connectPlug, principal, role, chooseRole, loading } = useAuth();
  const nav = useNavigate();

  function goto() {
    if (!role) return;
    if (role === 'Admin') nav('/admin/dashboard');
    else if (role === 'Lender') nav('/lender/dashboard');
    else if (role === 'Borrower') nav('/borrower/dashboard');
  }
  if (role) goto();

  return (
    <div className="neon-hero fade-in">
      <h1 className="neon-title">Blockseblock — <span style={{ fontWeight:300 }}>Defiance</span></h1>
      <div className="card" style={{
        width:'min(90%,780px)', display:'flex', flexDirection:'column', gap:'1.4rem',
        alignItems:'center', textAlign:'center'
      }}>
        <h2 style={{ margin:'0 0 .25rem' }}>Access Transparent DeFi Lending</h2>
        <div className="wrap">
          <button disabled={loading} className="btn" onClick={connectII}>Connect with Internet Identity</button>
          <button disabled={loading} className="btn"
            style={{ '--btn-bg':'linear-gradient(120deg,#FF38FF,#9D4DFF)' }}
            onClick={connectPlug}
          >Connect with Plug Wallet</button>
        </div>
        {principal && !role && (
            <div style={{ display:'flex', flexDirection:'column', gap:'0.9rem', width:'100%', maxWidth:420 }}>
            <div style={{ fontSize:'.8rem', opacity:.7 }}>Register your role (one-time)</div>
            <div className="wrap" style={{ justifyContent:'center' }}>
            {['Borrower','Lender','Admin'].map(r => (
                <button
                key={r}
                className="btn btn-outline"
                style={{ fontSize:'.7rem' }}
                disabled={loading}
                onClick={()=>chooseRole(r)}
                >{r}</button>
            ))}
            </div>
        </div>
        )}
      </div>
      <footer style={{ position:'absolute', bottom:'1rem', fontSize:'.65rem', opacity:.6 }}>
        <a href="https://github.com/" target="_blank" rel="noreferrer">GitHub</a> • Demo
      </footer>
    </div>
  );
}