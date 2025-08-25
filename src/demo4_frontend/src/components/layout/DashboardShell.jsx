import React from 'react';
import Sidebar from './Sidebar';
import { useAuth } from '../auth/AuthContext';
import ThemeToggle from '../ui/ThemeToggle';

export default function DashboardShell({ children }) {
  const { logout, principal, role } = useAuth();
  return (
    <div className="layout">
      <Sidebar />
      <main className="main-area">
        <header style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'0.3rem' }}>
          <div style={{ fontSize:'.7rem', opacity:.7 }}>
            {principal && `Principal: ${principal.slice(0,12)}… • Role: ${role}`}
          </div>
          <div style={{ display:'flex', gap:'.6rem', alignItems:'center' }}>
            <ThemeToggle />
            <button className="btn btn-outline" onClick={logout} style={{ padding:'.55rem 1rem', fontSize:'.7rem' }}>Logout</button>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}