import { DataTypes, Op } from 'sequelize';
import { Model } from '../../../model';

export class FilesModel extends Model {
    constructor(){
        super(
            'files',
            {
                file_id: {
                    type: DataTypes.BIGINT,
                    primaryKey: true,
                    autoIncrement: true,
                },
                opt_for: {
                    type: DataTypes.STRING(50),
                    allowNull: false
                },
                file_name: {
                    type: DataTypes.STRING(255),
                    allowNull: true
                },
                thumbnail_file_name: {
                    type: DataTypes.STRING(255),
                    allowNull: true
                },
                is_main: {
                    type: DataTypes.BOOLEAN,
                    defaultValue: true
                },
                price_configuration_id: {
                    type: DataTypes.INTEGER,
                    allowNull: true
                },
                is_active: {
                    type: DataTypes.SMALLINT,
                    allowNull: true,
                    defaultValue: 0
                },
                added_timestamp: {
                    type: DataTypes.DATE,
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
                tableName: 'files'
            },
        );
    }
}