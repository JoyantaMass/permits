import { Op, where } from "sequelize";
import { IExportOrderPdfRequest } from "../interface/permit_interface";

import { OrdersModel } from "../models//model.orders";
import { PermitPdfsModel } from "../models/model.permit_pdfs";
import { CommonPermitModel } from '../models/model.common';


export class PermitService {

    private _ordersModel = new OrdersModel();
    private _permitPdfsModel = new PermitPdfsModel();
    private _commonPermitModel = new CommonPermitModel();

    initLog() {
        global.logs.logObj.file_name = "V1-PermitService";
        global.logs.logObj.application = global.path.dirname(__filename) + global.path.basename(__filename);
    }

    async getExportOrderPdfService(reqData: IExportOrderPdfRequest) {
        this.initLog();
        const apiname_with_trace_id: string = 'getExportOrderPdfService - ' + global.Helpers.getTraceID(reqData);
        global.logs.writelog(apiname_with_trace_id, ['Request : ', JSON.stringify(reqData)]);

        try {
            const existingOrder: any = await this._ordersModel.findByAnyOne({
                attributes: ['order_number'],
                where: { order_id: Number(reqData.order_id) },
                raw: true
            });
            global.logs.writelog(apiname_with_trace_id, ['Find existing order result:', JSON.stringify(existingOrder)]);

            console.log("\n\n=====Existing Order=====\n\n"+JSON.stringify(existingOrder));

            if (!existingOrder) {
                global.logs.writelog(apiname_with_trace_id, ['Order not found:', reqData.order_id], 'ERROR');
                return global.Helpers.makeBadServiceStatus("Invalid Order!");
            }

            let response: any = {
                files: []
            };

            // GET PERMIT PDF LIST
            const { count, rows }: any = await this._permitPdfsModel.getExportOrderPdf(reqData);
            global.logs.writelog(apiname_with_trace_id, ['Permit exportOrderPdf response:', JSON.stringify({ count, rows })]);

            console.log("\n\n=======Actual Response========\n\n"+"Count: "+count+"\n\n"+JSON.stringify(rows));

            if (!rows || rows.length === 0) {
                global.logs.writelog(apiname_with_trace_id, ['No permit PDFs found for order_id:', reqData.order_id], 'ERROR');
                return global.Helpers.makeBadServiceStatus("No permit PDFs found for the given order and permit IDs.");
            }

            // response.files = rows.map((elm: any) => {
            //     return {
            //         id: elm.id,
            //         permit_id: elm.permit_id,
            //         permit_template: elm.permit_template,
            //         added_timestamp: elm.added_timestamp,
            //     };
            // });
            response.files = rows;

            return global.Helpers.makeSuccessServiceStatus(`Permit export order pdf list fetched successfully.`, response);

        } catch (err: any) {
            global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.message, err.stack], 'ERROR');
            return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
        }
    }



    async getCartListService(reqData: any = {}) {
        this.initLog();
        const apiname_with_trace_id: string = 'getCartListService - ' + global.Helpers.getTraceID(reqData);
        global.logs.writelog(apiname_with_trace_id, ['Request : ', JSON.stringify(reqData)]);

        try {
            let response: any = {
                count: 0,
                rows: []
            };

            // GET CART LIST
            const { count, rows }: any = await this._commonPermitModel.cartList(reqData);
            global.logs.writelog(apiname_with_trace_id, ['Cart list response:', JSON.stringify({ count, rows })]);

            console.log("\n\n=======Actual Response========\n\n"+"Count: "+count+"\n\n"+JSON.stringify(rows));

            response.count = count;

            if (Array.isArray(rows) && rows.length > 0) {
                response.rows = rows.map((elm: any) => {
                    const cart = elm.state_permit_carts || elm.state_permit_cart;
                    const price = elm.state_price_configurations || elm.state_price_configuration;

                    const permitFee = Number(price.permit_fees || 0);
                    const processingFee = Number(price.processing_fees || 0);
                    const faxDeliveryFee = Number(price.fax_delivery_fees || 0);
                    const overladenFee = Number(price.overladen_fees || 0);

                    return {
                        cart_id: Number(cart.state_permit_cart_id),
                        state_id: Number(elm.state_id),
                        state_name: elm.state_name,
                        code: elm.code,
                        permit_fee: permitFee,
                        permit_type: Number(cart.permit_type),
                        permit_category: Number(cart.permit_category),
                        processing_fee: processingFee,
                        fax_delivery_fee: faxDeliveryFee,
                        overladen_fee: overladenFee,
                        permit_total: Number(permitFee + processingFee + faxDeliveryFee + overladenFee)
                    };
                });
            } else {
                global.logs.writelog(apiname_with_trace_id, ['No cart list found:', JSON.stringify(reqData)], 'ERROR');
                return global.Helpers.makeBadServiceStatus("No cart list found!");
            }

            return global.Helpers.makeSuccessServiceStatus(`Cart list fetched successfully.`, response);

        } catch (err: any) {
            global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.message, err.stack], 'ERROR');
            return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
        }
    }

}