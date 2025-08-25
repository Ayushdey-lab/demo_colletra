import React, { createContext, useContext, useState, useEffect } from 'react';
import { register, fetchProfile } from '../../api/backend';

/*
Auth flow (MVP):
1. User clicks connect (Internet Identity or Plug) – currently mocked principal strings.
2. User picks a role -> register(role) on backend (creates profile).
3. Profile stored in context.
Replace mocks with @dfinity/auth-client & real Plug integration later.
*/

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [principal, setPrincipal] = useState(null);
  const [role, setRole] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);

  async function syncProfile() {
    if (!principal) return;
    const prof = await fetchProfile();
    if (prof) {
      setProfile(prof);
      // Extract active role variant key
      const roleKey = Object.keys(prof.role)[0];
      setRole(roleKey);
    }
  }

  useEffect(() => { syncProfile(); }, [principal]);

  function mockConnectInternetIdentity() {
    setPrincipal('aaaa-ii-mock-' + Math.random().toString(36).slice(2,8));
  }
  function mockConnectPlug() {
    setPrincipal('aaaa-plug-mock-' + Math.random().toString(36).slice(2,8));
  }

  async function chooseRole(r) {
    setLoading(true);
    try {
      const prof = await register(r);
      setProfile(prof);
      setRole(r);
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    setPrincipal(null);
    setRole(null);
    setProfile(null);
  }

  const value = {
    principal, role, profile,
    connectII: mockConnectInternetIdentity,
    connectPlug: mockConnectPlug,
    chooseRole,
    logout,
    loading
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}