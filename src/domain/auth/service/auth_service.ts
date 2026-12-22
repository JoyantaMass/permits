import { Op, where } from "sequelize";
import { jWT_helper } from "../../../helper/jwt_helper";
import { IAuthCodeParametersObj, IchangePasswordRequest, IemailRequest, Igenerate_token_response, IGenerateAuthcodeRequest, IgenerateAuthTokenServiceResponse, IGenerateToken, IRegenerateAuthTokenRequest, IResetPasswordReq, IVerifyOTpRequest, IVerifyReferralCodeRequest } from "../interface/auth_interface";
import { AuthClientsModel } from "../model/model.auth_clients";
import { AuthUserClientAccessModel } from "../model/model.auth_user_client_access";
import { AuthUserLoginModel } from "../model/model.auth_user_login";
import { AuthUserLoginTokenModel } from "../model/model.auth_user_login_token";
import { AuthUserModel } from "../model/model.auth_user_model";
import { AuthUserDetailsModel } from "../model/model.auth_user_details";
import { UserOtpModel } from "../model/model.user_otp";
import { IlogoutControllerRequest, ISendOtp, IVerifyOtp } from "../interface/auth_interface_app";
import { SmsHelper } from "../../../helper/sms_helper";

export class AuthService {
  private _jwtHelper = new jWT_helper()
  private _authUsersModel = new AuthUserModel();
  private _authClientsModel = new AuthClientsModel();
  private _authUserClientAccessModel = new AuthUserClientAccessModel();
  private _authUserLoginModel = new AuthUserLoginModel();
  private _authUserLoginTokenModel = new AuthUserLoginTokenModel();
  private _authUserDetailsModel = new AuthUserDetailsModel();
  private _userOtpModel = new UserOtpModel();
  private _smsHelper = new SmsHelper();

  constructor() { }
  // INITIALIZE LOG OBJECT
  initLog() {
    global.logs.logObj.file_name = "V1-AuthService";
    global.logs.logObj.application = global.path.dirname(__filename) + global.path.basename(__filename);
  }

