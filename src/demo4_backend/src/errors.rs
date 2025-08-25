use candid::CandidType;
use serde::Deserialize;

#[derive(Debug, CandidType, Deserialize)]
pub enum ErrorCode {
    NotRegistered,
    Unauthorized,
    WrongRole,
    Validation,
    NotFound,
    AlreadyExists,
    FundingClosed,
    Arithmetic,
    PriceMissing,
    Liquidated,
    Internal,
}

#[derive(Debug, CandidType, Deserialize)]
pub struct AppError {
    pub code: ErrorCode,
    pub message: String,
}

impl AppError {
    pub fn new(code: ErrorCode, msg: impl Into<String>) -> Self {
        Self { code, message: msg.into() }
    }
}

pub type AppResult<T> = Result<T, AppError>;

pub fn err(code: ErrorCode, msg: impl Into<String>) -> AppError {
    AppError::new(code, msg)
}

#[macro_export]
macro_rules! bail {
    ($code:expr, $msg:expr) => { return Err($crate::errors::AppError::new($code, $msg)) };
}

#[macro_export]
macro_rules! ensure {
    ($cond:expr, $code:expr, $msg:expr) => {
        if !($cond) {
            return Err($crate::errors::AppError::new($code, $msg));
        }
    };
}