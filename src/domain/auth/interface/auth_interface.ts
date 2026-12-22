export interface IGenerateAuthcodeRequest {
    auth_user_id: number;
    email?: string;
    password?: string;
    phone?: string,
    api_version: string;
    client_secret: string;
    device_os_type: number;
    app_version?: string;
    device_uid?: string;
    device_token?: string;
    device_name?: string;
    device_model?: string;
    device_version?: string;
    browser_id?: string;
    browser_version?: string;
    session_id?: string;
    browser_name?: string;
}

export interface IGenerateToken {
    authorization_code: string,
}

export interface IRegenerateAuthTokenRequest {
    refresh_token: string;
    token_params: object
}

export interface IAuthCodeParametersObj {
    id: number | undefined;
    client_id: string;
    client_name: string;
    device_os_type: number
}

export interface IgenerateAuthTokenServiceResponse {
    access_token: string,
    refresh_token: string,
    refresh_token_expire_timestamp: string,
}


export interface Igenerate_token_response{
    error?: boolean,
    message?: string,
    accessToken?: string,
    refreshToken?: string
}

export interface IVerifyReferralCodeRequest {
    referral_code: string;
    logged_in_user_id?: string;
}

export interface IchangePasswordRequest {
    old_password: string;
    new_password: string;
    confirm_password:string
    logged_in_user_id:string
}

export interface IemailRequest {
    email: string
}
export interface IVerifyOTpRequest {
    email: string,
    otp: number
}

export interface IResetPasswordReq {
    email : String,
    new_password: String,
    confirm_password: String
}
// export interface ILoginUser {
//     email: string;
//     password: string;
//     browser_id: string;
//     browser_name: string;
//     browser_version: string;
//     session_id: string;
//     device_os_type: number;
//     client_secret: string;
//     api_version: string;
// }