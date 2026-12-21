import { Request, Response } from "express";
import { NotificationService } from "../service/notification_service";
import { INotificationDeleteRequest, INotificationListRequest } from "../interface/notification_interface";

export class NotificationControllerApp {
  private _notificationService = new NotificationService();

  constructor() { }

  initLog() {
    global.logs.logObj.file_name = "V1-NotificationControllerAdmin";
    global.logs.logObj.application = global.path.dirname(__filename) + global.path.basename(__filename);
  }


  /**
   * 
   * @Developer: Anjali Show
   * @Date: 2025-10-10
   * @Function: Notification List
  */
  public notificationListController = async (request: Request, response: Response) => {
    this.initLog();
    const apiname_with_trace_id: string = 'notificationListController - ' + global.Helpers.getTraceID(request);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', request.body]);
    
    try {
      global.logs.writelog(apiname_with_trace_id, ["Request Body:", JSON.stringify(request.body)]);

      // REQUEST OBJECT ACCORDING TO REQUIREMENT
      const requestParam: INotificationListRequest = {
        first: request.body.first,
        rows: request.body.rows,
        logged_in_user_id: global.Helpers.decryptId(request.body.loginDetails.verifiedData.param.user_id)
      };

      const categoryListResponse: any = await this._notificationService.notificationListService(requestParam);
      global.logs.writelog(apiname_with_trace_id, ["Service Response:", JSON.stringify(categoryListResponse)]);

      if (categoryListResponse.status) {
        global.logs.writelog(apiname_with_trace_id, ["Success Response:", JSON.stringify(categoryListResponse.data_sets)]);
        return global.Helpers.successStatusBuild(response, categoryListResponse.data_sets, categoryListResponse.status_message);
      } else {
        global.logs.writelog(apiname_with_trace_id, ["Error Response:", categoryListResponse.status_message], 'ERROR');
        return global.Helpers.badRequestStatusBuild(response, categoryListResponse.status_message);
      }
    } catch (error: any) {
      global.logs.writelog(apiname_with_trace_id, ["Error Details:", JSON.stringify(error)], 'ERROR');
      global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
    }
  }

 /**
   * 
   * @Developer: Anjali Show
   * @Date: 2025-10-10
   * @Function: Notification Delete
  */
  public notificationDeleteController = async (request: Request, response: Response) => {
    this.initLog();
    const apiname_with_trace_id: string = 'notificationDeleteController - ' + global.Helpers.getTraceID(request);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', request.body]);
    
    try {
      global.logs.writelog(apiname_with_trace_id, ["Request Body:", JSON.stringify(request.body)]);

      // REQUEST OBJECT ACCORDING TO REQUIREMENT
      const requestParam: INotificationDeleteRequest = {
        id: request.body.id,
        logged_in_user_id: global.Helpers.decryptId(request.body.loginDetails.verifiedData.param.user_id)
      };

      const categoryDeleteResponse: any = await this._notificationService.notificationDeleteService(requestParam);
      global.logs.writelog(apiname_with_trace_id, ["Service Response:", JSON.stringify(categoryDeleteResponse)]);

      if (categoryDeleteResponse.status) {
        global.logs.writelog(apiname_with_trace_id, ["Success Response:", JSON.stringify(categoryDeleteResponse.data_sets)]);
        return global.Helpers.successStatusBuild(response, categoryDeleteResponse.data_sets, categoryDeleteResponse.status_message);
      } else {
        global.logs.writelog(apiname_with_trace_id, ["Error Response:", categoryDeleteResponse.status_message], 'ERROR');
        return global.Helpers.badRequestStatusBuild(response, categoryDeleteResponse.status_message);
      }
    } catch (error: any) {
      global.logs.writelog(apiname_with_trace_id, ["Error Details:", JSON.stringify(error)], 'ERROR');
      global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
    }
  }

} 