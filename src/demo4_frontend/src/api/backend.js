import { HttpAgent, Actor } from '@dfinity/agent';
import canisters from '../../../../.dfx/local/canisters' assert { type: 'json' };

const network = import.meta.env.VITE_DFX_NETWORK || 'local';
const backendCanisterId = canisters.backend?.[network];

const idlFactory = ({ IDL }) => {
  const Role = IDL.Variant({ Borrower: IDL.Null, Lender: IDL.Null, Admin: IDL.Null });
  const LoanStatus = IDL.Variant({
    PendingFunding: IDL.Null, Active: IDL.Null, Repaid: IDL.Null, Liquidated: IDL.Null, Cancelled: IDL.Null
  });
  const RiskBand = IDL.Variant({ Green: IDL.Null, Orange: IDL.Null, Red: IDL.Null });
  const Theme = IDL.Variant({ Light: IDL.Null, Dark: IDL.Null, Neon: IDL.Null });
  const NotificationPrefs = IDL.Record({ alerts_enabled: IDL.Bool, health_threshold_bps: IDL.Nat32 });
  const UserProfile = IDL.Record({
    principal: IDL.Principal,
    role: Role,
    plug_principal: IDL.Opt(IDL.Principal),
    created_at_ns: IDL.Nat64,
    last_login_ns: IDL.Nat64,
    notif_prefs: NotificationPrefs,
    theme: Theme
  });
  const InvestmentShare = IDL.Record({
    lender: IDL.Principal,
    amount_e8s: IDL.Nat,
    invested_at_ns: IDL.Nat64
  });
  const Loan = IDL.Record({
    loan_id: IDL.Nat64,
    borrower: IDL.Principal,
    amount_e8s: IDL.Nat,
    collateral_symbol: IDL.Text,
    collateral_amount_e8s: IDL.Nat,
    collateral_value_e8s_snapshot: IDL.Nat,
    interest_rate_bps: IDL.Nat32,
    duration_days: IDL.Nat32,
    created_at_ns: IDL.Nat64,
    due_at_ns: IDL.Nat64,
    status: LoanStatus,
    total_invested_e8s: IDL.Nat,
    total_repaid_e8s: IDL.Nat,
    lenders: IDL.Vec(InvestmentShare),
    last_health_check_ns: IDL.Nat64
  });
  const CollateralPrice = IDL.Record({
    symbol: IDL.Text,
    price_e8s: IDL.Nat,
    updated_at_ns: IDL.Nat64
  });
  const LoanHealthView = IDL.Record({
    loan_id: IDL.Nat64,
    ltv_bps: IDL.Nat32,
    risk_band: RiskBand,
    liquidation_threshold_bps: IDL.Nat32,
    time_remaining_ns: IDL.Int,
    status: LoanStatus
  });
  const PlatformStats = IDL.Record({
    total_loans: IDL.Nat64,
    active_loans: IDL.Nat64,
    total_invested_e8s: IDL.Nat,
    total_borrowed_e8s: IDL.Nat,
    total_users: IDL.Nat64
  });
  const ResultProfile = IDL.Variant({ Ok: UserProfile, Err: IDL.Text });
  const ResultLoan = IDL.Variant({ Ok: Loan, Err: IDL.Text });
  const ResultPrice = IDL.Variant({ Ok: CollateralPrice, Err: IDL.Text });
  const ResultHealth = IDL.Variant({ Ok: LoanHealthView, Err: IDL.Text });

  return IDL.Service({
    register: IDL.Func([Role], [UserProfile], []),
    get_profile: IDL.Func([], [IDL.Opt(UserProfile)], ['query']),
    set_theme: IDL.Func([Theme], [ResultProfile], []),
    apply_loan: IDL.Func(
      [IDL.Nat, IDL.Text, IDL.Nat, IDL.Nat32, IDL.Opt(IDL.Nat32)],
      [ResultLoan],
      []
    ),
    list_open_loans: IDL.Func([], [IDL.Vec(Loan)], ['query']),
    get_loan: IDL.Func([IDL.Nat64], [IDL.Opt(Loan)], ['query']),
    list_borrower_loans: IDL.Func([IDL.Opt(IDL.Principal)], [IDL.Vec(Loan)], ['query']),
    loan_health: IDL.Func([IDL.Nat64], [IDL.Opt(LoanHealthView)], ['query']),
    invest: IDL.Func([IDL.Nat64, IDL.Nat], [ResultLoan], []),
    repay: IDL.Func([IDL.Nat64, IDL.Nat], [ResultLoan], []),
    update_price: IDL.Func([IDL.Text, IDL.Nat], [ResultPrice], []),
    list_prices: IDL.Func([], [IDL.Vec(CollateralPrice)], ['query']),
    platform_overview: IDL.Func([], [PlatformStats], ['query']),
    run_health_check: IDL.Func([IDL.Nat64], [ResultHealth], []),
    link_plug: IDL.Func([IDL.Principal], [ResultProfile], [])
  });
};

let actorCache;
export async function getActor() {
  if (actorCache) return actorCache;
  const agent = new HttpAgent({
    host: network === 'ic' ? 'https://ic0.app' : 'http://127.0.0.1:4943'
  });
  if (network === 'local') {
    try { await agent.fetchRootKey(); } catch(e) { console.warn(e); }
  }
  actorCache = Actor.createActor(idlFactory, { agent, canisterId: backendCanisterId });
  return actorCache;
}

// High-level wrappers
export async function register(role) {
  const a = await getActor();
  return a.register({ [role]: null });
}
export async function fetchProfile() {
  const a = await getActor();
  const [p] = await a.get_profile();
  return p || null;
}
export async function applyLoan(payload) {
  const a = await getActor();
  const res = await a.apply_loan(
    payload.amount_e8s,
    payload.collateral_symbol,
    payload.collateral_amount_e8s,
    payload.duration_days,
    payload.interest_rate_bps ? [payload.interest_rate_bps] : []
  );
  return res;
}
export async function listOpenLoans() {
  const a = await getActor();
  return a.list_open_loans();
}
export async function listBorrowerLoans(p) {
  const a = await getActor();
  return a.list_borrower_loans(p ? [p] : [null]);
}
export async function invest(loan_id, amt) {
  const a = await getActor();
  return a.invest(loan_id, amt);
}
export async function getLoanHealth(id) {
  const a = await getActor();
  return a.loan_health(id);
}
export async function repay(loan_id, amt) {
  const a = await getActor();
  return a.repay(loan_id, amt);
}
export async function updatePrice(symbol, price) {
  const a = await getActor();
  return a.update_price(symbol, price);
}
export async function platformOverview() {
  const a = await getActor();
  return a.platform_overview();
}