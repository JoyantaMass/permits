import { DataTypes, Op } from 'sequelize';
import { Model } from '../../../model';
import { MasterStatesModel } from './model.master_states';
import { FilesModel } from './model.files';
import { IStatePriceConfigurationListRequest, IStatePriceConfigurationUpdateRequest, IStatePermitPriceListRequest } from "../interface/master_interface";

export class StatePriceConfigurationModel extends Model {
    constructor(){
        super(
            'state_price_configuration',
            {
                price_configuration_id: {
                    type: DataTypes.INTEGER,
                    primaryKey: true,
                    autoIncrement: true,
                },
                fk_state_id: {
                    type: DataTypes.INTEGER,
                    allowNull: false
                },
                permit_category: {
                    type: DataTypes.SMALLINT,
                    allowNull: false,
                    defaultValue: 1
                },
                permit_type: {
                    type: DataTypes.SMALLINT,
                    allowNull: false,
                    defaultValue: 0
                },
                permit_fees: {
                    type: DataTypes.DECIMAL(10, 2),
                    allowNull: false,
                    defaultValue: 0
                },
                processing_fees: {
                    type: DataTypes.DECIMAL(10, 2),
                    allowNull: false,
                    defaultValue: 0
                },
                fax_delivery_fees: {
                    type: DataTypes.DECIMAL(10, 2),
                    allowNull: false,
                    defaultValue: 0
                },
                overladen_fees: {
                    type: DataTypes.DECIMAL(10, 2),
                    allowNull: false,
                    defaultValue: 0
                },
                validity_period: {
                    type: DataTypes.SMALLINT,
                    allowNull: false,
                    defaultValue: 0
                },
                status: {
                    type: DataTypes.SMALLINT,
                    allowNull: false,
                    defaultValue: 0
                },
                added_timestamp: {
                    type: DataTypes.DATE,
                    defaultValue: DataTypes.NOW
                },
                updated_timestamp: {
                    type: DataTypes.DATE,
                    allowNull: true
                }
            },
            {
                schema: 'main',
                timestamps: false,
                freezeTableName: true,
                tableName: 'state_price_configuration'
            },
        );
    }

    public assocWithMasterStatesModel(){
        let masterStatesModel = new MasterStatesModel();
        const assocKey = masterStatesModel.Model.name;
        if (!this.Model.associations?.[assocKey]) {
            this.Model.belongsTo(masterStatesModel.Model, {
                foreignKey: 'fk_state_id',
                targetKey: 'state_id'
            });
        }
        return masterStatesModel;
    }

    public assocWithFilesModel() {
        const filesModel = new FilesModel();
        const assocKey = filesModel.Model.name;
        if (!this.Model.associations?.[assocKey]) {
            this.Model.hasOne(filesModel.Model, {
                sourceKey: 'price_configuration_id',
                foreignKey: 'price_configuration_id'
            });
        }
        return filesModel;
    }


    public async getStatePriceConfigurationList(reqData: IStatePriceConfigurationListRequest) {
        const { state_id } = reqData;
        const trimmed = String(state_id).trim();
        const whereClause: any = {fk_state_id: Number(trimmed)};
        let sortBy = 'price_configuration_id';
        let sortDir = 'ASC';        

        return new Promise(async (resolve, reject) => {
            await this.Model.findAndCountAll({
                where: whereClause,
                include: [
                    // {
                    //     model: this.assocWithMasterStatesModel().Model,
                    //     required: true,
                    // },
                    {
                        model: this.assocWithFilesModel().Model,
                        required: false,
                    },
                ],
                subQuery: false,
                distinct: true,
                order: [[sortBy, sortDir]]
            }).then((response: { [key: string]: object }) => {
                resolve(response)
            }).catch((error: any) => {
                reject(error)
            })
        });       
    }

    // public async UpdateStatePriceConfiguration(
    //     reqData: IStatePriceConfigurationUpdateRequest
    // ): Promise<{ [key: string]: any }> {
    //     const { state_id, compliance_report_period, permits_price_configuration } = reqData;

    //     return new Promise(async (resolve, reject) => {
    //         const updatedIds: number[] = [];            

    //         await Promise.all(
    //             permits_price_configuration.map(async (elm: any) => {
    //                 const config_id = Number(elm.price_configuration_id);
    //                 const configData: any = {
    //                     permit_category: Number(elm.permit_category),
    //                     permit_type: Number(elm.permit_type),
    //                     permit_fees: Number(elm.permit_fees ?? 0).toFixed(2),
    //                     processing_fees: Number(elm.processing_fees ?? 0).toFixed(2),
    //                     fax_delivery_fees: Number(elm.fax_delivery_fees ?? 0).toFixed(2),
    //                     overladen_fees: Number(elm.overladen_fees ?? 0).toFixed(2),
    //                     validity_period: Number(elm.validity_period),
    //                     status: Number(elm.status),
    //                     updated_timestamp: new Date()
    //                 };

