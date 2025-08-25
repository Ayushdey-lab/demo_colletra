mod errors;
mod types;
mod state;
mod auth;
mod logic {
    pub mod loan;
    pub mod invest;
    pub mod health;
}
mod events;

use auth::*;
use errors::{AppResult};
use types::*;
use state::{LOANS, PROFILES, PRICES};
use logic::{loan as loan_logic, invest as invest_logic, health as health_logic};
use events::{EventKind, push as push_event};

use candid::Principal;
use ic_cdk::{query, update};
use ic_cdk::api::time;

// ---------------- Queries ----------------
#[query]
fn get_profile() -> Option<UserProfile> {
    auth::get_profile(auth::caller())
}

#[query]
fn list_open_loans() -> Vec<Loan> {
    LOANS.with(|l| {
        l.borrow().values().filter(|ln| {
            matches!(ln.status, LoanStatus::PendingFunding | LoanStatus::Active)
        }).cloned().collect()
    })
}

#[query]
fn get_loan(loan_id: u64) -> Option<Loan> { loan_logic::get_loan(loan_id) }

#[query]
fn list_borrower_loans(p: Option<Principal>) -> Vec<Loan> {
    loan_logic::list_borrower_loans(p)
}

#[query]
fn loan_health(loan_id: u64) -> Option<LoanHealthView> {
    health_logic::loan_health(loan_id)
}

#[query]
fn list_prices() -> Vec<CollateralPrice> {
    PRICES.with(|p| p.borrow().values().cloned().collect())
}

#[query]
fn platform_overview() -> PlatformStats {
    let (total_loans, active_loans, total_inv, total_borrow) = LOANS.with(|l| {
        let mut invested = 0u128;
        let mut borrowed = 0u128;
        let mut active = 0u64;
        for ln in l.borrow().values() {
            if ln.status == LoanStatus::Active {
                active += 1;
                invested = invested.saturating_add(ln.total_invested_e8s);
                borrowed = borrowed.saturating_add(ln.amount_e8s);
            }
        }
        (l.borrow().len() as u64, active, invested, borrowed)
    });
    let total_users = PROFILES.with(|p| p.borrow().len() as u64);
    PlatformStats {
        total_loans,
        active_loans,
        total_invested_e8s: total_inv,
        total_borrowed_e8s: total_borrow,
        total_users
    }
}

#[query]
fn recent_events(limit: u32) -> Vec<events::EventRecord> {
    events::list_recent(limit as usize)
}

// ---------------- Updates ----------------
#[update]
fn register(role: Role) -> UserProfile {
    let prof = auth::register(role.clone());
    push_event(EventKind::UserRegistered { role });
    prof
}

#[update]
fn set_theme(theme: Theme) -> ResultWrapper<UserProfile> {
    let c = auth::caller();
    let res: AppResult<UserProfile> = PROFILES.with(|p| {
        let mut map = p.borrow_mut();
        let prof = map.get_mut(&c).ok_or_else(|| errors::err(errors::ErrorCode::NotRegistered, "Not registered"))?;
        prof.theme = theme;
        Ok(prof.clone())
    });
    res.into()
}

#[update]
fn apply_loan(
    amount_e8s: u128,
    collateral_symbol: String,
    collateral_amount_e8s: u128,
    duration_days: u32,
    interest_rate_bps: Option<u32>
) -> ResultWrapper<Loan> {
    let res = loan_logic::apply_loan(
        amount_e8s, collateral_symbol.clone(), collateral_amount_e8s, duration_days, interest_rate_bps
    ).map(|ln| {
        push_event(EventKind::LoanApplied { loan_id: ln.loan_id });
        ln
    });
    res.into()
}

#[update]
fn invest(loan_id: u64, amount_e8s: u128) -> ResultWrapper<Loan> {
    let res = invest_logic::invest(loan_id, amount_e8s).map(|ln| {
        push_event(EventKind::LoanFunded { loan_id: ln.loan_id, amount_e8s });
        if ln.status == LoanStatus::Active {
            push_event(EventKind::LoanActivated { loan_id: ln.loan_id });
        }
        ln
    });
    res.into()
}

#[update]
fn repay(loan_id: u64, amount_e8s: u128) -> ResultWrapper<Loan> {
    let res = invest_logic::repay(loan_id, amount_e8s, health_logic::accrued_interest_e8s)
        .map(|ln| {
            if ln.status == LoanStatus::Repaid {
                push_event(EventKind::LoanRepaid { loan_id: ln.loan_id });
            }
            ln
        });
    res.into()
}

#[update]
fn update_price(symbol: String, price_e8s: u128) -> ResultWrapper<CollateralPrice> {
    let res = (|| {
        auth::require_admin()?;
        if price_e8s == 0 {
            return Err(errors::err(errors::ErrorCode::Validation, "Price must > 0"));
        }
        let now = time();
        let cp = CollateralPrice { symbol: symbol.clone(), price_e8s, updated_at_ns: now };
        PRICES.with(|p| { p.borrow_mut().insert(symbol.clone(), cp.clone()); });
        push_event(EventKind::PriceUpdated { symbol });
        Ok(cp)
    })();
    res.into()
}

#[update]
fn run_health_check(loan_id: u64) -> ResultWrapper<LoanHealthView> {
    let res = (|| {
        auth::require_admin()?;
        let view = health_logic::run_health_check(loan_id)?;
        if matches!(view.status, LoanStatus::Liquidated) {
            push_event(EventKind::LoanLiquidated { loan_id: view.loan_id });
        }
        Ok(view)
    })();
    res.into()
}

// -------------- Upgrade Snapshots --------------
#[derive(candid::CandidType, serde::Deserialize, serde::Serialize)]
struct StableData {
    profiles: Vec<UserProfile>,
    loans: Vec<Loan>,
    prices: Vec<CollateralPrice>,
    next_id: u64,
    events: Vec<events::EventRecord>
}

#[ic_cdk::pre_upgrade]
fn pre_upgrade() {
    let data = StableData {
        profiles: PROFILES.with(|p| p.borrow().values().cloned().collect()),
        loans: LOANS.with(|l| l.borrow().values().cloned().collect()),
        prices: PRICES.with(|p| p.borrow().values().cloned().collect()),
        next_id: state::LOAN_ID_COUNTER.with(|c| *c.borrow()),
        events: recent_events(5_000) // cap
    };
    ic_cdk::storage::stable_save((data,)).expect("stable_save failed");
}

#[ic_cdk::post_upgrade]
fn post_upgrade() {
    if let Ok((data,)) = ic_cdk::storage::stable_restore::<(StableData,)>() {
        PROFILES.with(|p| {
            let mut map = p.borrow_mut();
            for pr in data.profiles { map.insert(pr.principal, pr); }
        });
        LOANS.with(|l| {
            let mut map = l.borrow_mut();
            for ln in data.loans { map.insert(ln.loan_id, ln); }
        });
        PRICES.with(|p| {
            let mut map = p.borrow_mut();
            for pr in data.prices { map.insert(pr.symbol.clone(), pr); }
        });
        state::LOAN_ID_COUNTER.with(|c| *c.borrow_mut() = data.next_id);
        // events currently not restored into ring (simple)
    }
}

// -------------- Candid Export --------------
candid::export_service!();
#[query(name="__get_candid_interface_tmp_hack")]
fn export_candid() -> String { __export_service() }