'use strict';
import { DataTypes } from "sequelize";
import {Model} from "../../../model"


export class UserOtpModel extends Model {
    constructor() {
        super(
            'uo',
            {
                user_otp_id: {
                    type: DataTypes.BIGINT,
                    primaryKey: true,
                    autoIncrement: true,
                },
                otp: {
                    type: DataTypes.INTEGER,
                },
                opt_for: {
                    type: DataTypes.ENUM('RL', 'BR'),
                },
                fk_auth_user_id: {
                    type: DataTypes.INTEGER,
                },
                otp_expire_time: {
                    type: DataTypes.DATE,
                },
            },
            {
                schema: 'main',
                timestamps: false,
                freezeTableName: true,
                tableName: 'user_otp'
            }
        );
    }
}
