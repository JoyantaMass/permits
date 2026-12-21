'use strict';
import { DataTypes, Op, where } from "sequelize";
import {Model} from "../../../model"
import { RoleResourceMappingModel } from "../../acl/models/model.role_resource_mappings";
import { RoleModel } from "../../acl/models/model.roles";
import { AuthUserDetailsModel } from "./model.auth_user_details";
import { IUserListInterface } from "../../acl/interface/acl_interface";
import { AuthUserLoginModel } from "./model.auth_user_login";


export class AuthUserModel extends Model {
    constructor() {
        super(
            'au',
            {
                auth_user_id: {
                    type: DataTypes.BIGINT,
                    primaryKey: true,
                    autoIncrement: true,
                },
                user_email: {
                    type: DataTypes.STRING(255),
                },
                user_pwd: {
                    type: DataTypes.STRING(255),
                },
                user_phone: {
                    type: DataTypes.STRING(100),
                },
                user_type: {
                    type: DataTypes.TINYINT,
                },
                user_status: {
                    type: DataTypes.TINYINT,
                },
                fk_role_id: {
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
                tableName: 'auth_users'
            }
        );
    }

    assocWithRoleMappingModel(){
        const roleResourceMappings = new RoleResourceMappingModel();
        this.Model.hasOne(roleResourceMappings.Model, { foreignKey: 'fk_role_id', sourceKey :'fk_role_id' });
        return roleResourceMappings;
    }

    assocWithRole(){
        const roleModel = new RoleModel();
        this.Model.hasOne(roleModel.Model, { foreignKey: 'role_id', sourceKey :'fk_role_id' });
        return roleModel;
    }

    assocWithAuthUserDetails(){
        const authUserdetailsModel = new AuthUserDetailsModel();
        this.Model.hasOne(authUserdetailsModel.Model, { foreignKey: 'fk_auth_user_id', sourceKey :'auth_user_id' });
        return authUserdetailsModel;
    }

    public assoWithAuthUserLoginModel() {
        const authUserLogin = new AuthUserLoginModel();
        this.Model.hasOne(authUserLogin.Model, { foreignKey: 'fk_auth_user_id', sourceKey: 'auth_user_id' });
        return authUserLogin;
    }

    public getAuthUserDataWithLoginData(authUserId: number){
        return this.Model.findOne({
            attributes: ['user_email', 'user_type', 'user_status', 'user_phone'],
            where: {
                auth_user_id: authUserId
            },
            raw: true,
            subQuery: false
        })
    }
    
    public getUserParmission(logged_in_user_id:string){
        const assocWithRoleMappingModel = this.assocWithRoleMappingModel();
        return this.Model.findOne({
            attributes:['auth_user_id'],
            include :[{
                attributes: ['role_resource_mapping_id','access_permission'],
                model : assocWithRoleMappingModel.Model,
                required : false,
            }],
            where : { auth_user_id: logged_in_user_id },
        });
    }

    public userList(reqData: IUserListInterface) {
        const _assocWithRole = this.assocWithRole();
        const _assocWithAuthUserDetails = this.assocWithAuthUserDetails()

        return this.Model.findAndCountAll({
            attributes: ['auth_user_id', 'user_email', 'user_status'],
            include: [
                {
                    attributes: ['name', 'role_id'],
                    model: _assocWithRole.Model,
                    required: true,
                },
                {
                    attributes: ["full_name","phone", "job_title"],
                    model: _assocWithAuthUserDetails.Model,
                    required: true,
                }
            ],
            where: {
                user_type:{
                    [Op.ne]: 3
                },
                auth_user_id: {
                    [Op.ne]: reqData.logged_in_user_id
                }
            },
            order: [['auth_user_id', 'DESC']]
        });
    }

    public getUserDetails(reqData: IUserListInterface) {
        const _assocWithRole = this.assocWithRole();
        const _assocWithAuthUserDetails = this.assocWithAuthUserDetails()

        return this.Model.findOne({
            attributes: ['auth_user_id', 'user_email'],
            include: [
                {
                    attributes: ['name', 'role_id'],
                    model: _assocWithRole.Model,
                    required: true,
                },
                {
                    attributes: ["full_name","phone", "job_title"],
                    model: _assocWithAuthUserDetails.Model,
                    required: true,
                }
            ],
            where: {
                auth_user_id: {
                    [Op.eq]: reqData.logged_in_user_id
                }
            }
        });
    }

    public getAppUserDetails(reqData: IUserListInterface) {
        const _assocWithAuthUserDetails = this.assocWithAuthUserDetails();
        return this.Model.findOne({
            attributes: ['auth_user_id'],
            include: [
                {
                    attributes: ["full_name","phone", "address1", "email_id"],
                    model: _assocWithAuthUserDetails.Model,
                    required: true,
                }
            ],
            where: {
                auth_user_id: {
                    [Op.eq]: reqData.logged_in_user_id
                }
            }
        });
    }
}
