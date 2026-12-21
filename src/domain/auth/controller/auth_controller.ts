import { Request, Response } from "express";
import { AuthService } from "../service/auth_service";
import { IchangePasswordRequest, IemailRequest, IGenerateAuthcodeRequest, IGenerateToken, IRegenerateAuthTokenRequest, IResetPasswordReq, IVerifyOTpRequest } from "../interface/auth_interface";

export class AuthController {
    private _authService = new AuthService();

    constructor() {}

    initLog() {
        global.logs.logObj.file_name = "V1-AuthController";
        global.logs.logObj.application = global.path.dirname(__filename) + global.path.basename(__filename);
    }

    /**
     * 
     * @Developer: Anjali Show
     * @Date: 17-04-2024
     * @Function: User Login
     */
    public login = async (request: Request, response: Response) => {
        const apiname_with_trace_id: string = 'generateAuthCode' + global.Helpers.getTraceID(request.body);
        try {
            const param: IGenerateAuthcodeRequest = {
                auth_user_id:request.body.auth_user_id,
                email: request.body.email,
                password: request.body.password,
                client_secret: request.body.client_secret,
                device_os_type:request.body.device_os_type,
                api_version: request.body.api_version,
                app_version: request.body.app_version,
                device_uid: request.body.device_uid,
                device_token: request.body.device_token,
                device_name: request.body.device_name,
                device_model: request.body.device_model,
                device_version: request.body.device_version,
                browser_id: request.body.browser_id,
                browser_version: request.body.browser_version,
                session_id: request.body.session_id,
                browser_name: request.body.browser_name,
            }
            const retDataVal = await this._authService.loginService(param);
            if (retDataVal.status) {
                global.Helpers.successStatusBuild(response, retDataVal.data_sets as object, retDataVal.status_message as string)
            } else {
                global.Helpers.badRequestStatusBuild(response, retDataVal.status_message);
            }

        } catch (error: any) {
            global.logs.writelog(apiname_with_trace_id, error, 'ERROR');
            global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
        }
    }

    /**
     * 
     * @Developer: Anjali Show
     * @Date: 19-04-2024
     * @Function: TOKEN GENERATE AFTER LOGIN
     */
    public generateAuthToken = async (request: Request, response: Response) => {
        const apiname_with_trace_id: string = 'generateAuthTokenController' + global.Helpers.getTraceID(request.body);
        try {
            const param: IGenerateToken = {
                authorization_code: request.body.authorization_code,
            };
            let retDataVal = await this._authService.generateTokenService(param);
            if (retDataVal.status) {
                global.Helpers.successStatusBuild(response, retDataVal.data_sets as object, retDataVal.status_message as string)
            } else {
                global.Helpers.badRequestStatusBuild(response, retDataVal.status_message);
            }

        } catch (error: any) {
            global.logs.writelog(apiname_with_trace_id, error, 'ERROR');
            global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
        }
    }

    /**
     * 
     * @Developer: Anjali Show
     * @Date: 19-04-2024
     * @Function: REGENARATE TOKEN
     */
    public regenerateToken = async (request: Request, response: Response) => {
        const apiname_with_trace_id: string = 'regenerateTokenTokenController' + global.Helpers.getTraceID(request.body);
        try {
            let param: IRegenerateAuthTokenRequest = {
                refresh_token: request.body.refresh_token,
                token_params: request.body.refToken_loginDetails
            }
            let retDataVal = await this._authService.regenerateTokenService(param);
            if (retDataVal.status) {
                global.Helpers.successStatusBuild(response, retDataVal.data_sets as object, retDataVal.status_message as string)
            } else {
                global.Helpers.badRequestStatusBuild(response, retDataVal.status_message);
            }

        } catch (error: any) {
            global.logs.writelog(apiname_with_trace_id, error, 'ERROR');
            global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
        }
    }

