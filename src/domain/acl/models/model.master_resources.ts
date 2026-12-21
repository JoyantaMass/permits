'use strict';
import { DataTypes,Sequelize } from "sequelize";
import {Model} from "../../../model"
import { MasterOperations } from "./mode.master_operations";

export class MasterResources extends Model {
    constructor() {
        super(
            'mr',
            {                
                resource_id: {
                    type: DataTypes.BIGINT,
                    primaryKey: true,
                    autoIncrement: true,
                },
                parent_id: {
                    type: DataTypes.INTEGER,
                },  
                resource_name: {
                    type: DataTypes.STRING(30),
                },
                status: {
                    type: DataTypes.INTEGER,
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
                tableName: 'master_resources'
            }
        );
        this.Model.hasMany(this.Model,  {foreignKey : 'parent_id', as : 'sub'});
    };


    assocWithMasterOperations(){
        let masterOperations = new MasterOperations();
        this.Model.hasMany(masterOperations.Model, { foreignKey : 'fk_resource_id', sourceKey :'resource_id'});
        return masterOperations;
    };
    
    public fetchAllPermission(){
        let assocWithMasterOperations = this.assocWithMasterOperations();
        return this.Model.findAll({
            attributes: ['resource_id', 'resource_name'],
            include : [
                {
                    attributes:[['resource_id','sub_manu_id'],['resource_name','sub_manu_name']],
                    model : this.Model, 
                    as : 'sub',
                    include :[
                        {
                            attributes:['operation_id','action_name'],
                            model : assocWithMasterOperations.Model,
                            required : false
                        }
                    ],
                },
                {
                    attributes:['operation_id','action_name'],
                    model : assocWithMasterOperations.Model,
                    required : false
                    
                }
            ],
            where : {
                status : 1,
                parent_id : 0
            },
            order: [
                ['order_serial_no','ASC'],
                [Sequelize.literal(`"sub"."order_serial_no"`),'ASC'],
                [Sequelize.literal(`"sub->mos"."order_serial_no"`),'ASC'],
                [Sequelize.literal(`"mos"."order_serial_no"`),'ASC'],
            ],
        });
    }
}
