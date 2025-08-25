import React, { useEffect, useState } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import { platformOverview, updatePrice, listPrices, run_health_check } from '../../api/backend';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [prices, setPrices] = useState([]);
  const [symbol, setSymbol] = useState('ICP');
  const [price, setPrice] = useState('5');

  async function load() {
    setStats(await platformOverview());
    setPrices(await listPrices());
  }
  useEffect(()=>{ load(); },[]);

  async function savePrice(e) {
    e.preventDefault();
    const p = BigInt(Math.floor(parseFloat(price)*1e8));
    await updatePrice(symbol, p);
    setPrice('');
    await load();
  }

  return (
    <DashboardShell>
      <h1 style={{ margin:'0 0 .8rem' }}>Admin Dashboard</h1>
      <div className="grid" style={{ gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))' }}>
        <div className="stat-card">
          <small>Total Loans</small>
          <div style={{ fontSize:'2rem', fontWeight:600 }}>{stats? Number(stats.total_loans):'...'}</div>
          <div style={{ fontSize:'.65rem', opacity:.7 }}>All time</div>
        </div>
        <div className="stat-card" style={{ background:'linear-gradient(140deg,#00F5FF,#9D4DFF)' }}>
          <small>Active Loans</small>
          <div style={{ fontSize:'2rem', fontWeight:600 }}>{stats? Number(stats.active_loans):'...'}</div>
          <div style={{ fontSize:'.75rem' }}>Live portfolio</div>
        </div>
        <div className="stat-card" style={{ background:'linear-gradient(140deg,#FF38FF,#9D4DFF)' }}>
          <small>Users</small>
          <div style={{ fontSize:'2rem', fontWeight:600 }}>{stats? Number(stats.total_users):'...'}</div>
          <div style={{ fontSize:'.75rem' }}>Registered</div>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns:'1fr 1fr', gap:'1.2rem' }}>
        <div className="card">
          <h3 style={{ marginTop:0 }}>Collateral Prices</h3>
          <table className="table" style={{ marginTop:'.6rem' }}>
            <thead><tr><th>Symbol</th><th>Price</th><th>Updated</th></tr></thead>
            <tbody>
              {prices.map(p=>(
                <tr key={p.symbol}>
                  <td>{p.symbol}</td>
                  <td>{Number(p.price_e8s)/1e8}</td>
                  <td>{new Date(Number(p.updated_at_ns)/1e6).toLocaleTimeString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <form onSubmit={savePrice} style={{ marginTop:'1rem', display:'flex', gap:'.5rem' }}>
            <input className="input" placeholder="Symbol" value={symbol} onChange={e=>setSymbol(e.target.value.toUpperCase())} style={{ maxWidth:120 }} />
            <input className="input" placeholder="Price" value={price} onChange={e=>setPrice(e.target.value)} style={{ maxWidth:120 }} />
            <button className="btn" style={{ fontSize:'.7rem' }}>Save</button>
          </form>
        </div>
        <div className="card">
            <h3 style={{ marginTop:0 }}>Health Checks</h3>
            <p style={{ fontSize:'.7rem', opacity:.7 }}>Enter loan id to force health evaluation (updates status on liquidation threshold).</p>
            {/* Minimal interactive area left for later enhancement */}
            <div style={{ fontSize:'.65rem', opacity:.5 }}>Integrate run_health_check UI after enumerating loans.</div>
        </div>
      </div>
    </DashboardShell>
  );
}