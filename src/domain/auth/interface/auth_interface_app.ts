


export interface ISendOtp {
    phone: string,
    client_secret: string
}
export interface IVerifyOtp {
    auth_user_id: number,
    phone: string,
    otp: number,
    opt_for:String
    api_version: string;
    client_secret: string;
    device_os_type: number;
    app_version?: string;
    device_uid?: string;
    device_token?: string;
    device_name?: string;
    device_model?: string;
    device_version?: string;

}
export interface IlogoutControllerRequest {
    device_uid: string
    logged_in_user_id?:string
}