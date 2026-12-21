'use strict';
import { DataTypes, Op } from 'sequelize';
import { Model } from '../../../model';
import { IColorListControllerRequest } from "../interface/master_interface";

export class MasterColorSwatchesModel extends Model {
    constructor() {
        super(
            'master_color_swatches',
            {
                color_id: {
                    type: DataTypes.BIGINT,
                    primaryKey: true,
                    autoIncrement: true
                },
                color_name: {
                    type: DataTypes.STRING(100),
                    allowNull: false
                },
                hex_code: {
                    type: DataTypes.STRING(7),
                    allowNull: true
                },
                status: {
                    type: DataTypes.SMALLINT,
                    defaultValue: 0,
                    allowNull: true
                },
                created_by: {
                    type: DataTypes.INTEGER,
                    allowNull: false
                },
                modified_by: {
                    type: DataTypes.INTEGER,
                    allowNull: true
                },
                created_at: {
                    type: DataTypes.DATE,
                    defaultValue: DataTypes.NOW
                },
                updated_at: {
                    type: DataTypes.DATE,
                    allowNull: true
                }
            },
            {
                schema: 'main',
                timestamps: false,
                freezeTableName: true,
                tableName: 'master_color_swatches'
            },
        )
    };

    public async getColorList(reqData: IColorListControllerRequest) {
        let sortBy = 'color_id';
        let whereClause: any = {};

        const { first, rows, status, globalFilter, sortOrder, sortField } = reqData;

        // ----------- STATUS FILTER -------------- //
        if (status !== undefined && status !== null && status !== "") {
            whereClause.status = Number(status);
        }

        // ----------- SORTING -------------- //
        const sortDir = global.Helpers.SortOrder(sortOrder || -1, 'DESC');

        if (sortField) {
            if (sortField === 'colour_name') {
                sortBy = 'color_name';
            } else if (sortField === 'status') {
                sortBy = 'status';
            } else if (sortField === 'created_at') {
                sortBy = 'created_at';
            }
        }
        
        // ----------- GLOBAL FILTER -------------- //
        if (globalFilter && globalFilter.trim()) {
            whereClause.color_name = { [Op.iLike]: global.Helpers.contains(globalFilter.trim()) };
        }

        return new Promise(async (resolve, reject) => {
            await this.Model.findAndCountAll({
                attributes: ['color_id', 'color_name', 'hex_code', 'status', 'created_at', 'updated_at'],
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