    /**
     * 
     * @Developer: Sougata Bauri
     * @Date: 29-08-25
     * @Function: Change Password
     */
    public changePassword = async (request: Request, response: Response) => {
        const apiname_with_trace_id: string = 'changePassword Controller' + global.Helpers.getTraceID(request.body);
        try {
            let param: IchangePasswordRequest = {
                old_password:request.body.old_password,
                new_password:request.body.new_password,
                confirm_password:request.body.confirm_password,
                logged_in_user_id :global.Helpers.decryptId(request.body.loginDetails.verifiedData.param.user_id)
            }
            let retDataVal = await this._authService.changePasswordService(param);
            if (retDataVal.status) {
                global.Helpers.successStatusBuild(response, retDataVal.data_sets as object, retDataVal.status_message as string)
            } else {
                global.Helpers.badRequestStatusBuild(response, retDataVal.status_message);
            }

        } catch (error: any) {
            global.logs.writelog(apiname_with_trace_id, error, 'ERROR');
            global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
        }
    }

    /**
     * 
     * @Developer: Sougata Bauri
     * @Date: 15-09-25
     * @Function: Change Password
     */
    public sendEmailForOtp = async (request: Request, response: Response) => {
        const apiname_with_trace_id: string = 'sendEmailForOtp Controller' + global.Helpers.getTraceID(request.body);
        try {
            let param: IemailRequest = {
                email: request.body.email
            }
            let retDataVal = await this._authService.sendEmailForOtpService(param);
            if (retDataVal.status) {
                global.Helpers.successStatusBuild(response, retDataVal.data_sets as object, retDataVal.status_message as string)
            } else {
                global.Helpers.badRequestStatusBuild(response, retDataVal.status_message);
            }

        } catch (error: any) {
            global.logs.writelog(apiname_with_trace_id, error, 'ERROR');
            global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
        }
    }

    /**
     * 
     * @Developer: Sougata Bauri
     * @Date: 15-08-25
     * @Function: Verify Otp
     */
    public verifyOtpFromEmail = async (request: Request, response: Response) => {
        const apiname_with_trace_id: string = 'verifyOtpFromEmail Controller' + global.Helpers.getTraceID(request.body);
        try {
            let param: IVerifyOTpRequest = {
                email: request.body.email,
                otp : request.body.otp
            }
            let retDataVal = await this._authService.verifyOtpFromEmailService(param);
            if (retDataVal.status) {
                global.Helpers.successStatusBuild(response, retDataVal.data_sets as object, retDataVal.status_message as string)
            } else {
                global.Helpers.badRequestStatusBuild(response, retDataVal.status_message);
            }

        } catch (error: any) {
            global.logs.writelog(apiname_with_trace_id, error, 'ERROR');
            global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
        }
    }
    
    /**
     * 
     * @Developer: Sougata Bauri
     * @Date: 15-08-25
     * @Function: Reset Password
     */
    public resetPassword = async (request: Request, response: Response) => {
        const apiname_with_trace_id: string = 'resetPassword Controller' + global.Helpers.getTraceID(request.body);
        try {
            let param: IResetPasswordReq = {
                email: request.body.email,
                new_password: request.body.new_password,
                confirm_password: request.body.confirm_password
            }
            let retDataVal = await this._authService.resetPasswordService(param);
            if (retDataVal.status) {
                global.Helpers.successStatusBuild(response, retDataVal.data_sets as object, retDataVal.status_message as string)
            } else {
                global.Helpers.badRequestStatusBuild(response, retDataVal.status_message);
            }

        } catch (error: any) {
            global.logs.writelog(apiname_with_trace_id, error, 'ERROR');
            global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
        }
    }

    /**
     * 
     * @Developer: Sougata Bauri
     * @Date: 15-08-25
     * @Function: Reset Password
     */
    public resendOtp = async (request: Request, response: Response) => {
        const apiname_with_trace_id: string = 'resendOtp Controller' + global.Helpers.getTraceID(request.body);
        try {
            let param: IemailRequest = {
                email: request.body.email,
            }
            let retDataVal = await this._authService.resendEmailForOtpService(param);
            if (retDataVal.status) {
                global.Helpers.successStatusBuild(response, retDataVal.data_sets as object, retDataVal.status_message as string)
            } else {
                global.Helpers.badRequestStatusBuild(response, retDataVal.status_message);
            }

        } catch (error: any) {
            global.logs.writelog(apiname_with_trace_id, error, 'ERROR');
            global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
        }
    }

}
