import { INotificationDeleteRequest, INotificationListRequest, INotificationListResponse } from '../interface/notification_interface';
import { UserPushNotificationModel } from '../models/model.user_push_notification';
import { AuthUserLoginModel } from '../../auth/model/model.auth_user_login';
import * as admin from "firebase-admin";
import { Op } from 'sequelize';
export class NotificationService {
  private _userPushNotificationModel = new UserPushNotificationModel();
  private _authUserLoginModel = new AuthUserLoginModel();

  initLog() {
    global.logs.logObj.file_name = "V1-NotificationService";
    global.logs.logObj.application = global.path.dirname(__filename) + global.path.basename(__filename);
  }

  /**
  *
  * @Developer: Anjali Show
  * @Date: 2025-10-10
  * @Function: Notification List Service
  */
  async notificationListService(reqData: INotificationListRequest) {
    this.initLog();
    const apiname_with_trace_id: string = 'getFaqListService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', JSON.stringify(reqData)]);

    try {
      let response: INotificationListResponse = {
        count: 0,
        rows: []
      };

      // GET FAQ LIST WITH PAGINATION, SORTING AND FILTERING
      let result: any = await this._userPushNotificationModel.getList(reqData);
      global.logs.writelog(apiname_with_trace_id, ['FAQ list response:', result]);
      result = JSON.parse(JSON.stringify(result));

      response.count = result.count;
      response.rows = result.rows.map((elm: any) => {
        return {
          id: Number(elm.notification_id),
          title: elm.title,
          body: elm.message,
          time: global.Helpers.toISTWithMs(elm.created_at, "YYYY-MM-DDTHH:mm:ss.SSSZ") 
        }
      });
      
      return global.Helpers.makeSuccessServiceStatus(`Notification list fetched successfully.`, response);

    } catch (err: any) {
      global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.message, err.stack], 'ERROR');
      return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }

  /**
   *
   * @Developer: Assistant
   * @Date: 2025-01-01
   * @Function: Delete FAQ
   */
  async notificationDeleteService(reqData: INotificationDeleteRequest) {
    this.initLog();
    const apiname_with_trace_id: string = 'notificationDeleteService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request:', JSON.stringify(reqData)]);

    try {
      let deleteData = 0;

      if (reqData.id == 0) { // remove all

        // DELETING DATA FROM FAQ ITEMS TABLE ACCORDING TO THE FAQ ID GETTING FROM REQUEST
        deleteData = await this._userPushNotificationModel.deleteByAny({ fk_auth_user_id: reqData.logged_in_user_id });
        global.logs.writelog(apiname_with_trace_id, ["deleteData:", deleteData]);

      } else { // remove specific

        // DELETING DATA FROM FAQ ITEMS TABLE ACCORDING TO THE FAQ ID GETTING FROM REQUEST
        deleteData = await this._userPushNotificationModel.deleteByAny({ notification_id: reqData.id, fk_auth_user_id: reqData.logged_in_user_id });
        global.logs.writelog(apiname_with_trace_id, ["deleteData:", deleteData]);

      }

      if (deleteData) {
        return global.Helpers.makeSuccessServiceStatus(`Notification removed successfully.`, {});
      } else {
        return global.Helpers.makeBadServiceStatus(`Notification failed to remove.`);
      }


    } catch (err: any) {
      global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.message, err.stack], 'ERROR');
      return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }

    /**
     * @Developer: Anjali Show
     * @Date: 24-09-2025
     * @Function: Common function to save user notifications
    */
    saveUserNotifications = async (logged_in_user_id: string | undefined, notificationMessageBody: any, notificationBody: { title: string; body: string }, otherMembersId: string[], action: string,): Promise<any> => {
      this.initLog();
      const apiname_with_trace_id: string = 'saveUserNotifications - ' + global.Helpers.getTraceID({ notificationMessageBody, notificationBody });
      global.logs.writelog(apiname_with_trace_id, ['Request : ', { notificationMessageBody, notificationBody }]);
  
      try {
          /* Fetch all logged in device tokens by otherMembers fk_auth_user_id from auth_user_login table */
          const deviceTokens: any = await this._authUserLoginModel.findAllByAny({
              attributes: ['device_token', 'fk_auth_user_id', 'device_uid', 'device_os'],
              where: { fk_auth_user_id: { [Op.in]: otherMembersId }, is_logged_in: 1 },
              raw: true
          });
          global.logs.writelog(apiname_with_trace_id, ['deviceTokens : ', deviceTokens]);
  
          /* Send push notification */
          if (deviceTokens.length > 0) {
              for (let value of deviceTokens) {
                  if (value.device_token == null) {
                      continue;
                  };
                  try {
                      const message = {
                          notification: notificationBody,
                          data: {
                              messageId: Date.now().toString(),
                              messageBody: JSON.stringify(notificationMessageBody)
                          },
                          token: value.device_token
                      };
  
                      admin.messaging().send(message)
                          .then(async (response: any) => {
                              global.logs.writelog(apiname_with_trace_id, ["PUSH NOTOFICATION RESPONSE:", response]);
                              /* Insert into user_push_notication table */
                              const saveNotifications: any = await this._userPushNotificationModel.addNewRecord({ fk_auth_user_id: value.fk_auth_user_id, action_id: action, device_uid: value.device_uid, read_status: 0, title: notificationBody.title, message: notificationBody.body, send_to_device_type: value.device_os, send_by: logged_in_user_id, message_id: response })
                              global.logs.writelog(apiname_with_trace_id, ['saveNotifications : ', saveNotifications])
                          })
                          .catch((error: any) => {
                              global.logs.writelog(apiname_with_trace_id, ["ERROR:", error.stack]);
                          });
  
                     } catch (error: any) {
                      global.logs.writelog(apiname_with_trace_id, ["ERROR:", error.stack]);
                  }
              }
          };
  
      } catch (error: any) {
          global.logs.writelog(apiname_with_trace_id, ["ERROR:", error.stack]);
          return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
      }
  }
} 