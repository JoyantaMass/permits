import { Request, Response } from "express";
import { AclService } from "../service/acl_service";
import { IUserListInterface } from "../interface/acl_interface";

export class AclAppController {
    private _aclService = new AclService();

    constructor() {

    }

    initLog() {
        global.logs.logObj.file_name = "V1-aclController";
        global.logs.logObj.application = global.path.dirname(__filename) + global.path.basename(__filename);
    }

  

 /**
 * @Developer: Sougata Bauri
 * @Date: 30-07-2025
 * @Function: User Details
 */
  public userDetailsAppController = async (request: Request, response: Response) => {
    this.initLog();
    const apiname_with_trace_id: string = 'userDetails' + global.Helpers.getTraceID(request.body);
    try {
      const params: IUserListInterface = {
        logged_in_user_id: global.Helpers.decryptId(request.body.loginDetails.verifiedData.param.user_id)
      };

      const serviceResponse: any = await this._aclService.userAppDetails(params)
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




