import { DataTypes, Op, Sequelize } from "sequelize";
import { Model } from "../../../model";

export class AuthUserDetailsModel extends Model {
    constructor() {
        super(
            'aud',
            {
                user_details_id: {
                    type: DataTypes.BIGINT,
                    primaryKey: true,
                    autoIncrement: true,
                },
                fk_auth_user_id: {
                    type: DataTypes.BIGINT,
                },
                full_name: {
                    type: DataTypes.STRING,    
                },
                email_id: {
                    type: DataTypes.STRING,
                },
                phone: {
                    type: DataTypes.STRING,
                },
                job_title: {
                    type: DataTypes.STRING,
                },
                city: {
                    type: DataTypes.STRING,
                },
                state: {
                    type: DataTypes.STRING,
                },
                address1: {
                    type: DataTypes.STRING,
                },
                address2: {
                    type: DataTypes.STRING,
                },
                zipcode: {
                    type: DataTypes.STRING,
                },
                added_timestamp: {
                    type: DataTypes.DATE,
                },
                modified_timestamp: {
                    type: DataTypes.DATE,
                    defaultValue: null,
                },
            },
            {
                schema: 'main',
                timestamps: false,
                freezeTableName: true,
                tableName: 'auth_user_details'
            }
        );
    }

    public assocWithAuthUser() {
        const { AuthUserModel } = require("./model.auth_user_model");
        const authUserModel = new AuthUserModel();
        this.Model.belongsTo(authUserModel.Model, { 
            foreignKey: 'fk_auth_user_id', 
            targetKey: 'auth_user_id'
        });
        return authUserModel;
    }

};
