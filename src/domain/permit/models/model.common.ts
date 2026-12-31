import { DataTypes, Op } from 'sequelize';
import { MasterStatesModel } from '../../master/models/model.master_states';
// import { StatePriceConfigurationModel } from '../../master/models/model.state_price_configuration';
// import { StatePermitCartModel } from '../../master/models/model.state_permit_cart';

export class CommonPermitModel {

    initLog() {
        global.logs.logObj.file_name = "V1-CommonModel";
        global.logs.logObj.application = global.path.dirname(__filename) + global.path.basename(__filename);
    }
    
    public async cartList(reqData: any = {}) {
        this.initLog();
        const model_with_trace_id: string = 'cartList - Model - ' + global.Helpers.getTraceID(reqData);
        global.logs.writelog(model_with_trace_id, ['Request : ', JSON.stringify(reqData)]);

        const stateModel = new MasterStatesModel();
        const statePermitCartModel = stateModel.assocWithStatePermitCartModel();
        const priceConfigModel = stateModel.assocWithStatePriceConfigModel();

        return new Promise(async (resolve, reject) => {
            await stateModel.Model.findAndCountAll({
                attributes: ['state_id', 'state_name', 'code'],
                include: [
                    {
                        model: statePermitCartModel.Model,
                        attributes: ['state_permit_cart_id', 'permit_type', 'permit_category'],
                        required: true
                    },
                    {
                        model: priceConfigModel.Model,
                        attributes: ['permit_fees', 'processing_fees', 'fax_delivery_fees', 'overladen_fees'],
                        where: {
                            // status: 1, // 1 = Enabled
                            fk_state_id: { [Op.col]: 'master_states.state_id' },
                            permit_category: { [Op.col]: 'state_permit_carts.permit_category' },
                            permit_type: { [Op.col]: 'state_permit_carts.permit_type' }
                        },
                        required: true
                    }
                ],
                order: [[statePermitCartModel.Model, 'state_permit_cart_id', 'ASC']],
                raw: true,
                nest: true
            }).then((response: any) => {
                global.logs.writelog(model_with_trace_id, ['cartList Sequelize response:', JSON.stringify(response)]);
                resolve(response);
            }).catch((error: any) => {
                reject(error);
            });
        });
    }
}