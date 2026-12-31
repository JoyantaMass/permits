import { DataTypes, Op } from 'sequelize';
import { MasterStatesModel } from '../../master/models/model.master_states';
import { StatePriceConfigurationModel } from '../../master/models/model.state_price_configuration';

export class CommonModel {

    initLog() {
        global.logs.logObj.file_name = "V1-CommonModel";
        global.logs.logObj.application = global.path.dirname(__filename) + global.path.basename(__filename);
    }
    
    public async statePermitMapList(reqData: any = {}) {
        this.initLog();
        const model_with_trace_id: string = 'statePermitMapList - Model - ' + global.Helpers.getTraceID(reqData);
        global.logs.writelog(model_with_trace_id, ['Request : ', JSON.stringify(reqData)]);

        // const whereClause: any = {};
        const sortBy = 'state_id';
        const sortOrder = 1;
        const sortDir = global.Helpers.SortOrder(sortOrder || -1, 'DESC');

        const stateModel = new MasterStatesModel();
        const priceConfigModel = stateModel.assocWithStatePriceConfigModel();

        return new Promise(async (resolve, reject) => {
            await stateModel.Model.findAndCountAll({
                attributes: ['state_id', 'state_name', 'code', 'status'],
                // where: whereClause,
                include: [
                    {
                        model: priceConfigModel.Model,
                        attributes: ['permit_type'],
                        where: {
                            // status: 1, // 1 = Enabled, 0 = Disabled
                            permit_type: { [Op.in]: [1, 2] }        // 1 = Instant, 2 = Click
                        },
                        required: true
                    }
                ],
                order: [[sortBy, sortDir]],
                raw: true,
                nest: true
            }).then((response: any) => {
                global.logs.writelog(model_with_trace_id, ['statePermitMapList Sequelize response:', JSON.stringify(response)]);
                resolve(response);
            }).catch((error: any) => {
                reject(error);
            });
        });
    }
}