  /**
   * 
   * @Developer: Anjali Show
   * @Date: 17-04-2024
   * @Function:  USER LOGIN SERVICE
   */
  async loginService(reqData: IGenerateAuthcodeRequest) {
    this.initLog()
    const apiname_with_trace_id: string = 'generateAuthCodeService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', reqData]);
    try {
      let encId: string = '';

      /* GET THE USER DETAILS FROM AUTH_USERS TABLE WHERE USER STATUS NOT EQUAL TO INACTIVE */
      const userData = await this._authUsersModel.findByAnyOne({
        attributes: ['auth_user_id', 'user_email', 'user_pwd', 'user_type'],
        where: {
          user_email: reqData.email,
          user_status: 1,
          // user_type: {[Op.ne]: 3}
        },
        raw: true
      }) as { auth_user_id: number; user_email: string; user_pwd: string; user_type: string };
      global.logs.writelog(apiname_with_trace_id, ['userData : ', userData]);

      /* IF USER NOT FOUND THEN THROW ERROR */
      if (!userData) {
        return global.Helpers.makeBadServiceStatus("Invalid username or password.");
      };

      // SET PASSWORD FROM DB
      const hashedPass: string = userData.user_pwd;

      /* IF HASH PASSWORD NOT FOUND THEN THROW ERROR */
      if (hashedPass != null) {
        /* CHECK PASSWORD FROM REQUEST WITH HASH PASSWORD FROM DB, IF NOT MATCHED THEN THROW ERROR */
        const comparePassword: boolean = await global.Helpers.comparePassword(reqData.password as string, hashedPass);

        if (comparePassword) {
          //ENCRYPT THE USER ID
          encId = global.Helpers.encryptId(String(userData.auth_user_id)); // IF PASSWORD MATHCHED, ENCRYPT THE AUTH USER ID
        } else {
          return global.Helpers.makeBadServiceStatus("Invalid username or password.");
        }
      } else {
        return global.Helpers.makeBadServiceStatus("Invalid username or password.");
      }

      if (encId != '') {
        reqData.auth_user_id = userData.auth_user_id;

        /* CALL THE generateAuthCode FUNCTION WITH ALL THE reqData */
        const generateAuthCodeForUser: any = await this.generateAuthCode(reqData);
        global.logs.writelog(apiname_with_trace_id, ['generateAuthCodeForUser : ', generateAuthCodeForUser]);

        if (generateAuthCodeForUser && generateAuthCodeForUser.error == false) {
          return global.Helpers.makeSuccessServiceStatus("User logged in successfully.", {
            authorization_code: generateAuthCodeForUser.authCode,
            redirect_url: generateAuthCodeForUser.redirect_url
          })
        } else {
          return global.Helpers.makeBadServiceStatus("Invalid username or password.");
        }
      } else {
        return global.Helpers.makeBadServiceStatus("Invalid username or password.");
      }
    } catch (error: any) {
      global.logs.writelog(apiname_with_trace_id, error.stack, 'ERROR');
      return global.Helpers.makeBadServiceStatus('Something went wrong, please try again later.');
    }
  }

  /**
   * 
   * @Developer: Anjali Show
   * @Date: 17-04-2024
   * @Function: Generate token service
   */
  async generateTokenService(reqData: IGenerateToken) {
    this.initLog()
    const apiname_with_trace_id: string = 'generateAuthToken - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', reqData]);

    let res_data: IgenerateAuthTokenServiceResponse = {
      access_token: '',
      refresh_token: '',
      refresh_token_expire_timestamp: '',
    }

    let toke_details: any = {}

    try {
      /* CALLING A FUNCTION TO VALIDATE THE CLIENTID BY CLIENT_NAME FROM THE AUTHORISATION CODE */
      const checkAuthClient = await this.validateAuthCodeByClient(reqData.authorization_code);
      if (!checkAuthClient) {
        return global.Helpers.makeBadServiceStatus('Invalid client!');
      }

      /* CHECK FOR VALID AUTHORIZATION CODE, IF NOT VALID THROW ERROR. ELSE FETCH ACCESS_TOKEN AND REFRESH_TOKEN */
      const checkAuthCode: any = await this._authUserLoginTokenModel.findByAnyOne({
        attributes: ['access_token', 'refresh_token'],
        where: {
          auth_code: reqData.authorization_code
        },
        raw: true
      });
      global.logs.writelog(apiname_with_trace_id, ['checkAuthCode : ', checkAuthCode]);

      if (!checkAuthCode) {
        return global.Helpers.makeBadServiceStatus('Invalid authorization code.');
      }

      /* CHECK ACCESS_TOKEN AND REFRESH_TOKEN FROM DB IS NOT NULL AND EMPTY */
      if ((checkAuthCode.access_token == null || checkAuthCode.access_token == '') && (checkAuthCode.refresh_token == null || checkAuthCode.refresh_token == '')) {
        /* DECRYPT THE AUTHORIZATION CODE FROM THE PARAMETERS */
        const authCode: any = JSON.parse(global.Helpers.decryptObj(reqData.authorization_code));
        
        // GET ADMIN DETAILS BY AUTH USER ID
        const auth_user_data: any = await this._authUsersModel.getAuthUserDataWithLoginData(authCode.id);
        global.logs.writelog(apiname_with_trace_id, ['auth_user_data : ', auth_user_data]);
        
        toke_details = {
          user_id: global.Helpers.encryptId(authCode.id),
          phone: auth_user_data.user_phone || "" ,
          username: auth_user_data.user_email || "",
          user_type: auth_user_data.user_type,
          user_status: auth_user_data.user_status,
          client_id: authCode.client_id,
        };
        
        // CALL THE GENERATE TOKEN FUNCTION
        const tokenData: any = await this.createToken(toke_details);
        global.logs.writelog(apiname_with_trace_id, ['tokenData : ', tokenData]);

        /* CALCULATE REFRESH TOKEN EXPIRY DATE TIME WITH THE VALUE OF REFRESH_TOKEN_EXPIRE STORED IN .ENV */
        const refresh_token_expire_time: string = global.Helpers.TokenExpiryDate(process.env.REFRESH_TOKEN_EXPIRE as string)

        // UPDATE AUTH USER LOGIN TABLE BY AUTH CODE
        const updateAuthiserLoginToken: any = await this._authUserLoginTokenModel.updateAnyRecord({
          access_token: tokenData.accessToken,
          refresh_token: tokenData.refreshToken,
          access_token_expire: global.Helpers.TokenExpiryDate(process.env.JWT_EXPIRES as string),
          refresh_token_expire: refresh_token_expire_time,
        }, {
          where: { auth_code: reqData.authorization_code }
        });
        global.logs.writelog(apiname_with_trace_id, ['updateAuthiserLoginToken : ', updateAuthiserLoginToken]);

        // GET ID FROM AUTH_USERS TABLE
        const getAuthUserId: any = await this._authUsersModel.findByAnyOne({
          attributes: ['auth_user_id'],
          where: {
            auth_user_id: authCode.id
          }
        });
        global.logs.writelog(apiname_with_trace_id, ['getAuthUserId : ', getAuthUserId]);

        // GET ID FROM AUTH_CLIENT TABLE
        const getAuthClientId: any = await this._authClientsModel.findByAnyOne({
          attributes: ['auth_client_id'],
          where: {
            client_id: authCode.client_id,
          }
        });
        global.logs.writelog(apiname_with_trace_id, ['getAuthClientId : ', getAuthClientId]);

        // ADD AUTH CLIENT ACCESS MODEL
        const addAuthUserClientAccessModel: any = await this._authUserClientAccessModel.addNewRecord({
          fk_auth_user_id: getAuthUserId.auth_user_id,
          fk_client_id: getAuthClientId.auth_client_id,
          is_access: 1,
        });
        global.logs.writelog(apiname_with_trace_id, ['addAuthUserClientAccessModel : ', addAuthUserClientAccessModel]);

        // SET RESPONSE DATA
        res_data = {
          access_token: tokenData.accessToken,
          refresh_token: tokenData.refreshToken,
          refresh_token_expire_timestamp: refresh_token_expire_time,
          // is_new_logged_in: 
        };

        return global.Helpers.makeSuccessServiceStatus('Token generated successfully.', res_data);
      } else {
        return global.Helpers.makeBadServiceStatus('Token already generated.');
      }
    } catch (error: any) {
      global.logs.writelog(apiname_with_trace_id, error.stack, 'ERROR');
      return global.Helpers.makeBadServiceStatus('Something went wrong, please try again later.');
    }
  }

  /**
   * 
   * @Developer: Anjali Show
   * @Date: 17-04-2024
   * @Function: Re generate token service
   */
  async regenerateTokenService(reqData: IRegenerateAuthTokenRequest) {
    this.initLog()
    const apiname_with_trace_id: string = 'regeneratedTokenService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', reqData]);

    try {
      /* CHECK OLD REFRESH TOKEN EXISTS IN auth_user_login_token TABLE */
      const checkTokenExists: any = await this._authUserLoginTokenModel.findByAnyOne({
        attributes: ['fk_auth_user_id', 'fk_user_login_id', 'client_id'],
        where: {
          refresh_token: reqData.refresh_token
        },
        raw: true
      });
      global.logs.writelog(apiname_with_trace_id, ['checkTokenExists : ', checkTokenExists]);

      if (checkTokenExists) {
        /*CALL THE JWT CREATE TOKEN HELPER*/
        const generateToken = await this._jwtHelper.createToken({ param: reqData.token_params }) as Igenerate_token_response;

        if (generateToken) {
          /* CALCULATE THE TOKEN EXPIRY TIME */
          const refresh_token_expire_timestamp = global.Helpers.TokenExpiryDate(process.env.REFRESH_TOKEN_EXPIRE as string);

          /* UPDATE THE NEW ACCCESS AND REFRESH TOKENS */
          const updateUserLoginTokens = await this._authUserLoginTokenModel.updateAnyRecord({
            access_token: generateToken.accessToken,
            refresh_token: generateToken.refreshToken,
            access_token_expire: global.Helpers.TokenExpiryDate(process.env.JWT_EXPIRES as string),
            refresh_token_expire: refresh_token_expire_timestamp
          }, {
            where: {
              fk_auth_user_id: checkTokenExists.fk_auth_user_id,
              fk_user_login_id: checkTokenExists.fk_user_login_id,
              client_id: checkTokenExists.client_id
            }
          })
          global.logs.writelog(apiname_with_trace_id, ['updateUserLoginTokens : ', updateUserLoginTokens]);

          return global.Helpers.makeSuccessServiceStatus('Token regenerated successfully.', {
            access_token: generateToken.accessToken,
            refresh_token: generateToken.refreshToken,
            refresh_token_expire_timestamp: refresh_token_expire_timestamp
          });
        } else {
          return global.Helpers.makeBadServiceStatus('Unauthorized access.');
        }
      } else {
        return global.Helpers.makeBadServiceStatus('Unauthorized access.');
      }
    } catch (error: any) {
      global.logs.writelog(apiname_with_trace_id, error.stack, 'ERROR');
      return global.Helpers.makeBadServiceStatus('Something went wrong, please try again later.');
    }
  }

  /*
    * @developer : Anjali Show
    * @date : 24-06-2025
    * @description : GENERATE AUTH CODE
   */
  async generateAuthCode(reqData: IGenerateAuthcodeRequest) {
    this.initLog()
    const apiname_with_trace_id: string = 'generateAuthCode - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', reqData]);

    try {
      let whereObj: {} = {};
      const authUserId: number = reqData.auth_user_id != null ? reqData.auth_user_id : 0;
      let authCode: string = '';
      let redirect_url: string = '';

      if (authUserId > 0) {
        let authUserLoginId: number = 0;

        /* SET CLIENT NAME BY DEVICE_OS_TYPE. 1 => ANDROID, 2 => IOS, 3 => WEB */
        const clientName: string = reqData.device_os_type == 1 ? "Android" : reqData.device_os_type == 2 ? "iOS" : reqData.device_os_type == 3 ? "Web" : "";

        /* GET AUTH CLIENT DATA */
        const getAuthClientsData: any = await this._authClientsModel.findByAnyOne({
          attributes: ['client_id', 'redirect_url'],
          where: {
            client_name: clientName,
            client_secret: reqData.client_secret
          },
          raw: true
        })
        global.logs.writelog(apiname_with_trace_id, ['getAuthClientsData : ', getAuthClientsData]);

        /* CHECK IF AUTH USER LOGIN EXISTS by reqData -> DEVICE_OS_TYPE. IF 1/2 THEN CHECK WITH DEVICE_UID ELSE IF 3 THEN CHECK WITH BROWSER_ID */
        if (reqData.device_os_type == 1 || reqData.device_os_type == 2) { // FOR MOBILE (ANDROIF OR IOS)
          whereObj = {
            attributes: ['auth_user_login_id'],
            where: {
              fk_auth_user_id: authUserId,
              app_version: reqData.app_version,
              device_uid: reqData.device_uid,
              device_token: reqData.device_token,
              device_name: reqData.device_name,
              device_model: reqData.device_model,
              device_version: reqData.device_version,
              api_version: reqData.api_version
            },
            raw: true
          };
        } else { // FOR WEB BROWSER
          whereObj = {
            attributes: ['auth_user_login_id'],
            where: {
              fk_auth_user_id: authUserId,
              browser_id: reqData.browser_id,
              browser_version: reqData.browser_version,
              session_id: reqData.session_id,
              browser_name: reqData.browser_name,
              api_version: reqData.api_version
            },
            raw: true
          };
        }

        const checkAuthUserLoginExists: any = await this._authUserLoginModel.findByAnyOne(whereObj);
        global.logs.writelog(apiname_with_trace_id, ['checkAuthUserLoginExists : ', checkAuthUserLoginExists]);

        /* PREPARE THE OBJECT FOR GENERATE THE AUTH CODE */
        let authCodeData: IAuthCodeParametersObj = {
          id: reqData.auth_user_id,
          client_id: getAuthClientsData.client_id,
          client_name: clientName,
          device_os_type: reqData.device_os_type
        };

        authCode = global.Helpers.encryptObject(JSON.stringify(authCodeData));
        redirect_url = getAuthClientsData.redirect_url == null ? '' : getAuthClientsData.redirect_url;

        /* IF AUTH USER LOGIN EXISTS THEN UPDATE THE AUTH USER LOGIN TABLE BY CONDITION DEVICE_OS_TYPE. */
        if (checkAuthUserLoginExists) {
          let authUserLoginUpdateObj: any = {};

          /* IF DEVICE_OS_TYPE == 1(ANDROID) OR 2(IOS) THEN UPDATE THE DEVICE RELATED INFORMATION. ELSE 3(BROWSER) UPDATE THE BROWSER RELATED INFORMATION */
          if (reqData.device_os_type == 1 || reqData.device_os_type == 2) {
            /* PREPARE DEVICE UPDATE OBJ */
            authUserLoginUpdateObj = {
              app_version: reqData.app_version,
              device_uid: reqData.device_uid,
              device_token: reqData.device_token,
              device_name: reqData.device_name,
              device_model: reqData.device_model,
              device_version: reqData.device_version,
              device_os: reqData.device_os_type,
              api_version: reqData.api_version,
              is_logged_in: 1
            }
            whereObj = {
              where: {
                auth_user_login_id: checkAuthUserLoginExists.auth_user_login_id
              }
            }
          } else {
            /* PREPARE BROWSER UPDATE OBJ */
            authUserLoginUpdateObj = {
              browser_id: reqData.browser_id,
              browser_version: reqData.browser_version,
              session_id: reqData.session_id,
              browser_name: reqData.browser_name,
              api_version: reqData.api_version,
              is_logged_in: 1
            }
            whereObj = {
              where: {
                auth_user_login_id: checkAuthUserLoginExists.auth_user_login_id
              }
            }
          }

          /* UPDATE DATA INTO AUTH_USER_LOGIN TABLE */
          const updateAuthUserLogin: any = await this._authUserLoginModel.updateAnyRecord(authUserLoginUpdateObj, whereObj);
          global.logs.writelog(apiname_with_trace_id, ['updateAuthUserLogin : ', updateAuthUserLogin]);
          authUserLoginId = checkAuthUserLoginExists.auth_user_login_id;

          /* CHECK USER LOGIN TOKEN ROW ALREADY EXISTS IN TABLE, IF EXISTS THEN UPDATE THE EXISTING ROW BY AUTH_USER_ID, USER_LOGIN_ID AND CLIENT_ID OR ELSE INSERT A NEW ROW */
          const checkUserLoginTokenExists: any = await this._authUserLoginTokenModel.countAllByAny({
            where: {
              fk_auth_user_id: authUserId,
              fk_user_login_id: authUserLoginId,
              client_id: getAuthClientsData.client_id
            }
          });
          global.logs.writelog(apiname_with_trace_id, ['checkUserLoginTokenExists : ', checkUserLoginTokenExists]);

          if (checkUserLoginTokenExists > 0) {
            /* UPDATE USER_LOGIN_TOKEN TABLE BY AUTH_USER_ID, USER_LOGIN_ID AND CLIENT_ID */
            const updateUserLoginTokenModel: any = await this._authUserLoginTokenModel.updateAnyRecord({
              auth_code: authCode,
              access_token: null,
              refresh_token: null,
              access_token_expire: null,
              refresh_token_expire: null
            }, {
              where: {
                fk_auth_user_id: authUserId,
                fk_user_login_id: authUserLoginId,
                client_id: getAuthClientsData.client_id
              }
            });
            global.logs.writelog(apiname_with_trace_id, ['updateUserLoginTokenModel : ', updateUserLoginTokenModel]);
          } else {
            /* INSERT NEW USER LOGIN TOKEN DATA INTO auth_user_login_token TABLE */
            const addUserLoginTokenModel: any = await this._authUserLoginTokenModel.addNewRecord({
              fk_auth_user_id: authUserId,
              fk_user_login_id: authUserLoginId,
              client_id: getAuthClientsData.client_id,
              auth_code: authCode
            });
            global.logs.writelog(apiname_with_trace_id, ['addUserLoginTokenModel : ', addUserLoginTokenModel]);
          }
        } else {
          /* ***NOTE: INSERT DATA INTO AUTH_USER_LOGIN TABLE DEPENDING ON REQDATA -> DEVICE_OS_TYPE */
          /* If reqData -> DEVICE_OS_TYPE = 1/2 (ANDROID/IOS) THEN INSERT THE DEVICE INFORMATION FOR MOBILES ELSE IF DEVICE_OS_TYPE = 3 (WEB) THNE INSERT BROWSER INFORMATION */
          let authUserLoginInsertObj: any = {};
          if (reqData.device_os_type == 1 || reqData.device_os_type == 2) { // DEVICE
            authUserLoginInsertObj = {
              fk_auth_user_id: authUserId,
              app_version: reqData.app_version,
              device_uid: reqData.device_uid,
              device_token: reqData.device_token,
              device_name: reqData.device_name,
              device_model: reqData.device_model,
              device_version: reqData.device_version,
              device_os: reqData.device_os_type,
              is_logged_in: 1,
              api_version: reqData.api_version
            }
          } else { // WEB
            authUserLoginInsertObj = {
              fk_auth_user_id: authUserId,
              browser_id: reqData.browser_id,
              browser_version: reqData.browser_version,
              session_id: reqData.session_id,
              browser_name: reqData.browser_name,
              device_os: reqData.device_os_type,
              is_logged_in: 1,
              api_version: reqData.api_version
            }
          }

          /* ADD NEW USER LOGIN TOKEN DATA */
          const addAuthUserLogin: any = await this._authUserLoginModel.addNewRecord(authUserLoginInsertObj);
          global.logs.writelog(apiname_with_trace_id, ['addAuthUserLogin : ', addAuthUserLogin]);

          /* STORE LAST INSERTED ID */
          authUserLoginId = addAuthUserLogin.dataValues.auth_user_login_id;

          /* INSERT DATA IN AUTH_USER_LOGIN_TOKEN TABLE */
          const addUserLoginToken: any = await this._authUserLoginTokenModel.addNewRecord({
            fk_auth_user_id: authUserId,
            fk_user_login_id: authUserLoginId,
            client_id: getAuthClientsData.client_id,
            auth_code: authCode
          });
          global.logs.writelog(apiname_with_trace_id, ['addUserLoginToken : ', addUserLoginToken]);
        }
        return {
          error: false,
          authCode,
          redirect_url
        }
      } else {
        return {
          error: true,
          authCode,
          redirect_url
        }
      }
    } catch (error: any) {
      global.logs.writelog(apiname_with_trace_id, error.stack, 'ERROR');
      return global.Helpers.makeBadServiceStatus('Something went wrong, please try again later.');
    }
  }

  /*
     * @developer : Anjali Show
     * @date : 24-06-2025
     * @description : FUNCTION FOR VALIDATE AUTH CODE BY CLIENT.
    */
  validateAuthCodeByClient = async (authCode: any) => {
    this.initLog();
    const apiname_with_trace_id: string = "validateAuthCodeByClient" + global.Helpers.getTraceID({ authCode });
    global.logs.writelog(apiname_with_trace_id, ["REQUEST : ", { authCode }]);
    try {
      const authCodeParams: any = JSON.parse(global.Helpers.decryptObj(authCode));

      /* CHECK CLIENT_ID AND CLIENT_NAME EXISTS IN AUTH_CLIENTS TABLE */
      const checkClientIdExists = await this._authClientsModel.countAllByAny({
        where: {
          client_id: authCodeParams.client_id,
          client_name: authCodeParams.client_name
        }
      });
      global.logs.writelog(apiname_with_trace_id, ["checkClientIdExists : ", checkClientIdExists]);

      /* IF EXISTS RETURN TRUE ELSE FALSE */
      if (checkClientIdExists > 0) {
        return true;
      } else {
        return false;
      }
    } catch (error: any) {
      global.logs.writelog(apiname_with_trace_id, ["Error : ", error]);
      return false;
    }
  }

  /*
  * @developer : Anjali Show
  * @date : 24-06-2025
  * @description : THIS FUNCTION WILL CALL THE JWTHelper TO CREATE THE TOKEN
 */
  async createToken(param: any) {
    // CALL THE JWT CREATE TOKEN HELPER
    try {
      const generateToken: any | unknown = await this._jwtHelper.createToken({ param });
      return (generateToken);
    } catch (err) {
      return err;
    }
  }

  /**
    * 
    * @Developer: Sougata Bauri
    * @Date: 18-11-25
    * @Function:  Checking Valid Client Secret
    */
  async checkValidClientSecret(secretKey: string) {
    const isValidSecretKey = await this._authClientsModel.findByAnyOne({ attributes: ['client_name'], where: { client_secret: secretKey } })
    global.logs.writelog("checkValidClientSecret", ['isValidSecretKey : ', isValidSecretKey]);
    if (!isValidSecretKey) {
      return false
    }
    return true
  }

  /**
    * 
    * @Developer: Anjali Show
    * @Date: 11-07-2025
    * @Function:  SEND OTP
    */
  async sendOtpService(reqData: ISendOtp) {
    this.initLog()
    const apiname_with_trace_id: string = 'sendOtpService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', reqData]);
    try {
      let is_new_user = 0;
      let auth_Id;
      let randomeFourDigitOtp:number = 0;

      // checking valid client secret
      const isValidSecretKey = await this.checkValidClientSecret(reqData.client_secret)
      global.logs.writelog(apiname_with_trace_id, ['isValidSecretKey : ', isValidSecretKey]);
      if (!isValidSecretKey) {
        return global.Helpers.makeBadServiceStatus('Please provide valid client secret.');
      }

      // stop deavtiveted user to login
      const isDeactivatedUser = await this._authUsersModel.findByAnyOne({
        attributes: ['auth_user_id'],
        where: {
          user_phone: reqData.phone,
          user_status: 0,
        },
        raw: true
      }) as { auth_user_id: number };
      global.logs.writelog(apiname_with_trace_id, ['isDeactivatedUser : ', isDeactivatedUser]);

      if (isDeactivatedUser) {
        return global.Helpers.makeBadServiceStatus('This user is deleted. Please contact CarSlice.');
      }

      // CHECK IS PHONE NO EXIST OR NOT
      const checkUserExist = await this._authUsersModel.findByAnyOne({
        attributes: ['auth_user_id'],
        where: {
          user_phone: reqData.phone,
          user_status: 1,
          user_type: { [Op.eq]: 3 }
        },
        raw: true
      }) as { auth_user_id: number };
      global.logs.writelog(apiname_with_trace_id, ['checkUserExist : ', checkUserExist]);

      if (!checkUserExist) {  // IF NEW USER (REGISTER)

        // INSERT RECORD IN 'auth_users'
        let add_auth_user = await this._authUsersModel.addNewRecord({
          user_phone: reqData.phone,
          user_type: 3,
          user_status: 1,
        }) as { auth_user_id: number };
        add_auth_user = JSON.parse(JSON.stringify(add_auth_user));
        global.logs.writelog(apiname_with_trace_id, ['add_auth_user : ', add_auth_user]);

        auth_Id = add_auth_user.auth_user_id

        // INSERT RECORD IN 'auth_users_details'
        const add_auth_user_details = await this._authUserDetailsModel.addNewRecord({
          phone: reqData.phone,
          fk_auth_user_id: auth_Id,
          user_type: 3,
          user_status: 1,
        }) as { auth_user_id: number; user_email: string; user_pwd: string; user_type: string };
        global.logs.writelog(apiname_with_trace_id, ['add_auth_user_details : ', add_auth_user_details]);

        is_new_user = 1;

      } else {  // IF OLD USER (LOGIN)

        auth_Id = checkUserExist.auth_user_id

        // IF EXIST THEN REMOVE OTP FROM DB
        const deleteOtp = await this._userOtpModel.deleteByAny({
          fk_auth_user_id: checkUserExist.auth_user_id,
          opt_for: "RL"
        }) as { auth_user_id: number };
        global.logs.writelog(apiname_with_trace_id, ['deleteOtp : ', deleteOtp]);

      }

      // GENERATE A RANDOM 4-DIGIT OTP
      randomeFourDigitOtp = global.Helpers.randomNumber(4);
      if(process.env.NODE_ENV !== 'production') { // If not in production
        randomeFourDigitOtp = 1234;
      };
      if(reqData.phone == process.env.TESTING_PHON_NO) { // If Testing APP User
        randomeFourDigitOtp = 1234
      };

      // INSERT OTP IN DB
      const insertOtp = await this._userOtpModel.addNewRecord({
        otp: randomeFourDigitOtp,
        opt_for: "RL",
        fk_auth_user_id: auth_Id
      }) as { auth_user_id: number; user_email: string; user_pwd: string; user_type: string };
      global.logs.writelog(apiname_with_trace_id, ['insertOtp : ', insertOtp]);

      // ------------ SMS Send Start -------------
      const otpExpiryTime = Number(process.env.OTP_EXPIRY_TIME) / 1000 / 60;
      const smsData = {
        user_otp: String(randomeFourDigitOtp),
        time_min: String(otpExpiryTime)
      };

      if (process.env.NODE_ENV === 'production') {
        this._smsHelper.sendSms(reqData.phone, smsData, 'OTP_MESSAGE');
      }
      // ------------ SMS Send End -------------

      return global.Helpers.makeSuccessServiceStatus("OTP sent successfully.", {
        is_new_user
      });

    } catch (error: any) {
      global.logs.writelog(apiname_with_trace_id, error.stack, 'ERROR');
      return global.Helpers.makeBadServiceStatus('Something went wrong, please try again later.');
    }
  }


  /**
   * 
   * @Developer: Anjali Show
   * @Date: 11-07-2025
   * @Function:  RESEND OTP
   */
  async resendOtpService(reqData: ISendOtp) {
    this.initLog()
    const apiname_with_trace_id: string = 'sendOtpService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', reqData]);
    try {
      let randomeFourDigitOtp:number = 0

      // checking valid client secret
      const isValidSecretKey = this.checkValidClientSecret(reqData.client_secret)
      global.logs.writelog(apiname_with_trace_id, ['isValidSecretKey : ', isValidSecretKey]);
      if (!isValidSecretKey) {
        return global.Helpers.makeBadServiceStatus('Please provide valid client secret.');
      }

      // CHECK IS PHONE NO EXIST OR NOT
      const checkUserExist = await this._authUsersModel.findByAnyOne({
        attributes: ['auth_user_id'],
        where: {
          user_phone: reqData.phone,
          user_status: 1,
          user_type: { [Op.eq]: 3 }
        },
        raw: true
      }) as { auth_user_id: number };
      global.logs.writelog(apiname_with_trace_id, ['checkUserExist : ', checkUserExist]);

      // IF NOT EXIST (REGISTER)
      if (!checkUserExist) {
        return global.Helpers.makeBadServiceStatus("Invalid User!");
      }

      // IF EXIST THEN REMOVE OTP FROM DB
      const deleteOtp = await this._userOtpModel.deleteByAny({
        fk_auth_user_id: checkUserExist.auth_user_id,
        opt_for: "RL"
      }) as { auth_user_id: number };
      global.logs.writelog(apiname_with_trace_id, ['deleteOtp : ', deleteOtp]);

      // GENERATE A RANDOM 4-DIGIT OTP
      randomeFourDigitOtp = global.Helpers.randomNumber(4);
      if(process.env.NODE_ENV !== 'production') { // If not in production
        randomeFourDigitOtp = 1234;
      };
      if(reqData.phone == process.env.TESTING_PHON_NO) { // If Testing APP User
        randomeFourDigitOtp = 1234
      };

      // INSERT OTP IN DB
      const insertOtp = await this._userOtpModel.addNewRecord({
        otp: randomeFourDigitOtp,
        fk_auth_user_id: checkUserExist.auth_user_id,
        opt_for: "RL"
      }) as { auth_user_id: number; user_email: string; user_pwd: string; user_type: string };
      global.logs.writelog(apiname_with_trace_id, ['insertOtp : ', insertOtp]);

      // ------------ SMS Send Start -------------
      const otpExpiryTime = Number(process.env.OTP_EXPIRY_TIME) / 1000 / 60;
      const smsData = {
        user_otp: String(randomeFourDigitOtp),
        time_min: String(otpExpiryTime)
      };

      if (process.env.NODE_ENV === 'production') {
        this._smsHelper.sendSms(reqData.phone, smsData, 'OTP_MESSAGE');
      }
      // ------------ SMS Send End -------------

      return global.Helpers.makeSuccessServiceStatus("OTP sent successfully.", {});

    } catch (error: any) {
      global.logs.writelog(apiname_with_trace_id, error.stack, 'ERROR');
      return global.Helpers.makeBadServiceStatus('Something went wrong, please try again later.');
    }
  }

  /**
   * 
   * @Developer: Anjali Show
   * @Date: 11-07-2025
   * @Function:  VERIFY OTP
   */
  async verifyOtpService(reqData: IVerifyOtp) {
    this.initLog()
    const apiname_with_trace_id: string = 'verifyOtpService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', reqData]);
    try {

      // CHECK IS USER EXIST
      const getUser = await this._authUsersModel.findByAnyOne({
        attributes: ['auth_user_id'],
        where: { user_phone: reqData.phone },
        raw: true
      }) as { auth_user_id: number };
      global.logs.writelog(apiname_with_trace_id, ['getUser : ', getUser]);


      // CHECK IF VALID OTP OR EMAIL IS PROVIDED
      if (!getUser) {
        return global.Helpers.makeBadServiceStatus("Invalid user ");
      }

      reqData.auth_user_id = getUser.auth_user_id;

      // CHECK IS OTP EXIST
      const checValidOtp = await this._userOtpModel.findByAnyOne({
        attributes: ['otp_expire_time'],
        where: {
          fk_auth_user_id: reqData.auth_user_id,
          otp: reqData.otp,
          opt_for: "RL"
        }
      }) as { otp_expire_time: string };
      global.logs.writelog(apiname_with_trace_id, ['checValidOtp : ', checValidOtp]);

      // CHECK IF VALID OTP OR EMAIL IS PROVIDED
      if (!checValidOtp) {
        return global.Helpers.makeBadServiceStatus("Invalid OTP!");
      }

      // CHECK TIME DIFFERENCE BETWEEN CURRENT TIME AND OTP CREATION TIME
      const isOtpExpired = global.Helpers.checkTimeDifference(checValidOtp.otp_expire_time, Number(process.env.OTP_EXPIRY_TIME));
      global.logs.writelog(apiname_with_trace_id, ['isOtpExpired : ', isOtpExpired]);

      // CHECK IF OTP IS EXPIRED OR NOT
      if (isOtpExpired) {
        return global.Helpers.makeBadServiceStatus('OTP is expired!');
      }

      /* CALL THE generateAuthCode FUNCTION TO GET AUTH CODE */
      const generateAuthCodeForUser: any = await this.generateAuthCode(reqData);
      global.logs.writelog(apiname_with_trace_id, ['generateAuthCodeForUser : ', generateAuthCodeForUser]);

      if (generateAuthCodeForUser && generateAuthCodeForUser.error == false) {

        // IF EXIST THEN REMOVE OTP FROM DB
        const deleteOtp = await this._userOtpModel.deleteByAny({
          fk_auth_user_id: reqData.auth_user_id,
          otp: reqData.otp,
          opt_for: "RL"
        }) as { auth_user_id: number };
        global.logs.writelog(apiname_with_trace_id, ['deleteOtp : ', deleteOtp]);

        return global.Helpers.makeSuccessServiceStatus("OTP verified successfully.", {
          authorization_code: generateAuthCodeForUser.authCode,
          redirect_url: generateAuthCodeForUser.redirect_url
        })
      } else {
        return global.Helpers.makeBadServiceStatus("Device details do not match.");
      }

    } catch (error: any) {
      global.logs.writelog(apiname_with_trace_id, error.stack, 'ERROR');
      return global.Helpers.makeBadServiceStatus('Something went wrong, please try again later.');
    }
  }

  /**
   * 
   * @Developer: Sougata Bauri
   * @Date: 29-08-25
   * @Function: Change Password Service
   */
  async changePasswordService(reqData: IchangePasswordRequest) {
    this.initLog()
    const apiname_with_trace_id: string = 'changePasswordService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', reqData]);

    try {
      const isValidOldPassword: any = await this._authUsersModel.findByAnyOne({ attributes: ["user_pwd"], where: { auth_user_id: reqData.logged_in_user_id, user_type: {[Op.ne]: 3} } })
      global.logs.writelog(apiname_with_trace_id, ['isValidOldPassword : ', isValidOldPassword]);
      
      if (!isValidOldPassword) {
        return global.Helpers.makeBadServiceStatus('You are not valid Admin');
      }

      const comparePassword: boolean = await global.Helpers.comparePassword(reqData.old_password as string, isValidOldPassword.user_pwd);
      global.logs.writelog(apiname_with_trace_id, ['comparePassword : ', comparePassword]);

      if (!comparePassword) {
        return global.Helpers.makeBadServiceStatus('Old password not matched');
      }
      // ENC PASSWORD
      let passsword = await global.Helpers.hashPassword(reqData.new_password);
      global.logs.writelog(apiname_with_trace_id, ["passsword : ", passsword]);

      if (passsword) {
        // UPDATE PASSWORD
        let update_passsword = await this._authUsersModel.updateAnyRecord({
          user_pwd: passsword,
        }, { where: { auth_user_id: reqData.logged_in_user_id } });
        global.logs.writelog(apiname_with_trace_id, ["update_passsword : ", update_passsword]);
      }

      return global.Helpers.makeSuccessServiceStatus("Password Changed successfully.", {});

    } catch (error: any) {
      global.logs.writelog(apiname_with_trace_id, error.stack, 'ERROR');
      return global.Helpers.makeBadServiceStatus('Something went wrong, please try again later.');
    }
  }
  
  /**
   * 
   * @Developer: Sougata Bauri
   * @Date: 15-09-25
   * @Function: Change Password Service
   */
  async sendEmailForOtpService(reqData: IemailRequest) {
    this.initLog()
    const apiname_with_trace_id: string = 'sendEmailForOtpService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', reqData]);

    try {
      // check if otp exist or not and get the email data
      let isEmailExist: any = await this._authUsersModel.findByAnyOne({ attribute: ['auth_user_id'], where: { user_email: reqData.email, user_type: { [Op.in]: [1, 2] } }, raw: true }) //user_type 1, 2 = admin , asset manager
      global.logs.writelog(apiname_with_trace_id, ['isEmailExist', isEmailExist]);

      // check if otp not exist through error
      if (!isEmailExist) {
        return global.Helpers.makeBadServiceStatus('Email not exist!');
      }
      // get otp data from user otp if it exist 
      const ifOtpExist = await this._userOtpModel.findByAnyOne({ where: { fk_auth_user_id: Number(isEmailExist.auth_user_id), opt_for: 'FP' } })
      global.logs.writelog(apiname_with_trace_id, ['ifOtpExist', ifOtpExist]);

      // check if otp exist then delete the old otp
      if (ifOtpExist) {
        const dropUsersOtp = await this._userOtpModel.deleteByAny({ fk_auth_user_id: Number(isEmailExist.auth_user_id), opt_for: 'FP' })
        global.logs.writelog(apiname_with_trace_id, ['dropUsersOtp', dropUsersOtp]);
      }

      const insertOTp = {
        otp: global.Helpers.randomNumber(4), // 4 for 4digit otp
        fk_auth_user_id: isEmailExist.auth_user_id,
        opt_for: 'FP' //FP for forgot password
      }

      // inserting new otp in tbale user otp
      const addnewOtp: any = await this._userOtpModel.addNewRecord(insertOTp)
      global.logs.writelog(apiname_with_trace_id, ['addnewOtp', addnewOtp]);

      /* Send Otp Mail - MAIL SEND THROUGH SMTP */
      try {
        const otpExpiryMinutes = Math.round(Number(process.env.OTP_EXPIRY_TIME) / 1000 / 60);

        let emailObj = {
          appName: "CarSlice",
          email: reqData.email,
          ejs_path: 'otp_send_email.ejs',
          senderEmail: "carslice@mailinator.com",
          subject: "Your OTP for Forgot password",
          user_email: "admin@example.com",
          opt_for: "Forgot password",
          otp: addnewOtp.otp,
          expires_in:  `${otpExpiryMinutes} minute${otpExpiryMinutes > 1 ? 's' : ''}`
        };

        global.logs.writelog(apiname_with_trace_id, ['emailObj:', JSON.stringify(emailObj)]);
        let MailData = {
          to: reqData.email,
          from: "carslice@mailinator.com",
          subject: "Your OTP for Forgot password",
          reply_to: "carslice@mailinator.com",
          emailbody: emailObj,
        }

        global.logs.writelog(apiname_with_trace_id, ['emailObj:', JSON.stringify(emailObj)]);

        const sendEmail = await global.Helpers.sendEmailThroughSmtp(MailData);
        global.logs.writelog(apiname_with_trace_id, ["sendEmail_Response : ", { sendEmail }]);

        if (!sendEmail) {
          return global.Helpers.makeBadServiceStatus("Email could not be sent, please try again later.");
        }
      } catch (error: any) {

        global.logs.writelog(apiname_with_trace_id, error.stack, 'ERROR');
      }

      return global.Helpers.makeSuccessServiceStatus("OTP send successfully.", {});

    } catch (error: any) {
      global.logs.writelog(apiname_with_trace_id, error.stack, 'ERROR');
      return global.Helpers.makeBadServiceStatus('Something went wrong, please try again later.');
    }
  }
  
  /**
   * 
   * @Developer: Sougata Bauri
   * @Date: 15-09-25
   * @Function: Verify OTP from email Service
   */
  async verifyOtpFromEmailService(reqData: IVerifyOTpRequest) {
    this.initLog()
    const apiname_with_trace_id: string = 'verifyOtpFromEmailService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', reqData]);

    try {
      // check if otp exist or not and get the email data
      let isEmailExist: any = await this._authUsersModel.findByAnyOne({ attribute: ['auth_user_id'], where: { user_email: reqData.email, user_type: { [Op.in]: [1, 2] } }, raw:true })
      global.logs.writelog(apiname_with_trace_id, ['isEmailExist', isEmailExist]);

      // check if otp not exist through error
      if (!isEmailExist) {
        return global.Helpers.makeBadServiceStatus('Email not exist!');
      }
      // get otp data from user otp if it exist 
      const ifOtpExist: any = await this._userOtpModel.findByAnyOne({ attributes: ['otp', 'otp_expire_time'], where: { fk_auth_user_id: Number(isEmailExist.auth_user_id), opt_for: 'FP' } })
      global.logs.writelog(apiname_with_trace_id, ['ifOtpExist', ifOtpExist]);

      // check if otp not exist then through error
      if (!ifOtpExist) {
        return global.Helpers.makeBadServiceStatus('OTP not sent!');
      }

      // If otp not matched
      if (ifOtpExist.otp != reqData.otp) {
        return global.Helpers.makeBadServiceStatus('Invalid OTP!');
      }

      // CHECK TIME DIFFERENCE BETWEEN CURRENT TIME AND OTP CREATION TIME
      const isOtpExpired = global.Helpers.checkTimeDifference(ifOtpExist.otp_expire_time, Number(process.env.OTP_EXPIRY_TIME));
      global.logs.writelog(apiname_with_trace_id, ['isOtpExpired : ', isOtpExpired]);

      // CHECK IF OTP IS EXPIRED OR NOT
      if (isOtpExpired) {
        return global.Helpers.makeBadServiceStatus('OTP is expired!');
      }

      // after verifying the otp drop it by user id 
      const dropUsersOtp = await this._userOtpModel.deleteByAny({ fk_auth_user_id: Number(isEmailExist.auth_user_id), opt_for: 'FP' })
      global.logs.writelog(apiname_with_trace_id, ['dropUsersOtp', dropUsersOtp]);

      return global.Helpers.makeSuccessServiceStatus("OTP verified successfully.", {});

    } catch (error: any) {
      global.logs.writelog(apiname_with_trace_id, error.stack, 'ERROR');
      return global.Helpers.makeBadServiceStatus('Something went wrong, please try again later.');
    }
  }

  
  /**
   * 
   * @Developer: Sougata Bauri
   * @Date: 15-09-25
   * @Function: Reset Password
   */
  async resetPasswordService(reqData: IResetPasswordReq) {
    this.initLog()
    const apiname_with_trace_id: string = 'resetPasswordService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', reqData]);

    try {

      // check if otp exist or not and get the email data
      let isEmailExist: any = await this._authUsersModel.findByAnyOne({ attribute: ['auth_user_id', 'user_pwd'], where: { user_email: reqData.email, user_type: { [Op.in]: [1, 2] } }, raw: true })
      global.logs.writelog(apiname_with_trace_id, ['isEmailExist', isEmailExist]);

      // check if otp not exist through error
      if (!isEmailExist) {
        return global.Helpers.makeBadServiceStatus('Email not exist!');
      }

      const updateDataObject = {
        user_pwd: await global.Helpers.hashPassword(reqData.new_password as string),
        modified_timestamp: new Date()
      }

      const whereObject = {
        auth_user_id: isEmailExist.auth_user_id,
        user_type: { [Op.in]: [1, 2] }
      }

      // if all the condition met then change the password
      const updatePassword = await this._authUsersModel.updateAnyRecord(updateDataObject, { where: whereObject })
      global.logs.writelog(apiname_with_trace_id, ['updatePassword', updatePassword]);

      return global.Helpers.makeSuccessServiceStatus("Password changed successfully.", {});

    } catch (error: any) {
      global.logs.writelog(apiname_with_trace_id, error.stack, 'ERROR');
      return global.Helpers.makeBadServiceStatus('Something went wrong, please try again later.');
    }
  }

  /**
   * 
   * @Developer: Sougata Bauri
   * @Date: 15-09-25
   * @Function: Resend Email Otp
   */
  async resendEmailForOtpService(reqData: IemailRequest) {
    this.initLog()
    const apiname_with_trace_id: string = 'resendEmailForOtpService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', reqData]);

    try {
      // check if otp exist or not and get the email data
      let isEmailExist: any = await this._authUsersModel.findByAnyOne({ attribute: ['auth_user_id'], where: { user_email: reqData.email, user_type: { [Op.in]: [1, 2] } }, raw: true })
      global.logs.writelog(apiname_with_trace_id, ['isEmailExist', isEmailExist]);

      // check if otp not exist through error
      if (!isEmailExist) {
        return global.Helpers.makeBadServiceStatus('Email not exist!');
      }

      // get otp data from user otp if it exist 
      const ifOtpExist = await this._userOtpModel.findByAnyOne({ where: { fk_auth_user_id: Number(isEmailExist.auth_user_id), opt_for: 'FP' } })
      global.logs.writelog(apiname_with_trace_id, ['ifOtpExist', ifOtpExist]);

      // check if otp exist then delete the old otp
      if (ifOtpExist) {
        const dropUsersOtp = await this._userOtpModel.deleteByAny({ fk_auth_user_id: Number(isEmailExist.auth_user_id), opt_for: 'FP' })
        global.logs.writelog(apiname_with_trace_id, ['dropUsersOtp', dropUsersOtp]);
      }

      const insertOTp = {
        otp: global.Helpers.randomNumber(4), // 4 for 4digit otp
        fk_auth_user_id: isEmailExist.auth_user_id,
        opt_for: 'FP' //FP for forgot password
      }

      // inserting new otp in tbale user otp
      const addnewOtp: any = await this._userOtpModel.addNewRecord(insertOTp)
      global.logs.writelog(apiname_with_trace_id, ['addnewOtp', addnewOtp]);

      /* Send Otp Mail - MAIL SEND THROUGH SMTP */
      try {
        const otpExpiryMinutes = Math.round(Number(process.env.OTP_EXPIRY_TIME) / 1000 / 60);

        let emailObj = {
          appName: "CarSlice",
          email: reqData.email,
          ejs_path: 'otp_send_email.ejs',
          senderEmail: "carslice@mailinator.com",
          subject: "Your OTP for Forgot password",
          user_email: "admin@example.com",
          opt_for: "Forgot password",
          otp: addnewOtp.otp,
          expires_in: `${otpExpiryMinutes} minute${otpExpiryMinutes > 1 ? 's' : ''}`
        };
        global.logs.writelog(apiname_with_trace_id, ['emailObj:', JSON.stringify(emailObj)]);

        let MailData = {
          to: reqData.email,
          from: "carslice@mailinator.com",
          subject: "Your OTP for Forgot password",
          reply_to: "carslice@mailinator.com",
          emailbody: emailObj,
        }
        global.logs.writelog(apiname_with_trace_id, ['emailObj:', JSON.stringify(emailObj)]);

        const sendEmail = await global.Helpers.sendEmailThroughSmtp(MailData);
        global.logs.writelog(apiname_with_trace_id, ["sendEmail_Response : ", { sendEmail }]);

        if (!sendEmail) {
          return global.Helpers.makeBadServiceStatus("Email could not be sent, please try again later.");
        }
      } catch (error: any) {
        global.logs.writelog(apiname_with_trace_id, error.stack, 'ERROR');
      }

      return global.Helpers.makeSuccessServiceStatus("OTP resend successfully.", {});

    } catch (error: any) {

      global.logs.writelog(apiname_with_trace_id, error.stack, 'ERROR');
      return global.Helpers.makeBadServiceStatus('Something went wrong, please try again later.');
    }
  }

  /**
   * 
   * @Developer: Sougata Bauri
   * @Date: 03-10-25
   * @Function: Logout Service
   */
  async logoutService(reqData: IlogoutControllerRequest) {
    this.initLog()
    const apiname_with_trace_id: string = 'resendEmailForOtpService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', reqData]);

    try {

      //getting data by uid from auth user login table if not exist then throw error
      const getDatabyUid: any = await this._authUserLoginModel.findByAnyOne({ attributes: ["auth_user_login_id"], where: { device_uid: reqData.device_uid, fk_auth_user_id: reqData.logged_in_user_id }, raw: true })
      global.logs.writelog(apiname_with_trace_id, ['getDatabyUid : ', getDatabyUid]);
      if (!getDatabyUid) {
        return global.Helpers.makeBadServiceStatus('Invalid device UID');
      }

      // updating the data according to request
      const updatedData = await this._authUserLoginModel.updateAnyRecord({ is_logged_in: 0 }, { where: { auth_user_login_id: getDatabyUid.auth_user_login_id } })
      global.logs.writelog(apiname_with_trace_id, ['updatedData : ', updatedData]);
      return global.Helpers.makeSuccessServiceStatus("User logedout successfully.", {});
    } catch (error: any) {
      global.logs.writelog(apiname_with_trace_id, error.stack, 'ERROR');
      return global.Helpers.makeBadServiceStatus('Something went wrong, please try again later.');
    }
  }
  
}