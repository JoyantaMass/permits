import { Request, Response } from "express";
import { MasterService } from "../service/master_service";
import { IColorListControllerRequest} from "../interface/master_interface";

export class MasterControllerApp {
  private _masterService = new MasterService();

  constructor() { }

  initLog() {
    global.logs.logObj.file_name = "V1-MasterControllerAdmin";
    global.logs.logObj.application = global.path.dirname(__filename) + global.path.basename(__filename);
  }


  /**
   * 
   * @Developer: Anjali Show
   * @Date: 2025-01-01
   * @Function: Color List Controller with pagination and sorting 
  */
  public colorListController = async (request: Request, response: Response) => {
    this.initLog();
    const apiname_with_trace_id: string = 'colourListController - ' + global.Helpers.getTraceID(request);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', request.body]);
    
    try {
      global.logs.writelog(apiname_with_trace_id, ["Request Body:", JSON.stringify(request.body)]);

      // REQUEST OBJECT ACCORDING TO REQUIREMENT
      const requestParam: IColorListControllerRequest = {
        first: request.body.first,
        rows: request.body.rows,
        status: request.body.status,
        globalFilter: request.body.globalFilter,
        sortOrder: request.body.sortOrder,
        sortField: request.body.sortField
      };

      const colorListResponse: any = await this._masterService.getColorListService(requestParam);
      global.logs.writelog(apiname_with_trace_id, ["Service Response:", JSON.stringify(colorListResponse)]);

      if (colorListResponse.status) {
        global.logs.writelog(apiname_with_trace_id, ["Success Response:", JSON.stringify(colorListResponse.data_sets)]);
        return global.Helpers.successStatusBuild(response, colorListResponse.data_sets, colorListResponse.status_message);
      } else {
        global.logs.writelog(apiname_with_trace_id, ["Error Response:", colorListResponse.status_message], 'ERROR');
        return global.Helpers.badRequestStatusBuild(response, colorListResponse.status_message);
      }
    } catch (error: any) {
      global.logs.writelog(apiname_with_trace_id, ["Error Details:", JSON.stringify(error)], 'ERROR');
      global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
    }
  }
} 