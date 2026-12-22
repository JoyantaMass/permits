import { statusBuild } from "./common_interface";
import { validationResult } from "express-validator";
import { Request, Response, NextFunction } from "express";
import multiparty from "multiparty";
import { jWT_helper } from "../helper/jwt_helper";
import * as jwt from 'jsonwebtoken'
import { AuthUserModel } from "../domain/auth/model/model.auth_user_model";
import * as jsonpath from 'jsonpath-plus';
import { AuthUserLoginTokenModel } from "../domain/auth/model/model.auth_user_login_token";

export class common_middleware {
    private _authUserModel = new AuthUserModel();
    private _authUserLoginTokenModel = new AuthUserLoginTokenModel();
    private api_var: {
        'version': string,
        'developer': string
    };
    constructor() {
        this.api_var = {
            'version': process.env.VERSION as string,
            'developer': process.env.API_DEVELOPER as string
        }
    }

    /**
     * @developer : Anjali Show
     * @date : 25-06-2025
     * @description : VALIDATE FORM DATA
    */
    public validateFormData = async (req: Request, res: Response<{}>, next: NextFunction): Promise<void> => {
        let localObj: object = {};
        localObj = req.body;
        let checkMultiparty: number = 0
        if (Object.keys(req.body).length == 0) {
            //ONLY LOGIN DETAILS EXIST
            checkMultiparty = 1;
        }

        if (checkMultiparty == 1) {
            const checkform = (callback: any) => {
                let sendData: { [key: string]: object } = {};
                const form = new multiparty.Form();
                form.parse(req, function (err: object, fields: { [key: string]: any }, files: { [key: string]: any }) {
                    if (typeof (fields) != 'undefined') {
                        if (Object.keys(fields).length > 0) {
                            Object.keys(fields).forEach(function (key: string) {
                                sendData[key] = fields[key][0];
                            });
                        }
                    }
                    else {
                        global.Helpers.notAcceptableStatusBuild(res, 'Content type mismatch');
                        return;
                    }

                    if (typeof (files) != 'undefined') {
                        if (Object.keys(files).length > 0) {
                            Object.keys(files).forEach(function (key: string) {
                                sendData[key] = files[key];
                            });
                        }
                    }
                    else {
                        global.Helpers.notAcceptableStatusBuild(res, 'Content type mismatch');
                        return;
                    }
                    callback(sendData);
                });
            }
            const callbackfun = (sendData: { [key: string]: any }) => {
                req.body = sendData;
                next();
            }
            checkform(callbackfun);
        }
        else {
            next();
        }
    }

    /**
     * @developer : Anjali Show
     * @date : 25-06-2025
     * @description : CHECK FOR ERRORS
    */
    public checkforerrors = async (req: object, res: statusBuild, next: NextFunction): Promise<void> => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            let response_status: { [key: string]: any } = {};
            let response_dataset = {};
            let response_data: { [key: string]: any } = {};
            let errorVal = errors.array();
            response_dataset = errors.array();
            response_status.msg = errorVal[0].msg.toLowerCase();
            response_status.msg = response_status.msg.charAt(0).toUpperCase() + response_status.msg.slice(1);

            response_status.action_status = false;
            response_data.data = response_dataset;
            response_data.status = response_status;
            response_data.publish = this.api_var;

