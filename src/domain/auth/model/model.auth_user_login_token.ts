import { DataTypes } from "sequelize";
import { Model } from "../../../model";

export class AuthUserLoginTokenModel extends Model {
    constructor() {
        super(
            'ault',
            {
                login_token_id: {
                    type: DataTypes.BIGINT,
                    primaryKey: true,
                    autoIncrement: true,
                },
                fk_auth_user_id: {
                    type: DataTypes.BIGINT,
                },
                fk_user_login_id: {
                    type: DataTypes.BIGINT,
                },
                client_id: {
                    type: DataTypes.STRING(250),
                },
                auth_code: {
                    type: DataTypes.TEXT,
                },
                access_token: {
                    type: DataTypes.STRING(1000),
                },
                refresh_token: {
                    type: DataTypes.STRING(1000),
                },
                access_token_expire: {
                    type: DataTypes.DATE,
                },
                refresh_token_expire: {
                    type: DataTypes.DATE,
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
                tableName: 'auth_user_login_token',
            },
        );
    }
};
