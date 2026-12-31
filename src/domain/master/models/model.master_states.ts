import { DataTypes, Op } from 'sequelize';
import { Model } from '../../../model';
import { StatePriceConfigurationModel } from './model.state_price_configuration';
import { StatePermitCartModel } from './model.state_permit_cart';


import { IStateListControllerRequest, IStatePermitListRequest } from "../interface/master_interface";

export class MasterStatesModel extends Model {
    constructor(){
        super(
            'master_states',
            {
                state_id: {
                    type: DataTypes.INTEGER,
                    primaryKey: true,
                    autoIncrement: true,
                },
                state_name: {
                    type: DataTypes.STRING(50),
                    unique: true,
                },
                fuel_permit_stock: {
                    type: DataTypes.SMALLINT,
                    allowNull: false,
                    defaultValue: 0
                },
                trip_permit_stock: {
                    type: DataTypes.SMALLINT,
                    allowNull: false,
                    defaultValue: 0
                },
                combo_permit_stock: {
                    type: DataTypes.SMALLINT,
                    allowNull: false,
                    defaultValue: 0
                },
                configuration_status: {
                    type: DataTypes.SMALLINT,
                    allowNull: false,
                    defaultValue: 2
                },
                code: {
                    type: DataTypes.STRING(20),
                    unique: true,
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
                },
                compliance_report_period: {
                    type: DataTypes.SMALLINT,
                    allowNull: false,
                    defaultValue: 0
                },
            },
            {
                schema: 'main',
                timestamps: false,
                freezeTableName: true,
                tableName: 'master_states'
            },
        );
    }

    public assocWithStatePriceConfigModel() {
        const priceConfigModel = new StatePriceConfigurationModel();
        const assocKey = priceConfigModel.Model.name;

        if (!this.Model.associations?.[assocKey]) {
            this.Model.hasMany(priceConfigModel.Model, {
                sourceKey: 'state_id',
                foreignKey: 'fk_state_id'
            });
        }

        return priceConfigModel;
    }

    public assocWithStatePermitCartModel() {
        const statePermitCartModel = new StatePermitCartModel();
        const assocKey = statePermitCartModel.Model.name;

        if (!this.Model.associations?.[assocKey]) {
            this.Model.hasMany(statePermitCartModel.Model, {
                sourceKey: 'state_id',
                foreignKey: 'fk_state_id'
            });
        }

        return statePermitCartModel;
    }

    public async getStateList(reqData: IStateListControllerRequest) {
        const { first, rows, sortField, sortOrder, filters, globalFilter } = reqData;
        const whereClause: any = {};
        let sortBy = 'state_name';
        
        let orConditions: any = [];
        if(globalFilter && globalFilter.trim())
        {
            const trimmed = String(globalFilter).trim();
            // whereClause[Op.or] = [
            //     {'$master_states.state_name$': { [Op.iLike]: `%${trimmed}%` } },
            //     {'$master_states.fuel_permit_stock$': { [Op.iLike]: `%${trimmed}%` } },
            //     {'$master_states.trip_permit_stock$': { [Op.iLike]: `%${trimmed}%` } },
            // ];

                             
            const numericFilter = Number(trimmed);
            if (trimmed !== '') {
                if(Number.isInteger(numericFilter))
                {
                    orConditions.push(
                        { '$master_states.fuel_permit_stock$': numericFilter },
                        { '$master_states.trip_permit_stock$': numericFilter },
                        { '$master_states.combo_permit_stock$': numericFilter }
                    );
                }else
                {
                    orConditions = [
                        { '$master_states.state_name$': { [Op.iLike]: `%${globalFilter}%` } }
                    ];
                }
                

                
            }

            whereClause[Op.or] = orConditions;
        }

        if (filters && filters.permit_type !== undefined) {
            const trimmed2 = String(filters.permit_type).trim();
            const numericFilter2 = Number(trimmed2);
            if (trimmed2 !== '' && Number.isInteger(numericFilter2)) {
                whereClause[Op.and] = [
                    {'$master_states.configuration_status$': numericFilter2 }
                ];
            }            
        }

        
        // ----------- SORTING -------------- //
        const sortDir = global.Helpers.SortOrder(sortOrder || -1, 'DESC');

        if (sortField) {
            if (sortField === 'state_name') {
                sortBy = 'state_name';
            } else if (sortField === 'fuel_permit_stock') {
                sortBy = 'fuel_permit_stock';
            } else if (sortField === 'trip_permit_stock') {
                sortBy = 'trip_permit_stock';
            }
        }
        
        

        return new Promise(async (resolve, reject) => {
            await this.Model.findAndCountAll({
                attributes: ['state_id', 'state_name', 'code', 'fuel_permit_stock', 'trip_permit_stock', 'combo_permit_stock', 'status', 'configuration_status', 'added_timestamp', 'updated_timestamp'],
                where: whereClause,
                limit: rows,
                offset: first,
                order: [[sortBy, sortDir]]
            }).then((response: { [key: string]: object }) => {
                resolve(response)
            }).catch((error: any) => {
                reject(error)
            })
        })
       
    }

    public async getStatePermitList(reqData: IStatePermitListRequest) {
        const { first, rows, globalFilter } = reqData;
        const whereClause: any = {
            status: 1
        };
        const sortBy = 'state_name'; //state_id
        const sortOrder = 1;
        
        if(globalFilter && globalFilter.trim())
        {
            const trimmed = String(globalFilter).trim();
            // whereClause.state_name = trimmed;
            whereClause.state_name = {
                [Op.iLike]: `%${trimmed}%`
            };
        }
        
        const sortDir = global.Helpers.SortOrder(sortOrder || -1, 'DESC');        
        

        return new Promise(async (resolve, reject) => {
            await this.Model.findAndCountAll({
                attributes: ['state_id', 'state_name', 'code', 'status'],
                where: whereClause,
                limit: rows,
                offset: first,
                order: [[sortBy, sortDir]]
            }).then((response: { [key: string]: object }) => {
                resolve(response)
            }).catch((error: any) => {
                reject(error)
            })
        })
       
    }
}