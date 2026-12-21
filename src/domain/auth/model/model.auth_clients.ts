import { DataTypes } from "sequelize";
import { Model } from "../../../model";

export class AuthClientsModel extends Model {
    constructor() {
        super(
            'ac',
            {
                auth_client_id: {
                    type: DataTypes.BIGINT,
                    primaryKey: true,
                    autoIncrement: true,
                },
                client_id: {
                    type: DataTypes.STRING(250),
                    unique: true,
                },
                client_secret: {
                    type: DataTypes.STRING(130),
                    unique: true,
                },
                client_name: {
                    type: DataTypes.STRING(250),
                },
                redirect_url: {
                    type: DataTypes.TEXT,
                    allowNull: true,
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
                tableName: 'auth_clients'
            }
        );
    }
};
