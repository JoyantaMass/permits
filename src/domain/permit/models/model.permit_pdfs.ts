import { DataTypes, Op } from 'sequelize';
import { Model } from '../../../model';
import { OrdersModel } from "./model.orders";
import { AuthUserModel } from "../../auth/model/model.auth_user_model";

import { IExportOrderPdfRequest } from "../interface/permit_interface";

export class PermitPdfsModel extends Model {
    constructor() {
        super(
            'permit_pdfs',
            {
                id: {
                    type: DataTypes.BIGINT,
                    primaryKey: true,
                    autoIncrement: true,
                },
                fk_auth_user_id: {
                    type: DataTypes.BIGINT,
                    allowNull: false
                },
                fk_order_id: {
                    type: DataTypes.BIGINT,
                    allowNull: false
                },
                permit_id: {
                    type: DataTypes.STRING(100),
                    allowNull: false
                },
                permit_template: {
                    type: DataTypes.TEXT,
                    allowNull: false
                },
                added_timestamp: {
                    type: DataTypes.DATE,
                    allowNull: false,
                    defaultValue: DataTypes.NOW
                }
            },
            {
                schema: 'main',
                timestamps: false,
                freezeTableName: true,
                tableName: 'permit_pdfs'
            }
        );
    }

    initLog() {
        global.logs.logObj.file_name = "V1-PermitModel";
        global.logs.logObj.application = global.path.dirname(__filename) + global.path.basename(__filename);
    }

    public associateWithAuthUserModel() {
        let authUserModel = new AuthUserModel();
        this.Model.belongsTo(authUserModel.Model, {
            targetKey: 'auth_user_id',
            foreignKey: 'fk_auth_user_id'
        });
        return authUserModel;
    }
    public associateWithOrdersModel(){
        let ordersModel = new OrdersModel();
        this.Model.belongsTo(ordersModel.Model, {
            targetKey: 'order_id',
            foreignKey: 'fk_order_id'
        });
        return ordersModel;
    }

    

    public async getExportOrderPdf(reqData: IExportOrderPdfRequest) {

        this.initLog();
        const model_with_trace_id: string = 'getExportOrderPdf - Model - ' + global.Helpers.getTraceID(reqData);
        global.logs.writelog(model_with_trace_id, ['Request : ', JSON.stringify(reqData)]);

        const { order_id, permit_ids } = reqData;
        const whereClause: any = {};

        if (order_id !== undefined && order_id !== null) {
            whereClause.fk_order_id = Number(order_id);
        }

        if (Array.isArray(permit_ids) && permit_ids.length > 0) {
            const trimmedPermitIds = permit_ids.map(id => id.trim());
            whereClause.permit_id = {
                [Op.in]: trimmedPermitIds
            };
        }

        const ordersModel = this.associateWithOrdersModel();
        return new Promise(async (resolve, reject) => {
            await this.Model.findAndCountAll({
                attributes: [
                    'id',
                    'permit_id',
                    'permit_template',
                    'added_timestamp'
                ],
                include: [
                    {
                        model: ordersModel.Model,
                        attributes: [],
                        required: true,
                    },
                ],
                where: whereClause,
                order: [['id', 'DESC']]
            }).then((response: any) => {
                global.logs.writelog(model_with_trace_id, ['getExportOrderPdf Sequelize response:', JSON.stringify(response)]);
                resolve (response);
                // resolve({ files: response });
            }).catch((error: any) => {
                reject(error);
            });
        });
    }
}
