import { DataTypes, Op, Sequelize } from 'sequelize';
import { Model } from '../../../model';
import { MasterStatesModel } from './model.master_states';

import { IMapFormConfigurationRequest, IUpdateMapFormConfigurationRequest } from "../interface/master_interface";


export class MapFormConfigurationModel extends Model {

    constructor()
    {
        super(
            'map_form_configuration',
            {
                form_config_id: {
                    type: DataTypes.BIGINT,
                    primaryKey: true,
                    autoIncrement: true,
                },
                fk_state_id: {
                    type: DataTypes.INTEGER,
                    allowNull: false
                },
                permit_category: {
                    type: DataTypes.SMALLINT,
                    allowNull: false
                },
                config_json: {
                    type: DataTypes.JSONB,
                    allowNull: false,
                    defaultValue: {}
                },
                is_show: {
                    type: DataTypes.SMALLINT,
                    allowNull: false,
                    defaultValue: 0
                },
                added_timestamp: {
                    type: DataTypes.DATE,
                    allowNull: false,
                    defaultValue: DataTypes.NOW
                },
                updated_timestamp: {
                    type: DataTypes.DATE,
                    allowNull: true
                }
            },
            {
                schema: 'main',
                timestamps: false,
                freezeTableName: true,
                tableName: 'map_form_configuration'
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

    public async getMapFormConfiguration(reqData: IMapFormConfigurationRequest) {
        const { permit_category, state_id } = reqData;
        const whereClause: any = {};
        const andConditions: any = [];

        if (state_id !== undefined && state_id !== null && String(state_id) !== '') {
            andConditions.push({ fk_state_id: state_id });
        }

        if (permit_category !== undefined && permit_category !== null && String(permit_category) !== '') {
            andConditions.push({ permit_category: permit_category });
        }

        if(andConditions.length > 0)
        {
            whereClause[Op.and] = andConditions;
        }
        
        return new Promise(async (resolve, reject) => {
            await this.Model.findAndCountAll({
                attributes: ['is_show', 'config_json'],
                where: whereClause,
            }).then((response: { [key: string]: object }) => {
                resolve(response);
            }).catch((error: any) => {
                reject(error);
            });
        });
    }


// To update the whole configuration with the new requested sections and fields
    public async updateMapFormConfiguration(reqData: IUpdateMapFormConfigurationRequest): Promise<{ [key: string]: any }> {
        const { state_id, permit_category, is_show, final_sections } = reqData;

        const parseFieldConfig = (fieldConfigArr: any) => {
            const result: any = {};
            if (!Array.isArray(fieldConfigArr)) {
                return result;
            }
            for (const item of fieldConfigArr) {
                if (item && item.field_config_name) {
                    result[item.field_config_name] = item.field_config_value;
                }
            }
            return result;
        };

        const sections: any[] = Array.isArray(final_sections) ? final_sections : [];
        const formattedConfigJson: any[] = sections.map((sec: any) => ({
            section_id: Number(sec.section_id),
            is_completed: Boolean(sec.is_completed),
            section_name: sec.section_name,
            master_fields: (sec.master_fields || []).map((field: any) => ({
                type: field.type,
                field_id: Number(field.field_id),
                field_code: field.field_code,
                field_name: field.field_name,
                sort_order: Number(field.sort_order),
                is_required: Boolean(field.is_required),
                field_config: parseFieldConfig(field.field_config),
            })),
        }));

        const configData: any = {
            is_show: Number(is_show), // 1=> Active, 0=> Inactive
            config_json: formattedConfigJson,
            updated_timestamp: new Date(),
        };

        return new Promise(async (resolve, reject) => {
            await this.updateAnyRecord(
                configData,
                {
                    where: {
                        fk_state_id: Number(state_id),
                        permit_category: Number(permit_category),
                    },
                    returning: true,
                }
            )
                .then((configUpdate: any) => {
                    const updatedRows = configUpdate?.[1] || [];
                    const updatedRecord = updatedRows[0]?.get ? updatedRows[0].get({ plain: true }) : updatedRows[0];

                    const response = {
                        updated_count: configUpdate?.[0] || 0,
                        record: updatedRecord || null,
                    };
                    resolve(response);
                })
                .catch((error: any) => {
                    reject(error);
                });
        });
    }


// To update only the matched sections and fields
    // public async updateMapFormConfiguration(reqData: IUpdateMapFormConfigurationRequest): Promise<{ [key: string]: any }> {
    //     const { state_id, permit_category, is_show, final_sections } = reqData;

    //     const parseFieldConfig = (fieldConfigArr: any) => {
    //         const result: any = {};
    //         if (!Array.isArray(fieldConfigArr)) return result;

    //         for (const item of fieldConfigArr) {
    //             if (item?.field_config_name) {
    //                 result[item.field_config_name] = item.field_config_value;
    //             }
    //         }
    //         return result;
    //     };

    //     return new Promise(async (resolve, reject) => {
    //         try {
    //             const whereCondition = {
    //                 fk_state_id: Number(state_id),
    //                 permit_category: Number(permit_category),
    //             };

    //             const existingRecord: any = await this.Model.findOne({
    //                 attributes: ['config_json'],
    //                 where: whereCondition,
    //                 raw: true,
    //             });
    //             if (!existingRecord) {
    //                 return resolve({ updated_count: 0, record: null });
    //             }

    //             const sectionsById: any = {};
    //             for (const sec of existingRecord.config_json || []) {
    //                 sectionsById[Number(sec.section_id)] = sec;
    //             }

    //             for (const incomingSec of final_sections || []) {
    //                 const secId = Number(incomingSec.section_id);
    //                 const existingSec = sectionsById[secId]; // undefined if this is a brand-new section

    //                 const fieldsById: any = {};
    //                 if (existingSec && Array.isArray(existingSec.master_fields)) {
    //                     for (const f of existingSec.master_fields) {
    //                         fieldsById[Number(f.field_id)] = f;
    //                     }
    //                 }

    //                 for (const field of incomingSec.master_fields || []) {
    //                     const fieldId = Number(field.field_id);
    //                     fieldsById[fieldId] = {
    //                         type: field.type,
    //                         field_id: fieldId,
    //                         field_code: field.field_code,
    //                         field_name: field.field_name,
    //                         sort_order: Number(field.sort_order),
    //                         is_required: Boolean(field.is_required),
    //                         field_config: parseFieldConfig(field.field_config),
    //                     };
    //                 }

    //                 const masterFields: any[] = Object.values(fieldsById);

    //                 // To sort fields ascending by sort_order
    //                 // masterFields.sort((a: any, b: any) => Number(a.sort_order) - Number(b.sort_order));

    //                 sectionsById[secId] = {
    //                     section_id: secId,
    //                     is_completed: Boolean(incomingSec.is_completed),
    //                     section_name: incomingSec.section_name ?? existingSec?.section_name,
    //                     master_fields: masterFields,
    //                 };
    //             }

    //             const configData: any = {
    //                 is_show: Number(is_show), // 1 => Active, 0 => Inactive
    //                 config_json: Object.values(sectionsById),
    //                 updated_timestamp: new Date(),
    //             };

    //             const configUpdate: any = await this.updateAnyRecord(
    //                 configData,
    //                 {
    //                     where: whereCondition,
    //                     returning: true,
    //                 }
    //             );

    //            const updatedRows = configUpdate?.[1] || [];
    //             const updatedRecord = updatedRows[0]?.get
    //                 ? updatedRows[0].get({ plain: true })
    //                 : updatedRows[0];

    //             resolve({
    //                 updated_count: configUpdate?.[0] || 0,
    //                 record: updatedRecord || null,
    //             });
    //         } catch (error: any) {
    //             reject(error);
    //         }
    //     });
    // }




}

