import { DataTypes, Op } from 'sequelize';
import { Model } from '../../../model';
import { PermitPdfsModel } from "./model.permit_pdfs";
import { AuthUserModel } from "../../auth/model/model.auth_user_model";

export class OrdersModel extends Model {
    constructor(){
        super(
            'orders',
            {
                order_id: {
                    type: DataTypes.BIGINT,
                    primaryKey: true,
                    autoIncrement: true,
                },
                fk_auth_user_id: {
                    type: DataTypes.BIGINT,
                    allowNull: false
                },
                order_number: {
                    type: DataTypes.STRING(50),
                    allowNull: false
                },
                billing_address: {
                    type: DataTypes.TEXT,
                    allowNull: true
                },
                total_amount: {
                    type: DataTypes.DECIMAL(10, 2),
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
                },
                transaction_number: {
                    type: DataTypes.STRING(50),
                    allowNull: true
                }
            },
            {
                schema: 'main',
                timestamps: false,
                freezeTableName: true,
                tableName: 'orders'
            },
        );
    }

    public associateWithAuthUserModel() {
        let authUserModel = new AuthUserModel();
        this.Model.belongsTo(authUserModel.Model, {
            targetKey: 'auth_user_id',
            foreignKey: 'fk_auth_user_id'
        });
        return authUserModel;
    }
    public associateWithpermitPdfsModel(){
        let permitPdfsModel = new PermitPdfsModel();
        this.Model.hasMany(permitPdfsModel.Model, {
            sourceKey: 'order_id',
            foreignKey: 'fk_order_id'   
        });
        return permitPdfsModel;
    }
}