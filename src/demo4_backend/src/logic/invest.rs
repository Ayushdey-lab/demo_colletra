use crate::{
    auth::require_role,
    errors::{err, AppResult, ErrorCode},
    state::LOANS,
    types::{InvestmentShare, Loan, LoanStatus, Role},
};
use ic_cdk::api::time;

pub fn invest(loan_id: u64, amount_e8s: u128) -> AppResult<Loan> {
    let lender = require_role(Role::Lender)?;
    if amount_e8s == 0 {
        return Err(err(ErrorCode::Validation, "Investment must be > 0"));
    }
    LOANS.with(|l| {
        let mut map = l.borrow_mut();
        let loan = map.get_mut(&loan_id).ok_or_else(|| err(ErrorCode::NotFound, "Loan not found"))?;
        if loan.status != LoanStatus::PendingFunding {
            return Err(err(ErrorCode::FundingClosed, "Loan not accepting funds"));
        }
        loan.total_invested_e8s = loan.total_invested_e8s.saturating_add(amount_e8s);
        loan.lenders.push(InvestmentShare {
            lender: lender.principal,
            amount_e8s,
            invested_at_ns: time(),
        });
        if loan.total_invested_e8s >= loan.amount_e8s {
            loan.status = LoanStatus::Active;
        }
        Ok(loan.clone())
    })
}

pub fn repay(loan_id: u64, amount_e8s: u128, accrued_fn: impl Fn(&Loan, u64) -> u128) -> AppResult<Loan> {
    use ic_cdk::api::time;
    let borrower = crate::auth::require_role(Role::Borrower)?;
    if amount_e8s == 0 {
        return Err(err(ErrorCode::Validation, "Repay amount must be > 0"));
    }
    LOANS.with(|l| {
        let mut map = l.borrow_mut();
        let loan = map.get_mut(&loan_id).ok_or_else(|| err(ErrorCode::NotFound, "Loan not found"))?;
        if loan.borrower != borrower.principal {
            return Err(err(ErrorCode::Unauthorized, "Not loan owner"));
        }
        if loan.status != LoanStatus::Active {
            return Err(err(ErrorCode::Validation, "Loan not active"));
        }
        loan.total_repaid_e8s = loan.total_repaid_e8s.saturating_add(amount_e8s);
        let accrued = accrued_fn(loan, time());
        let payoff_target = loan.amount_e8s.saturating_add(accrued);
        if loan.total_repaid_e8s >= payoff_target {
            loan.status = LoanStatus::Repaid;
        }
        Ok(loan.clone())
    })
}