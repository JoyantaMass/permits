'use strict';
import { DataTypes } from "sequelize";
import {Model} from "../../../model"


export class RoleResourceMappingModel extends Model {
    constructor() {
        super(
            'rrm',
            {                
                role_resource_mapping_id: {
                    type: DataTypes.BIGINT,
                    primaryKey: true,
                    autoIncrement: true,
                },
                fk_role_id: {
                    type: DataTypes.INTEGER,
                },  
                access_permission: {
                    type: DataTypes.JSON,
                },
                created_by: {
                    type: DataTypes.INTEGER,
                },
                modified_by: {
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
                tableName: 'role_resource_mappings'
            }
        );
    }
}
