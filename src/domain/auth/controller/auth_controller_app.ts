import { Request, Response } from "express";
import { AuthService } from "../service/auth_service";
import { IlogoutControllerRequest, ISendOtp, IVerifyOtp } from "../interface/auth_interface_app";
import { IVerifyReferralCodeRequest } from "../interface/auth_interface";

export class AppAuthController {
    private _authService = new AuthService();

    constructor() {}

    initLog() {
        global.logs.logObj.file_name = "V1-AuthController";
        global.logs.logObj.application = global.path.dirname(__filename) + global.path.basename(__filename);
    }

    /**
     * 
     * @Developer: Anjali Show
     * @Date: 19-04-2024
     * @Function: SEND OTP
     */
    public sendOtpController = async (request: Request, response: Response) => {
        this.initLog();
        const apiname_with_trace_id: string = 'sendOtpController' + global.Helpers.getTraceID(request.body);
        try {
            const param: ISendOtp = {
                phone: request.body.phone,
                client_secret: request.body.client_secret
            };

            const serviceResponse = await this._authService.sendOtpService(param);
            global.logs.writelog(apiname_with_trace_id, ["serviceResponse:", serviceResponse]);

            if (serviceResponse.status) {
                global.Helpers.successStatusBuild(response, serviceResponse.data_sets as object, serviceResponse.status_message as string)
            } else {
                global.Helpers.badRequestStatusBuild(response, serviceResponse.status_message);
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
     * @Function: RESEND OTP
     */
    public resendOtpController = async (request: Request, response: Response) => {
        this.initLog();
        const apiname_with_trace_id: string = 'sendOtpController' + global.Helpers.getTraceID(request.body);
        try {
            const param: ISendOtp = {
                phone: request.body.phone,
                client_secret: request.body.client_secret
            };

            const serviceResponse = await this._authService.resendOtpService(param);
            global.logs.writelog(apiname_with_trace_id, ["serviceResponse:", serviceResponse]);

            if (serviceResponse.status) {
                global.Helpers.successStatusBuild(response, serviceResponse.data_sets as object, serviceResponse.status_message as string)
            } else {
                global.Helpers.badRequestStatusBuild(response, serviceResponse.status_message);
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
     * @Function: SEND OTP
     */
    public verifyOtpController = async (request: Request, response: Response) => {
        this.initLog();
        const apiname_with_trace_id: string = 'verifyOtpController' + global.Helpers.getTraceID(request.body);
        try {
            const param: IVerifyOtp = {
                auth_user_id: request.body.auth_user_id,
                phone: request.body.phone,
                otp: request.body.otp,
                opt_for:"RL",
                device_os_type: request.body.device_os_type,
                client_secret: request.body.client_secret,
                api_version: request.body.api_version,
                app_version: request.body.app_version,
                device_uid: request.body.device_uid,
                device_token: request.body.device_token,
                device_name: request.body.device_name,
                device_model: request.body.device_model,
                device_version: request.body.device_version,
            };

            const serviceResponse = await this._authService.verifyOtpService(param);
            global.logs.writelog(apiname_with_trace_id, ["serviceResponse:", serviceResponse]);

            if (serviceResponse.status) {
                global.Helpers.successStatusBuild(response, serviceResponse.data_sets as object, serviceResponse.status_message as string)
            } else {
                global.Helpers.badRequestStatusBuild(response, serviceResponse.status_message);
            }

        } catch (error: any) {
            global.logs.writelog(apiname_with_trace_id, error, 'ERROR');
            global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
        }
    }

    /**
     * 
     * @Developer: Sougata Bauri
     * @Date: 03-10-2025
     * @Function: logout Controller
     */
    public logoutController = async (request: Request, response: Response) => {
        this.initLog();
        const apiname_with_trace_id: string = 'logoutController' + global.Helpers.getTraceID(request.body);
        try {
            const param: IlogoutControllerRequest = {
                device_uid:request.body.device_uid,
                logged_in_user_id: global.Helpers.decryptId(request.body.loginDetails.verifiedData.param.user_id)
            };

            const serviceResponse = await this._authService.logoutService(param);
            global.logs.writelog(apiname_with_trace_id, ["serviceResponse:", serviceResponse]);

            if (serviceResponse.status) {
                global.Helpers.successStatusBuild(response, serviceResponse.data_sets as object, serviceResponse.status_message as string)
            } else {
                global.Helpers.badRequestStatusBuild(response, serviceResponse.status_message);
            }

        } catch (error: any) {
            global.logs.writelog(apiname_with_trace_id, error, 'ERROR');
            global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
        }
    }
}
