use candid::{CandidType, Deserialize, Principal};

pub const GREEN_LTV_MAX_BPS: u32 = 6000;
pub const ORANGE_LTV_MAX_BPS: u32 = 8000;
pub const INIT_MAX_LTV_BPS: u32 = 7000;
pub const LIQUIDATION_LTV_BPS: u32 = 8500;
pub const DEFAULT_INTEREST_BPS: u32 = 1200;
pub const SECONDS_PER_DAY: u64 = 86_400;
pub const E8S: u128 = 100_000_000;

#[derive(Clone, Debug, CandidType, Deserialize, PartialEq, Eq)]
pub enum Role { Borrower, Lender, Admin }

#[derive(Clone, Debug, CandidType, Deserialize, PartialEq, Eq)]
pub enum LoanStatus { PendingFunding, Active, Repaid, Liquidated, Cancelled }

#[derive(Clone, Debug, CandidType, Deserialize, PartialEq, Eq)]
pub enum RiskBand { Green, Orange, Red }

#[derive(Clone, Debug, CandidType, Deserialize, PartialEq, Eq)]
pub enum Theme { Light, Dark, Neon }

#[derive(Clone, Debug, CandidType, Deserialize)]
pub struct NotificationPrefs {
    pub alerts_enabled: bool,
    pub health_threshold_bps: u32,
}
impl Default for NotificationPrefs {
    fn default() -> Self {
        Self { alerts_enabled: true, health_threshold_bps: 8000 }
    }
}

#[derive(Clone, Debug, CandidType, Deserialize)]
pub struct UserProfile {
    pub principal: Principal,
    pub role: Role,
    pub plug_principal: Option<Principal>,
    pub created_at_ns: u64,
    pub last_login_ns: u64,
    pub notif_prefs: NotificationPrefs,
    pub theme: Theme,
    pub locked_role: bool, // once true cannot change (after MVP set to true at creation)
}

#[derive(Clone, Debug, CandidType, Deserialize)]
pub struct InvestmentShare {
    pub lender: Principal,
    pub amount_e8s: u128,
    pub invested_at_ns: u64,
}

#[derive(Clone, Debug, CandidType, Deserialize)]
pub struct Loan {
    pub loan_id: u64,
    pub borrower: Principal,
    pub amount_e8s: u128,
    pub collateral_symbol: String,
    pub collateral_amount_e8s: u128,
    pub collateral_value_e8s_snapshot: u128,
    pub interest_rate_bps: u32,
    pub duration_days: u32,
    pub created_at_ns: u64,
    pub due_at_ns: u64,
    pub status: LoanStatus,
    pub total_invested_e8s: u128,
    pub total_repaid_e8s: u128,
    pub lenders: Vec<InvestmentShare>,
    pub last_health_check_ns: u64,
}

#[derive(Clone, Debug, CandidType, Deserialize)]
pub struct CollateralPrice {
    pub symbol: String,
    pub price_e8s: u128,
    pub updated_at_ns: u64,
}

#[derive(Clone, Debug, CandidType, Deserialize)]
pub struct LoanHealthView {
    pub loan_id: u64,
    pub ltv_bps: u32,
    pub risk_band: RiskBand,
    pub liquidation_threshold_bps: u32,
    pub time_remaining_ns: i128,
    pub status: LoanStatus,
}

#[derive(Clone, Debug, CandidType, Deserialize)]
pub struct PlatformStats {
    pub total_loans: u64,
    pub active_loans: u64,
    pub total_invested_e8s: u128,
    pub total_borrowed_e8s: u128,
    pub total_users: u64,
}

#[derive(CandidType, Deserialize)]
pub enum ResultWrapper<T> {
    Ok(T),
    Err(super::errors::AppError),
}

impl<T> From<Result<T, super::errors::AppError>> for ResultWrapper<T> {
    fn from(r: Result<T, super::errors::AppError>) -> Self {
        match r {
            Ok(v) => Self::Ok(v),
            Err(e) => Self::Err(e),
        }
    }
}