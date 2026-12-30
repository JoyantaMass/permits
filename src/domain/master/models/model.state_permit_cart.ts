import { DataTypes, Op } from 'sequelize';
import { Model } from '../../../model';
import { MasterStatesModel } from './model.master_states';
import { StatePriceConfigurationModel } from './model.state_price_configuration';
import { MapFormConfigurationModel } from './model.map_form_configuration';

import { ICheckPermitFieldsRequest } from "../interface/master_interface";


export class StatePermitCartModel extends Model {

    constructor()
    {
        super(
            'state_permit_cart',
            {
                state_permit_cart_id: {
                    type: DataTypes.BIGINT,
                    primaryKey: true,
                    autoIncrement: true,
                },
                fk_state_id: {
                    type: DataTypes.BIGINT,
                    allowNull: false
                },
                permit_category: {
                    type: DataTypes.SMALLINT,
                    allowNull: false
                },
                effective_date: {
                    type: DataTypes.DATEONLY,
                    allowNull: false,
                },
                effective_time: {
                    type: DataTypes.STRING(10),
                    allowNull: false
                },
                timezone: {
                    type: DataTypes.STRING(20),
                    allowNull: false
                },
                delivery_type: {
                    type: DataTypes.SMALLINT,
                    allowNull: false,
                    defaultValue: 0
                },
                delivery_email: {
                    type: DataTypes.STRING(255),
                    allowNull: true
                },
                phone: {
                    type: DataTypes.STRING(20),
                    allowNull: true
                },
                added_timestamp: {
                    type: DataTypes.DATE,
                    allowNull: false,
                    defaultValue: DataTypes.NOW
                },
                updated_timestamp: {
                    type: DataTypes.DATE,
                    allowNull: true
                },
                fk_auth_user_id: {
                    type: DataTypes.BIGINT,
                    allowNull: false
                },
                permit_type: {
                    type: DataTypes.SMALLINT,
                    allowNull: false,
                    defaultValue: 0
                }                
            },
            {
                schema: 'main',
                timestamps: false,
                freezeTableName: true,
                tableName: 'state_permit_cart'
            },
        );
    }

    public assocWithMasterStatesModel() {
        const masterStatesModel = new MasterStatesModel();
        const assocKey = masterStatesModel.Model.name;

        if (!this.Model.associations?.[assocKey]) {
            this.Model.belongsTo(masterStatesModel.Model, {
                foreignKey: 'fk_state_id',
                targetKey: 'state_id'
            });
        }
        return masterStatesModel;
    }

    

    

    public async getCheckPermitFields(reqData: ICheckPermitFieldsRequest) {
        const cartId = Number(reqData.cart_id || 0);
        const permitCategory = Number(reqData.permit_category);
        const stateId = Number(reqData.state_id);
        const userId = Number(reqData.user_id);

        const priceConfigModel = new StatePriceConfigurationModel();
        const formConfigModel = new MapFormConfigurationModel();

        // const priceMasterState = priceConfigModel.assocWithMasterStatesModel();
        // const formMasterState = formConfigModel.assocWithMasterStatesModel();

        return new Promise(async (resolve, reject) => {
            try {
                await Promise.all([
                    priceConfigModel.findByAnyOne({
                        attributes: [
                            'permit_category',
                            'permit_type',
                            'permit_fees',
                            'processing_fees',
                            'fax_delivery_fees',
                            'overladen_fees',
                        ],
                        where: {
                            fk_state_id: stateId,
                            permit_category: permitCategory,
                            // status: 1, // 1=Enabled, 0=Disabled
                        },
                        // include: [
                        //     {
                        //         model: priceMasterState.Model,
                        //         attributes: [],
                        //         // where: { status: 1 }, // 1=Published, 0=Unpublished
                        //         required: true,
                        //     },
                        // ],
                        raw: true,
                    }),

                    formConfigModel.findByAnyOne({
                        attributes: ['is_show', 'config_json'],
                        where: {
                            fk_state_id: stateId,
                            permit_category: permitCategory,
                            // is_show: 1, // 1=Active, 0=Inactive
                        },
                        // include: [
                        //     {
                        //         model: formMasterState.Model,
                        //         attributes: [],
                        //         // where: { status: 1 }, // 1=Published, 0=Unpublished
                        //         required: true,
                        //     },
                        // ],
                        raw: true,
                    }),

                    cartId > 0
                        ? this.findByAnyOne({
                              attributes: [
                                  'effective_date',
                                  'effective_time',
                                  'timezone',
                                  'delivery_type',
                                  'delivery_email',
                                  'phone',
                              ],
                              where: {
                                  state_permit_cart_id: cartId,
                                  fk_state_id: stateId,
                                  permit_category: permitCategory,
                                  fk_auth_user_id: userId,
                              },
                              raw: true,
                          })
                        : Promise.resolve(null),
                ])
                    .then(async ([priceData, formData, existingCart]: any) => {
                        if (!priceData || (cartId > 0 && !existingCart)) {
                            return resolve(null);
                        }

                        let cartData: any;

                        if (cartId === 0) {
                            const newCartObj: any = {
                                fk_state_id: stateId,
                                permit_category: permitCategory,
                                permit_type: Number(priceData.permit_type ?? 0),
                                effective_date: new Date().toISOString().split('T')[0],
                                effective_time: '',
                                timezone: '',
                                delivery_type: 0, // 0 => None selected yet, 1 => Download, 2 => Email
                                delivery_email: null,
                                phone: null,
                                fk_auth_user_id: userId,
                            };

                            cartData = await this.addNewRecord(newCartObj);
                        } else {
                            cartData = existingCart;
                        }

                        resolve({
                            priceData,
                            formData,
                            cartData,
                        });
                    })
                    .catch((error: any) => {
                        reject(error);
                    });
            } catch (error: any) {
                reject(error);
            }
        });
    }


}