import { Request, Response } from "express";
import { PermitService } from "../service/permit_service";
import { IExportOrderPdfRequest } from "../interface/permit_interface";

export class PermitControllerWeb {
    private _permitService = new PermitService();

    constructor() { }

    initLog() {
        global.logs.logObj.file_name = "V1-PermitControllerWeb";
        global.logs.logObj.application = global.path.dirname(__filename) + global.path.basename(__filename);
    }

    public exportOrderPdfController = async (request: Request, response: Response) => {
        // console.log(JSON.stringify(request.body));
        this.initLog();
        const apiname_with_trace_id: string = 'exportOrderPdfController - ' + global.Helpers.getTraceID(request);
        global.logs.writelog(apiname_with_trace_id, ['Request : ', request.body]);
        
        try{
            const requestParam: IExportOrderPdfRequest = {
                        order_id: request.body.order_id,
                        permit_ids: request.body.permit_ids
                    };
            const exportOrderPdfListResponse: any = await this._permitService.getExportOrderPdfService(requestParam);
            global.logs.writelog(apiname_with_trace_id, ["Service Response:", JSON.stringify(exportOrderPdfListResponse)]);
            // console.log(JSON.stringify(stateListResponse));

            if (exportOrderPdfListResponse.status) {
                global.logs.writelog(apiname_with_trace_id, ["Success Response:", JSON.stringify(exportOrderPdfListResponse.data_sets)]);
                return global.Helpers.successStatusBuild(response, exportOrderPdfListResponse.data_sets, exportOrderPdfListResponse.status_message);
            } else {
                global.logs.writelog(apiname_with_trace_id, ["Error Response:", exportOrderPdfListResponse.status_message], 'ERROR');
                return global.Helpers.badRequestStatusBuild(response, exportOrderPdfListResponse.status_message);
            }
        } catch (error: any) {
            console.log(error);
            global.logs.writelog(apiname_with_trace_id, ["Error Details:", JSON.stringify(error)], 'ERROR');
            global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
        }
    }


    public cartListController = async (request: Request, response: Response) => {
        // console.log(JSON.stringify(request.body));
        this.initLog();
        const apiname_with_trace_id: string = 'cartListController - ' + global.Helpers.getTraceID(request);
        global.logs.writelog(apiname_with_trace_id, ['Request : ', JSON.stringify(request.body || {})]);

        try {
            const requestParam: any = request.body || {};
            const cartListResponse: any = await this._permitService.getCartListService(requestParam);
            global.logs.writelog(apiname_with_trace_id, ["Service Response:", JSON.stringify(cartListResponse)]);
            // console.log(JSON.stringify(statePermitMapListResponse));

            if (cartListResponse.status) {
                global.logs.writelog(apiname_with_trace_id, ["Success Response:", JSON.stringify(cartListResponse.data_sets)]);
                return global.Helpers.successStatusBuild(response, cartListResponse.data_sets, cartListResponse.status_message);
            } else {
                global.logs.writelog(apiname_with_trace_id, ["Error Response:", cartListResponse.status_message], 'ERROR');
                return global.Helpers.badRequestStatusBuild(response, cartListResponse.status_message);
            }
        } catch (error: any) {
            global.logs.writelog(apiname_with_trace_id, ["Error Details:", error?.message || JSON.stringify(error), error?.stack], 'ERROR');
            return global.Helpers.badRequestStatusBuild(response, 'Something went wrong. Please try again');
        }
    }
}