            if (errorVal[0].msg == 'Please update your app.') {
                res.status(401);
            } else {
                res.status(400);
            }
            res.send({ response: response_data });
        } else {
            next();
        }
    }

    /**
     * @developer : Anjali Show
     * @date : 25-06-2025
     * @description : VALIDATE TOKEN
    */
    public validateToken = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        let token = req.headers['authorization'];
        if (token) {
            if (token.startsWith('Bearer ') || token.startsWith('bearer ')) {
                // Remove Bearer from string
                token = token.slice(7, token.length);
            }
            let validToken = new jWT_helper();
            // decode token
            if (token) {
                validToken.verifyToken(token)
                    .then(async (jwtDecres:any) => {
                        req.body.loginDetails = jwtDecres;
                        let isActiveUser:any = await this._authUserModel.findByAnyOne({attributes:['user_status'],where:{auth_user_id:global.Helpers.decryptId(jwtDecres.verifiedData.param.user_id)},raw: true});

                        const checkValidAccessToken: any = await this._authUserLoginTokenModel.countAllByAny({
                            where: { access_token: token }
                        });

                        if (isActiveUser?.user_status == 0 || checkValidAccessToken == 0) {
                            return global.Helpers.unauthorizedStatusBuild(res, 'You have been logged out.');
                        }

                        return next();
                    }).catch(async err => {
                        return global.Helpers.unauthorizedStatusBuild(res, 'You have been logged out.');
                    });
            } else {
                return global.Helpers.unauthorizedStatusBuild(res, 'Token Undefined');
            }
        } else {
            return global.Helpers.unauthorizedStatusBuild(res, 'Unauthorized token');
        }
    };


    /**
     * @developer : Anjali Show
     * @date : 25-06-2025
     * @description : VALIDATE REFRESH TOKEN
    */
    validateRefreshToken = async (req: Request, res: Response, next: NextFunction) => {
        let token = req.body.refresh_token;
        if (token) {
            if (token.startsWith('Bearer ') || token.startsWith('bearer ')) {
                // Remove Bearer from string
                token = token.slice(7, token.length);
            }
            token = await global.Helpers.tokenDecrypt(token);

            // decode token
            if (token) {
                this.verifyRefreshToken(token)
                    .then(async (jwtDecres: any) => {
                        req.body.refToken_loginDetails = jwtDecres.param;
                        next();
                    }).catch(async err => {
                        global.Helpers.unauthorizedStatusBuild(res, 'Invalid Token. Access Forbidden.');
                    });
            } else {
                global.Helpers.unauthorizedStatusBuild(res, 'Invalid Token. Access Forbidden.');
            }
        } else {
            global.Helpers.unauthorizedStatusBuild(res, 'Invalid Token. Access Forbidden.');
        }
    }


    /**
     * @developer : Anjali Show
     * @date : 25-06-2025
     * @description : VALIDATE EXPIRED TOKEN
    */
    validateExpiredToken = async (req: Request, res: Response, next: NextFunction) => {
        let token: string = req.headers['authorization'] as string;
        if (token) {
            if (token.startsWith('Bearer ') || token.startsWith('bearer ')) {
                // Remove Bearer from string
                token = token.slice(7, token.length);
                token = await global.Helpers.tokenDecrypt(token);
            }

            // decode token
            if (token) {
                this.ExpverifyToken(token)
                    .then(async jwtDecres => {
                        const expiry = (JSON.parse(atob(token.split('.')[1]))).exp;
                        if ((Math.floor((new Date).getTime() / 1000)) >= expiry) {
                            const ca = token as string;
                            const base64Url = ca.split('.')[1];
                            const decodedValue = JSON.parse(atob(base64Url));
                            req.body.expired_loginDetails = decodedValue;
                            next();
                        } else if ((Math.floor((new Date).getTime() / 1000)) < expiry) {
                            req.body.valid_loginDetails = jwtDecres;
                            next();
                        }
                    }).catch(async err => {
                        global.Helpers.unauthorizedStatusBuild(res, 'Invalid Token. Access Forbidden.');
                    });
            } else {
                global.Helpers.unauthorizedStatusBuild(res, 'Invalid Token. Access Forbidden.');
            }
        } else {
            global.Helpers.unauthorizedStatusBuild(res, 'Invalid Token. Access Forbidden.');
        }
    }

    /**
     * @developer : Anjali Show
     * @date : 25-06-2025
     * @description : VERIFY REFRESH TOKEN
    */
    verifyRefreshToken(token: string) {
        return new Promise(function (resolve, reject) {
            jwt.verify(token, process.env.REFRESH_TOKEN_KEY as string, process.env.JWT_ALGORITHM as any, function (err, result) {
                if (result)
                    return resolve(result);
                else
                    return reject(err);
            });
        });
    }


    /**
     * @developer : Anjali Show
     * @date : 25-06-2025
     * @description : EXPIRED TOKEN VERIFY
    */
    ExpverifyToken(token: string) {
        return new Promise(function (resolve, reject) {
            jwt.verify(token, process.env.JWT_SECRET as string, process.env.JWT_ALGORITHM as any, function (err: any, result) {
                if (result)
                    return resolve(result);
                else
                    if (err?.message == "jwt expired") {
                        return resolve(token);
                    } else {
                        return reject(err);
                    }

            });
        });

    }


    /**
     * @developer : Anjali Show
     * @date : 25-06-2025
     * @description : FOR FORM DATA DESCRYPION
    */
    public decryptFromdata = async (req: Request, res: Response, next: NextFunction) => {
        if (req.body.enc_data) {
            if (req.headers['content-type'] == 'application/json') {
                if (process.env.ENCRYPTED_DATA == '1') {
                    req.body = JSON.parse(await global.encrypt_decrypt_helper.decryptRequest(req.body.enc_data)) || {};
                }
            }
        }
        next();
    }

    /**
     * @developer : Anjali Show
     * @date : 25-06-2025
     * @description : CHECK ALL PERMISSION
    */
    public checkAllPermission = async (req: Request, res: Response, next: NextFunction) => {
        // console.log(JSON.stringify(req.body));
        try {
            const userId: any = global.Helpers.decryptId(req.body.loginDetails.verifiedData.param.user_id);
            const action_id: number = req.body.action_id
            if(!action_id){
                 return global.Helpers.forbiddenStatusBuild(res, "Access denied.")
            }
            const user_details = await this._authUserModel.getUserParmission(userId);            
            if (!user_details || !Array.isArray(user_details.dataValues.rrm.access_permission) || user_details.dataValues.rrm.access_permission.length == 0) {
                return global.Helpers.forbiddenStatusBuild(res, "Access denied.")
            }
            const res_data = JSON.parse(JSON.stringify(user_details));
            const result = jsonpath.JSONPath({
                path: `$..[?(@.action_id === ${action_id})].value`,
                json: res_data,
            });
            if (result[0] == true) {
                next();
            } else {
                return global.Helpers.forbiddenStatusBuild(res, "Access denied.")
            }
        } catch (e) {
            return global.Helpers.forbiddenStatusBuild(res, "Access denied.")
        }
    }

     /**
     * @developer : Sougata Bauri
     * @date : 08-12-2025
     * @description : Vesion checking
    */

    public checkAppVersionAllow = async (req: Request, res: Response, next: NextFunction)=>{
        if (process.env.MAINTENANCE_MODE == "1") {
            if (typeof (req.body.device_uid) != 'undefined') {
                const alloweddeviceUid = (process.env.DEVICE_UID || "").split(",");
                if (!alloweddeviceUid.includes(req.body.device_uid)) {
                    return global.Helpers.temporaryRedirectStatusBuild(res, 'Sorry! We are under scheduled maintenance');
                }
            }
            else {
                return global.Helpers.temporaryRedirectStatusBuild(res, 'Sorry! We are under scheduled maintenance');
            }
        }
        if ((typeof (req.body.app_version) != 'undefined') && (typeof (req.body.device_os_type) != 'undefined')) {
            let appVersion = req.body.app_version;
            let deviceOs = req.body.device_os_type;
            if (appVersion && deviceOs) {
                if (deviceOs == '1') { //Android
                    //check if the ANDROID APP version is allowed or not
                    const allowedVersionAnd = (process.env.ALLOW_ANDROID_VERSION || "").split(",");
 
                    if (allowedVersionAnd.includes(appVersion)) {
                        next();
                    } else {
                        global.Helpers.upgradeRequiredStatusBuild(res, 'Please update app.');
                    }
                }
                else if (deviceOs == '2') { //ios
                    //check if the IOS APP version is allowed or not
                    const allowedVersionIos = (process.env.ALLOW_IOS_VERSION || "").split(",");
 
                    if (allowedVersionIos.includes(appVersion)) {
                        next();
                    } else {
                        global.Helpers.upgradeRequiredStatusBuild(res, 'Please update app.');
                    }
                }
                else {
                    global.Helpers.badRequestStatusBuild(res, 'Please provide a valid device os.');
                }
 
            } else {
                global.Helpers.badRequestStatusBuild(res, 'Please provide app version & device os.');
            }
        } else {
            next();
        }
    }
}