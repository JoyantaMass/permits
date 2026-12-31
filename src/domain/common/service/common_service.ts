import { Op, where } from "sequelize";

import { CommonModel } from '../models/model.common';

export class CommonService {

  private _commonModel = new CommonModel();


  initLog() {
    global.logs.logObj.file_name = "V1-CommonService";
    global.logs.logObj.application = global.path.dirname(__filename) + global.path.basename(__filename);
  }

  

  async getStatePermitMapListService(reqData: any = {}) {
    this.initLog();
    const apiname_with_trace_id: string = 'getStatePermitMapListService - ' + global.Helpers.getTraceID(reqData);
    global.logs.writelog(apiname_with_trace_id, ['Request : ', JSON.stringify(reqData)]);

    try {
        let response: any = {
            count: 0,
            rows: []
        };

        // GET STATE PERMIT MAP LIST
        const { count, rows }: any = await this._commonModel.statePermitMapList(reqData);
        global.logs.writelog(apiname_with_trace_id, ['State Permit Map list response:', JSON.stringify({ count, rows })]);

        console.log("\n\n=======Actual Response========\n\n"+"Count: "+count+"\n\n"+JSON.stringify(rows));

        response.count = count;

        if (Array.isArray(rows) && rows.length > 0) {
            response.rows = rows.map((elm: any) => {
                const stateId = Number(elm.state_id);
                return {
                    state_id: stateId,
                    code: elm.code,
                    permit_type: Number(elm.state_price_configurations.permit_type),
                    display_name_slug: "state-" + stateId,
                    is_published: Number(elm.status),
                };
            });
        } else {
            global.logs.writelog(apiname_with_trace_id, ['No State Permit Map list found:', JSON.stringify(reqData)], 'ERROR');
            return global.Helpers.makeBadServiceStatus("No State Permit Map list found!");
        }

        return global.Helpers.makeSuccessServiceStatus(`State Permit Map list fetched successfully.`, response);

    } catch (err: any) {
        global.logs.writelog(apiname_with_trace_id, ["ERROR:", err.message, err.stack], 'ERROR');
        return global.Helpers.makeBadServiceStatus("Something went wrong, please try again later.");
    }
  }

} 