    //                 const configUpdate: any = await this.updateAnyRecord(
    //                     configData,
    //                     {
    //                         where: {
    //                             price_configuration_id: config_id,
    //                             fk_state_id: Number(state_id),
    //                         },
    //                     }
    //                 );

    //                 if (configUpdate?.[0] === 1) {
    //                     updatedIds.push(config_id);
    //                 }
    //             })
    //         )
    //             .then(() => {
    //                 const response = {
    //                     updated_count: updatedIds.length,
    //                     price_configuration_ids: updatedIds,
    //                 };
    //                 resolve(response);
    //             })
    //             .catch((error: any) => {
    //                 reject(error);
    //             });
    //     });
    // }
    public async UpdateStatePriceConfiguration(
        reqData: IStatePriceConfigurationUpdateRequest
    ): Promise<{ [key: string]: any }> {
        const { state_id, compliance_report_period, permits_price_configuration } = reqData;

        return new Promise(async (resolve, reject) => {
            const updatedIds: number[] = [];
            const tasks: Promise<any>[] = [];

            if (
                compliance_report_period !== undefined &&
                compliance_report_period !== null &&
                String(compliance_report_period).trim() !== ""
            ) {
                const stateUpdateTask = async () => {
                    await this.assocWithMasterStatesModel().updateAnyRecord(
                        {
                            compliance_report_period: Number(compliance_report_period),
                            updated_timestamp: new Date(),
                        },
                        {
                            where: {
                                state_id: Number(state_id),
                            },
                        }
                    );
                };

                tasks.push(stateUpdateTask());
            }

            
            for (const elm of permits_price_configuration) {
                const config_id = Number(elm.price_configuration_id);
                const configData: any = {
                    permit_category: Number(elm.permit_category), // 1=> Fuel, 2=> Trip, 3=> Combo Trip
                    permit_type: Number(elm.permit_type), // 1=> Instant, 2=> Click
                    permit_fees: Number(elm.permit_fees ?? 0).toFixed(2),
                    processing_fees: Number(elm.processing_fees ?? 0).toFixed(2),
                    fax_delivery_fees: Number(elm.fax_delivery_fees ?? 0).toFixed(2),
                    overladen_fees: Number(elm.overladen_fees ?? 0).toFixed(2),
                    validity_period: Number(elm.validity_period), // 1=> 3 Days(72 Hours), 7=> 7 Days, 30=> 30 Days, 90=> 90 Days
                    status: Number(elm.status), // 1=> Enabled, 0=> Disabled
                    updated_timestamp: new Date(),
                };

                const configUpdateTask = async () => {
                    const configUpdate: any = await this.updateAnyRecord(
                        configData,
                        {
                            where: {
                                price_configuration_id: config_id,
                                fk_state_id: Number(state_id),
                            },
                        }
                    );

                    if (configUpdate?.[0] === 1) {
                        updatedIds.push(config_id);
                    }
                };

                tasks.push(configUpdateTask());
            }

            
            await Promise.all(tasks)
                .then(() => {
                    const response = {
                        updated_count: updatedIds.length,
                        price_configuration_ids: updatedIds,
                    };
                    resolve(response);
                })
                .catch((error: any) => {
                    reject(error);
                });
        });
    }


    public async getStatePermitPriceList(reqData: IStatePermitPriceListRequest) {
        const { state_id } = reqData;
        const trimmed = String(state_id).trim();
        const whereClause: any = {
            fk_state_id: Number(trimmed)
        };
        let sortBy = 'price_configuration_id';
        let sortDir = 'ASC';        

        return new Promise(async (resolve, reject) => {
            // const masterStatesModel = this.assocWithMasterStatesModel();
            await this.Model.findAndCountAll({
                attributes: ['permit_category', 'permit_type', 'permit_fees', 'processing_fees', 'fax_delivery_fees', 'overladen_fees'],
                where: whereClause,
                // include: [
                //     {
                //         model: masterStatesModel.Model,
                //         attributes: [],
                //         where: { 
                //             status: 1
                //         },
                //         required: true
                //     }
                // ],
                order: [[sortBy, sortDir]]
            }).then((response: { [key: string]: object }) => {
                resolve(response)
            }).catch((error: any) => {
                reject(error)
            })
        });       
    }

}