'use strict';
import { DataTypes } from "sequelize";
import { Model } from "../../../model"
import { AuthUserModel } from "../../auth/model/model.auth_user_model";

export class RoleModel extends Model {
    constructor() {
        super(
            'r',
            {
                role_id: {
                    type: DataTypes.BIGINT,
                    primaryKey: true,
                    autoIncrement: true,
                },
                name: {
                    type: DataTypes.STRING(20),
                },
                no_of_users: {
                    type: DataTypes.INTEGER,
                },
                status: {
                    type: DataTypes.INTEGER,
                },
                created_by: {
                    type: DataTypes.INTEGER,
                },
                modified_by: {
                    type: DataTypes.INTEGER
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
                tableName: 'roles'
            }
        );
    }
    public assoWithAuthUserModel() {
        const model = new AuthUserModel();
        this.Model.belongsTo(model.Model, { foreignKey: 'role_id', targetKey: 'fk_role_id' });
        return model;
    }

    public async validRoleOfUser(roleId: number) {
        let assoWithAuthUserModel = this.assoWithAuthUserModel();

        let role = await this.findAllByAny({
            attributes: ["role_id"],
            include: [
                {
                    attributes: ["auth_user_id"],
                    model: assoWithAuthUserModel.Model,
                    required: false
                }],
            where: {
                role_id: roleId
            }
        });
        return role;
    }
}
