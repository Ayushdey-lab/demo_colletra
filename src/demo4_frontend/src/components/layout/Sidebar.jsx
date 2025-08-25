import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const navByRole = {
  Borrower: [
    { to: '/borrower/dashboard', label: 'Dashboard' },
    { to: '/borrower/apply', label: 'Apply' },
    { to: '/borrower/health', label: 'Health' },
    { to: '/profile', label: 'Profile' }
  ],
  Lender: [
    { to: '/lender/dashboard', label: 'Dashboard' },
    { to: '/profile', label: 'Profile' }
  ],
  Admin: [
    { to: '/admin/dashboard', label: 'Dashboard' },
    { to: '/profile', label: 'Profile' }
  ]
};

export default function Sidebar() {
  const { role } = useAuth();
  const nav = role ? navByRole[role] : [];

  return (
    <aside className="sidebar">
      <div style={{
        fontWeight:700,
        fontSize:'1rem',
        background:'var(--gradientPrimary)',
        WebkitBackgroundClip:'text',
        color:'transparent'
      }}>Blockseblock</div>
      <div style={{ display:'flex', flexDirection:'column', gap:'.25rem', marginTop:'1rem' }}>
        {nav.map(item => (
          <NavLink key={item.to} to={item.to} className={({isActive}) => 'nav-item' + (isActive ? ' active':'')}>
            {item.label}
          </NavLink>
        ))}
      </div>
    </aside>
  );
}