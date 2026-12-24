import { DataTypes, Op, Sequelize } from 'sequelize';
import { Model } from '../../../model';
import { MasterStatesModel } from './model.master_states';

import { IStateInventoryAddRequest, IStateInventoryHistoryRequest, IPermitInventoryRequest } from "../interface/master_interface";


export class StateInventoryModel extends Model {

    private _masterStatesModel = new MasterStatesModel();

    constructor()
    {
        super(
            'state_inventory',
            {
                inventory_id: {
                    type: DataTypes.BIGINT,
                    primaryKey: true,
                    autoIncrement: true,
                },
                fk_state_id: {
                    type: DataTypes.INTEGER,
                    allowNull: false
                },
                permit_category: {
                    type: DataTypes.SMALLINT,
                    allowNull: false
                },
                prefix: {
                    type: DataTypes.STRING(100),
                    allowNull: false
                },
                start_number: {
                    type: DataTypes.SMALLINT,
                    allowNull: false
                },
                end_number: {
                    type: DataTypes.SMALLINT,
                    allowNull: false
                },
                total_permit: {
                    type: DataTypes.SMALLINT,
                    allowNull: false,
                    defaultValue: 0
                },
                available_permits: {
                    type: DataTypes.SMALLINT,
                    allowNull: false,
                    defaultValue: 0
                },
                added_timestamp: {
                    type: DataTypes.DATE,
                    allowNull: false,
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
                tableName: 'state_inventory'
            },
        );
    }

    public assocWithMasterStatesModel(){
        let masterStatesModel = new MasterStatesModel();
        this.Model.belongsTo(masterStatesModel.Model, {foreignKey: 'fk_state_id', targetKey: 'state_id'});
        return masterStatesModel;
    }

    public async addStateInventory(reqData: IStateInventoryAddRequest): Promise<object> {
        try {

            let inventoryData: any = {
                fk_state_id: Number(reqData.state_id),
                permit_category: Number(reqData.permit_category),
                prefix: reqData.prefix.trim(),
                start_number: Number(reqData.start_number),
                end_number: Number(reqData.start_number) + Number(reqData.total_permit),
                total_permit: Number(reqData.total_permit),
                available_permits: Number(reqData.total_permit),
            };
            console.log("\n\n=====Request Data to Sequelize=====\n\n"+inventoryData);
            let newInventory : any = await this.addNewRecord(inventoryData);
            let returndata : any = {
                inventory_id: newInventory.inventory_id,
            };
            if(reqData.state_id) {
                const existingState: any = await this._masterStatesModel.findByAnyOne({attributes: ['fuel_permit_stock', 'trip_permit_stock', 'combo_permit_stock'], where: { state_id: reqData.state_id }, raw: true });
                returndata.fuel_permit_stock = existingState.fuel_permit_stock;
                returndata.trip_permit_stock = existingState.trip_permit_stock;
                returndata.combo_permit_stock = existingState.combo_permit_stock;
            }
            
            return returndata;
        }
        catch (error) {
            throw error;
        }
    }




    public async getInventoryHistoryList(reqData: IStateInventoryHistoryRequest) {
        const { first, rows, sortField, sortOrder, filters, globalFilter } = reqData;
        const whereClause: any = {};
        let sortBy = 'start_number';
        const dateColumn = '$state_inventory.added_timestamp$';

        
        if (globalFilter && String(globalFilter).trim() !== '') {
            const trimmed = String(globalFilter).trim();
            const numericFilter = Number(trimmed);
            const orConditions: any[] = [];

            if (!Number.isNaN(numericFilter) && Number.isInteger(numericFilter)) {
                orConditions.push(
                    { '$state_inventory.start_number$': numericFilter },
                    { '$state_inventory.end_number$': numericFilter },
                    { '$state_inventory.total_permit$': numericFilter },
                    { '$state_inventory.available_permits$': numericFilter }
                );
            } else {
                orConditions.push(
                    { '$state_inventory.prefix$': { [Op.iLike]: `%${trimmed}%` } }
                );
            }

            whereClause[Op.or] = orConditions;
        }

        


        const andConditions: any[] = [];
        if (filters) {
            if (filters.state_id !== undefined && filters.state_id !== null) {
                const numericStateId = Number(String(filters.state_id).trim());
                if (!Number.isNaN(numericStateId) && Number.isInteger(numericStateId)) {
                    andConditions.push({ '$state_inventory.fk_state_id$': numericStateId });
                }
            }

            if (filters.permit_category !== undefined && filters.permit_category !== null) {
                const numericCategory = Number(filters.permit_category);
                if ([1, 2, 3].includes(numericCategory)) {
                    andConditions.push({ '$state_inventory.permit_category$': numericCategory });
                }
            }

            const startDate = filters.start_date?.trim();
            const endDate = filters.end_date?.trim();

            if (startDate && endDate) {
                andConditions.push({
                    [dateColumn]: {
                        [Op.between]: [
                            `${startDate} 00:00:00`,
                            `${endDate} 23:59:59`
                        ]
                    }
                });
            } else if (startDate) {
                andConditions.push({
                    [dateColumn]: {
                        [Op.gte]: `${startDate} 00:00:00`
                    }
                });
            } else if (endDate) {
                andConditions.push({
                    [dateColumn]: {
                        [Op.lte]: `${endDate} 23:59:59`
                    }
                });
            }
        }

        if (andConditions.length > 0) {
            whereClause[Op.and] = andConditions;
        }

        
        const sortDir = global.Helpers.SortOrder(sortOrder || -1, 'DESC');

        if (sortField) {
            if (sortField === 'start_number') {
                sortBy = 'start_number';
            } else if (sortField === 'end_number') {
                sortBy = 'end_number';
            } else if (sortField === 'total_permits') {
                sortBy = 'total_permit';
            }
        }

        
        return new Promise(async (resolve, reject) => {
            await this.Model.findAndCountAll({
                attributes: ['inventory_id', 'prefix', 'start_number', 'end_number', 'permit_category', 'total_permit', 'available_permits', 'added_timestamp'],
                where: whereClause,
                limit: rows,
                offset: first,
                order: [[sortBy, sortDir]]
            }).then((response: { [key: string]: object }) => {
                resolve(response);
            }).catch((error: any) => {
                reject(error);
            });
        });
    }



    public async getPermitInventoryList(reqData: IPermitInventoryRequest) {
        const { first, rows, sortField, sortOrder, filters, globalFilter } = reqData;
        const whereClause: any = {};
        let sortBy: any = 'start_number';
        const dateColumn = '$state_inventory.added_timestamp$';

        
        if (globalFilter && String(globalFilter).trim() !== '') {
            const trimmed = String(globalFilter).trim();
            const numericFilter = Number(trimmed);
            const orConditions: any[] = [];

            if (!Number.isNaN(numericFilter) && Number.isInteger(numericFilter)) {
                orConditions.push(
                    { '$state_inventory.start_number$': numericFilter },
                    { '$state_inventory.end_number$': numericFilter },
                    { '$state_inventory.total_permit$': numericFilter },
                    { '$state_inventory.available_permits$': numericFilter }
                );
            } else {
                orConditions.push(
                    { '$state_inventory.prefix$': { [Op.iLike]: `%${trimmed}%` } }
                );
            }

            whereClause[Op.or] = orConditions;
        }

        


        const andConditions: any[] = [];
        if (filters) {

            if (filters.permit_category !== undefined && filters.permit_category !== null) {
                const numericCategory = Number(filters.permit_category);
                if ([1, 2, 3].includes(numericCategory)) {
                    andConditions.push({ '$state_inventory.permit_category$': numericCategory });
                }
            }

            const startDate = filters.start_date?.trim();
            const endDate = filters.end_date?.trim();

            if (startDate && endDate) {
                andConditions.push({
                    [dateColumn]: {
                        [Op.between]: [
                            `${startDate} 00:00:00`,
                            `${endDate} 23:59:59`
                        ]
                    }
                });
            } else if (startDate) {
                andConditions.push({
                    [dateColumn]: {
                        [Op.gte]: `${startDate} 00:00:00`
                    }
                });
            } else if (endDate) {
                andConditions.push({
                    [dateColumn]: {
                        [Op.lte]: `${endDate} 23:59:59`
                    }
                });
            }
        }

        if (andConditions.length > 0) {
            whereClause[Op.and] = andConditions;
        }

        

        const sortDir = global.Helpers.SortOrder(sortOrder || -1, 'DESC');

        if (sortField) {
            if (sortField === 'start_number') {
                sortBy = 'start_number';
            } else if (sortField === 'end_number') {
                sortBy = 'end_number';
            } else if (sortField === 'total_permits') {
                sortBy = 'total_permit';
            } else if (sortField === 'state') {
                sortBy = Sequelize.col('master_state.state_name');
            }
        }

        
        return new Promise(async (resolve, reject) => {
            await this.Model.findAndCountAll({
                attributes: ['inventory_id', 'fk_state_id', 'prefix', 'start_number', 'end_number', 'permit_category', 'total_permit', 'available_permits', 'added_timestamp'],
                where: whereClause,
                include: [
                    {
                        model: this.assocWithMasterStatesModel().Model,
                        attributes: ['state_id', 'state_name', 'code'],
                        required: true,
                    }
                ],
                limit: rows,
                offset: first,
                order: [[sortBy, sortDir]]
            }).then((response: { [key: string]: object }) => {
                resolve(response);
            }).catch((error: any) => {
                reject(error);
            });
        });
    }
}

