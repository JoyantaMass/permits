import { Request, Response } from "express";
import { AclService } from "../service/acl_service";
import { IcreateUserInterface, IdeleteUserInterface, IrequestgetParmission, IrequestRoleParmission, IRoleDeleteRequest, IRoleListRequest, IRoleRequest, IAssetManagerListControllerRequest, IUserListInterface, IdeleteAssetManagerInterface } from "../interface/acl_interface";

export class AclController {
    private _aclService = new AclService();

    constructor() {

    }

    initLog() {
        global.logs.logObj.file_name = "V1-aclController";
        global.logs.logObj.application = global.path.dirname(__filename) + global.path.basename(__filename);
    }

  /**
   * 
   * @Developer: Anjali Show
   * @Date: 25-06-2025
   * @Function: CREATE UPDATE ROLE
   */
  public createRole = async (request: Request, response: Response) => {
    this.initLog();
    const apiname_with_trace_id: string = 'createRoles' + global.Helpers.getTraceID(request.body);
    try {

      const params:IRoleRequest = {
        role_id: request.body.role_id,
        role_name: request.body.role_name,
        status: request.body.status,
        logged_in_user_id: global.Helpers.decryptId(request.body.loginDetails.verifiedData.param.user_id)
      };

      const serviceResponse = await this._aclService.createRole(params)
      global.logs.writelog(apiname_with_trace_id, serviceResponse, 'serviceResponse');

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
   * @Date: 25-06-2025
   * @Function: ROLE LIST ACCORDICNG TO STATUS
   */
  public roleList = async (request: Request, response: Response) => {
    this.initLog();
    const apiname_with_trace_id: string = 'roleList' + global.Helpers.getTraceID(request.body);
    try {

      const params: IRoleListRequest = {
        status: request.body.status,
      };

      const serviceResponse = await this._aclService.roleList(params)
      global.logs.writelog(apiname_with_trace_id, serviceResponse, 'serviceResponse');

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
   * @Date: 25-06-2025
   * @Function: ROLE DELETE
   */
  public roleDelete = async (request: Request, response: Response) => {
    this.initLog();
    const apiname_with_trace_id: string = 'roleDelete' + global.Helpers.getTraceID(request.body);
    try {

      const params: IRoleDeleteRequest = {
        role_id: request.body.role_id,
      };

      const serviceResponse: any = await this._aclService.roleDelete(params)
      global.logs.writelog(apiname_with_trace_id, serviceResponse, 'serviceResponse');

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
 * @Date: 26-06-2025
 * @Function: Create User
 */
  public createUser = async (request: Request, response: Response) => {
    this.initLog();
    const apiname_with_trace_id: string = 'createUser' + global.Helpers.getTraceID(request.body);
    try {

      const params: IcreateUserInterface = {
        user_id: request.body.user_id,
        user_email: request.body.user_email,
        user_password: request.body.user_password,
        name: request.body.name,
        phone: request.body.phone_no,
        city: request.body.city || null,
        job_title: request.body.job_title || null,
        state: request.body.state || null,
        address1: request.body.address1 || null,
        address2: request.body.address2  || null,
        zipcode: request.body.zipcode  || null,
        role_id: request.body.role_id,
        user_type: request.body.role_id === 1 ? 1 : 2,
        status: request.body.status,
        logged_in_user_id: global.Helpers.decryptId(request.body.loginDetails.verifiedData.param.user_id)
      };

      const serviceResponse: any = await this._aclService.createUser(params)
      global.logs.writelog(apiname_with_trace_id, serviceResponse, 'serviceResponse');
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
 * @Date: 26-06-2025
 * @Function: Delete User
 */
  public deleteUser = async (request: Request, response: Response) => {
    this.initLog();
    const apiname_with_trace_id: string = 'deleteUser' + global.Helpers.getTraceID(request.body);
    try {

      const params: IdeleteUserInterface = {
        user_id: request.body.user_id,
      };

      const serviceResponse: any = await this._aclService.deleteUser(params)
      global.logs.writelog(apiname_with_trace_id, serviceResponse, 'serviceResponse');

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
   * @Date: 26-06-2025
   * @Function: User List
   */
  public userList = async (request: Request, response: Response) => {
    this.initLog();
    const apiname_with_trace_id: string = 'userList' + global.Helpers.getTraceID(request.body);
    try {

      const params: IUserListInterface = {
        logged_in_user_id: global.Helpers.decryptId(request.body.loginDetails.verifiedData.param.user_id)
      };

      const serviceResponse: any = await this._aclService.userList(params)
      global.logs.writelog(apiname_with_trace_id, serviceResponse, 'serviceResponse');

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
   * @Date: 25-06-2025
   * @Function: Add edit role Permission
   */
  public createPermission = async (request: Request, response: Response) => {
    this.initLog();
    const apiname_with_trace_id: string = 'createPermission' + global.Helpers.getTraceID(request.body);
    try {
      
      const userId: string = global.Helpers.decryptId(request.body.loginDetails.verifiedData.param.user_id);
      global.logs.writelog(apiname_with_trace_id, ["userId : ", userId]);

      const params: IrequestRoleParmission = {
        role_id: request.body.role_id,
        permission_details: request.body.permission_details,
        logged_in_user_id: global.Helpers.decryptId(request.body.loginDetails.verifiedData.param.user_id)
      };

      const createPermissionResponse: any = await this._aclService.createPermission(params)
      global.logs.writelog(apiname_with_trace_id, createPermissionResponse, 'serviceResponse');

      if (createPermissionResponse.status) {
        global.Helpers.successStatusBuild(response, createPermissionResponse.data_sets as object, createPermissionResponse.status_message as string)
      } else {
        global.Helpers.badRequestStatusBuild(response, createPermissionResponse.status_message);
      }

    } catch (error: any) {
      global.logs.writelog(apiname_with_trace_id, error, 'ERROR');
      global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
    }
  }
  /**
   * 
   * @Developer: Anjali Show
   * @Date: 25-06-2025
   * @Function: View role Permission
   */
  public getAllPermission = async (request: Request, response: Response) => {
    this.initLog();
    const apiname_with_trace_id: string = 'getAllPermission' + global.Helpers.getTraceID(request.body);
    try {

      const params: IrequestgetParmission = {
        role_id: request.body.role_id,
      };

      const getAllPermissionResponse: any = await this._aclService.getAllPermission(params)
      global.logs.writelog(apiname_with_trace_id, getAllPermissionResponse, 'serviceResponse');

      if (getAllPermissionResponse.status) {
        global.Helpers.successStatusBuild(response, getAllPermissionResponse.data_sets as object, getAllPermissionResponse.status_message as string)
      } else {
        global.Helpers.badRequestStatusBuild(response, getAllPermissionResponse.status_message);
      }
    }catch (error: any) {
      global.logs.writelog(apiname_with_trace_id, error, 'ERROR');
      global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
    }
  }
 

  /**
   * 
   * @Developer: Anjali Show
   * @Date: 08-11-2024
   * @Function: checkAllPermission
   */
  public checkAllPermission = async (request: Request, response: Response) => {
    this.initLog();
    const apiname_with_trace_id: string = 'checkAllPermission' + global.Helpers.getTraceID(request.body);
    try {
      
      const logged_in_user_id: string = global.Helpers.decryptId(request.body.loginDetails.verifiedData.param.user_id);
      global.logs.writelog(apiname_with_trace_id, ["logged_in_user_id : ", logged_in_user_id])
     
      const checkAllPermissionResponse: any = await this._aclService.checkAllPermission(logged_in_user_id)
      global.logs.writelog(apiname_with_trace_id, checkAllPermissionResponse, 'serviceResponse');

      if (checkAllPermissionResponse.status) {
        global.Helpers.successStatusBuild(response, checkAllPermissionResponse.data_sets as object, checkAllPermissionResponse.status_message as string)
      } else {
        global.Helpers.badRequestStatusBuild(response, checkAllPermissionResponse.status_message);
      }

    } catch (error: any) {
      global.logs.writelog(apiname_with_trace_id, error, 'ERROR');
      global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
    }
  }

  /**
  * @Developer: Sougata Bauri
  * @Date: 30-07-2025
  * @Function: User Details
  */
  public userDetailsAdminController = async (request: Request, response: Response) => {
    this.initLog();
    const apiname_with_trace_id: string = 'userDetails' + global.Helpers.getTraceID(request.body);
    try {
      const params: IUserListInterface = {
        logged_in_user_id: global.Helpers.decryptId(request.body.loginDetails.verifiedData.param.user_id)
      };

      const serviceResponse: any = await this._aclService.useradminDetails(params)
      global.logs.writelog(apiname_with_trace_id, serviceResponse, 'serviceResponse');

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




