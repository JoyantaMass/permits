'use strict';
import { DataTypes } from "sequelize";
import {Model} from "../../../model"

export class MasterOperations extends Model {
    constructor() {
        super(
            'mo',
            {                
                operation_id: {
                    type: DataTypes.BIGINT,
                    primaryKey: true,
                    autoIncrement: true,
                },
                fk_resource_id: {
                    type: DataTypes.INTEGER,
                },  
                action_name: {
                    type: DataTypes.STRING(30),
                },
                order_serial_no: {
                    type: DataTypes.INTEGER,
                },
                created_at: {
                    type: DataTypes.DATE,
                },
                updated_at: {
                    type: DataTypes.DATE,
                }                                        
            },
            {
                schema: 'main',
                timestamps: false,
                freezeTableName: true,
                tableName: 'master_operations'
            }
        );
    };
}
