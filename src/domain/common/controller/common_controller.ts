import { Request, Response } from "express";
import { CommonService } from "../service/common_service";

export class CommonController {
  private _commonService = new CommonService();

  constructor() { }

  initLog() {
    global.logs.logObj.file_name = "V1-CommonController";
    global.logs.logObj.application = global.path.dirname(__filename) + global.path.basename(__filename);
  }


  public statePermitMapListController = async (request: Request, response: Response) => {
    // console.log(JSON.stringify(request.body));
    this.initLog();
    const apiname_with_trace_id: string = 'statePermitMapListController - ' + global.Helpers.getTraceID(request);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', JSON.stringify(request.body || {})]);

    try {
      const requestParam: any = request.body || {};
      const statePermitMapListResponse: any = await this._commonService.getStatePermitMapListService(requestParam);
      global.logs.writelog(apiname_with_trace_id, ["Service Response:", JSON.stringify(statePermitMapListResponse)]);
      // console.log(JSON.stringify(statePermitMapListResponse));

      if (statePermitMapListResponse.status) {
        global.logs.writelog(apiname_with_trace_id, ["Success Response:", JSON.stringify(statePermitMapListResponse.data_sets)]);
        return global.Helpers.successStatusBuild(response, statePermitMapListResponse.data_sets, statePermitMapListResponse.status_message);
      } else {
        global.logs.writelog(apiname_with_trace_id, ["Error Response:", statePermitMapListResponse.status_message], 'ERROR');
        return global.Helpers.badRequestStatusBuild(response, statePermitMapListResponse.status_message);
      }
    } catch (error: any) {
      global.logs.writelog(apiname_with_trace_id, ["Error Details:", error?.message || JSON.stringify(error), error?.stack], 'ERROR');
      return global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
    }
  }
  
} 