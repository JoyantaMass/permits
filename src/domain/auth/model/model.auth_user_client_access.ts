import { DataTypes } from "sequelize";
import { Model } from "../../../model";

export class AuthUserClientAccessModel extends Model {
    constructor() {
        super(
            'auca',
            {
                auth_user_client_access_id: {
                    type: DataTypes.BIGINT,
                    primaryKey: true,
                    autoIncrement: true,
                },
                fk_auth_user_id: {
                    type: DataTypes.BIGINT,
                },
                fk_client_id: {
                    type: DataTypes.BIGINT,
                },
                is_access: {
                    type: DataTypes.INTEGER,
                },
                added_timestamp: {
                    type: DataTypes.DATE,
                },
                modified_timestamp: {
                    type: DataTypes.DATE,
                },
            },
            {
                schema: 'main',
                timestamps: false,
                freezeTableName: true,
                tableName: 'auth_user_client_access'
            }
        );
    }
};
