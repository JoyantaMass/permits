'use strict';
import { DataTypes } from 'sequelize';
import { Model } from '../../../model';
import { INotificationListRequest } from '../interface/notification_interface';
import { AuthUserModel } from '../../auth/model/model.auth_user_model';

export class UserPushNotificationModel extends Model {
    constructor() {
        super(
            'upn',
            {
                notification_id: {
                    type: DataTypes.BIGINT,
                    primaryKey: true,
                    autoIncrement: true
                },
                fk_auth_user_id: {
                    type: DataTypes.BIGINT,
                    allowNull: false
                },
                action_id: {
                    type: DataTypes.STRING,
                    allowNull: true
                },
                send_to_device_type: {
                    type: DataTypes.SMALLINT,
                    defaultValue: 0,
                    allowNull: false
                },
                title: {
                    type: DataTypes.TEXT,
                    allowNull: false
                },
                message: {
                    type: DataTypes.TEXT,
                    allowNull: false
                },
                device_uid: {
                    type: DataTypes.TEXT,
                    allowNull: false
                },
                read_status: {
                    type: DataTypes.SMALLINT,
                    allowNull: false
                },
                send_by: {
                    type: DataTypes.BIGINT,
                    allowNull: false
                },
                message_id: {
                    type: DataTypes.TEXT,
                    allowNull: false
                },
                created_at: {
                    type: DataTypes.DATE,
                    defaultValue: DataTypes.NOW
                },
            },
            {
                schema: 'main',
                timestamps: false,
                freezeTableName: true,
                tableName: 'user_push_notification'
            },
        )
    };

    public assocWithAuthUserModel() {
        const authUserModel = new AuthUserModel();
        this.Model.hasMany(authUserModel.Model, {
            foreignKey: 'fk_auth_user_id',
            sourceKey: 'auth_user_id'
        });
        return authUserModel;
    }

    public async getList(reqData: INotificationListRequest) {
        return new Promise(async (resolve, reject) => {
            try {
                const result = await this.Model.findAndCountAll({
                    attributes: ['notification_id', 'title', 'message', 'created_at'],
                    where: {
                        fk_auth_user_id: reqData.logged_in_user_id
                    },
                    offset: reqData.first,
                    limit: reqData.rows,
                    order: [['notification_id', 'DESC']]
                });
            resolve(result);
            } catch (error) {
                reject(error);
            }
        });
    }
} 