import { check } from "express-validator";

export class MasterMiddlewareNew {
    NewStateListValidator(): object {
        return [
            check('first')
                .notEmpty()
                .withMessage('First parameter is required')
                .isInt({ min: 0 })
                .withMessage('First parameter must be a non-negative integer'),
            check('rows')
                .notEmpty()
                .withMessage('Rows parameter is required')
                .isInt({ min: 1 })
                .withMessage('Rows parameter must be a positive integer'),
            check('sortField')
                .optional({checkFalsy: true})
                .isIn(["state_name", "fuel_permit_stock", "trip_permit_stock"])
                .withMessage('Please provide valid sort field'),
            check('sortOrder')
                .custom((value) => {
                    if (value == 0 && value!=="" ) {
                        throw new Error('Sort order must be 1 (ASC) or -1 (DESC)');
                    }
                    if (![1, -1, "1","-1"].includes(value) && value!=="") {
                        throw new Error('Sort order must be 1 (ASC) or -1 (DESC)');
                    }
                    return true;
            }),
            check('filters.permit_type')
                .optional({ checkFalsy: true })
                .custom((value, { req }) => {
                    const permit_type = req.body.filters?.permit_type
                    // const permit_type = value;
                
                    if (permit_type === undefined || permit_type === null || permit_type === '') {
                        return true;
                    }

                    if (![1, 2, 3, 4, 5, 6, "1", "2", "3", "4", "5", "6"].includes(permit_type)) {
                        throw new Error('permit_type must be in between 1 to 6, where 1=> Permit & Price Complete, 2=> Permit & Price Incomplete, 3=> Manage Fields Complete, 4=> Manage Fields Incomplete, 5=> Manage Content Complete, 6=> Manage Content Incomplete');
                    }

                    return true;
                }),
            // check('status')
            //     .notEmpty()
            //     .withMessage('Status parameter is required')
            //     .isInt({ min: 0, max: 1 })
            //     .withMessage('Status must be 0 (Unpublished) or 1 (Published)'),
            check('globalfilter')
                .optional({ checkFalsy: true })
                .isString()
                .withMessage('Global filter must be a string'),
        ];
    }

    NewStatePriceConfigurationListValidator(): object {

        return [
            check('state_id')
                .notEmpty()
                .withMessage('State id parameter is required')
                .isInt({ min: 1 })
                .withMessage('State id parameter must be greater that 0')
        ];

    }

    NewStatePriceConfigurationUpdateValidator(): object {
        return [
            check('state_id')
                .notEmpty()
                .withMessage('State id parameter is required')
                .isInt({ min: 1 })
                .withMessage('State id parameter must be greater that 0'),
            check('compliance_report_period')
                .optional({ checkFalsy: true })
                .custom((value, { req }) => {
                    const compliance_report_period = req.body.compliance_report_period
                
                    if (compliance_report_period === undefined || compliance_report_period === null || compliance_report_period === '') {
                        return true;
                    }

                    if (![0, 1, 2, 3, "0", "1", "2", "3"].includes(compliance_report_period)) {
                        throw new Error('compliance_report_period must be in between 1 to 3, where 1 = W (Weekly), 2 = M (Monthly), 3 = Y (Yearly)');
                    }

                    return true;
                }),
            // Validate that permits_price_configuration is a non-empty array
            check('permits_price_configuration')
                .isArray({ min: 1 })
                .withMessage('permits_price_configuration must be a non-empty array'),

            // Validate each item inside permits_price_configuration
            check('permits_price_configuration.*.price_configuration_id')
                .notEmpty()
                .withMessage('price_configuration_id is required')
                .isInt({ min: 1 })
                .withMessage('price_configuration_id must be a positive integer'),

            check('permits_price_configuration.*.permit_category')
                .notEmpty()
                .withMessage('permit_category is required')
                .isIn([1, 2, 3])
                .withMessage('permit_category must be 1 (Fuel), 2 (Trip), or 3 (Combo Trip)'),

            check('permits_price_configuration.*.permit_type')
                .notEmpty()
                .withMessage('permit_type is required')
                .isIn([1, 2])
                .withMessage('permit_type must be 1 (Instant) or 2 (Click)'),

            check('permits_price_configuration.*.permit_fees')
                .optional()
                .isFloat({ min: 0 })
                .withMessage('permit_fees must be a valid non-negative decimal number'),

            check('permits_price_configuration.*.processing_fees')
                .optional()
                .isFloat({ min: 0 })
                .withMessage('processing_fees must be a valid non-negative decimal number'),

            check('permits_price_configuration.*.fax_delivery_fees')
                .optional()
                .isFloat({ min: 0 })
                .withMessage('fax_delivery_fees must be a valid non-negative decimal number'),

            check('permits_price_configuration.*.overladen_fees')
                .optional()
                .isFloat({ min: 0 })
                .withMessage('overladen_fees must be a valid non-negative decimal number'),

            check('permits_price_configuration.*.validity_period')
                .optional()
                .isIn([1, 7, 30, 90])
                .withMessage('validity_period must be 1, 7, 30, or 90'),

            check('permits_price_configuration.*.status')
                .optional()
                .isIn([0, 1])
                .withMessage('status must be 0 (Disabled) or 1 (Enabled)'),
        ];

    }

    NewStateInventoryAddMiddlewareValidator(): object {
        return [
            check('state_id')
                .notEmpty()
                .withMessage('State id parameter is required')
                .isInt({ min: 1 })
                .withMessage('State id parameter must be greater that 0'),
            check('permit_category')
                .notEmpty()
                .withMessage('permit_category is required')
                .isIn([1, 2, 3])
                .withMessage('permit_category must be 1 (Fuel), 2 (Trip), or 3 (Combo Trip)'),
            check('prefix')
                .notEmpty()
                .withMessage('Prefix is required')
                .isString()
                .withMessage('Prefix must be a string'),
            check('start_number')
                .notEmpty()
                .withMessage('Start Number is required')
                .isInt({ min: 1 })
                .withMessage('Start Number must be a positive integer'),
            check('total_permit')
                .notEmpty()
                .withMessage('Total Permit is required')
                .isInt({ min: 1 })
                .withMessage('Total Permit must be a positive integer'),
        ];
    }

    
    NewStateInventoryHistoryListMiddlewareValidator(): object {
        return [
            check('first')
                .notEmpty()
                .withMessage('first parameter is required')
                .isInt({ min: 0 })
                .withMessage('first parameter must be a non-negative integer'),
            check('rows')
                .notEmpty()
                .withMessage('rows parameter is required')
                .isInt({ min: 1 })
                .withMessage('rows parameter must be greater than 0'),
            check('sortField')
                .optional({ checkFalsy: true })
                .isIn(['start_number', 'end_number', 'total_permit', 'total_permits'])
                .withMessage('sortField must be start_number, end_number, or total_permit'),
            check('sortOrder')
                .optional({ nullable: true })
                .isIn([1, -1])
                .withMessage('sortOrder must be 1 or -1'),
            check('filters')
                .notEmpty()
                .withMessage('filters object is required')
                .isObject()
                .withMessage('filters must be an object'),
            check('filters.*.state_id')
                .notEmpty()
                .withMessage('State id parameter is required')
                .isInt({ min: 1 })
                .withMessage('State id parameter must be greater than 0'),
            check('filters.*.permit_category')
                .optional({ checkFalsy: true })
                .isIn([1, 2, 3])
                .withMessage('permit_category must be 1 (Fuel), 2 (Trip), or 3 (Combo Trip)'),
            check('filters.*.start_date')
                .optional({ checkFalsy: true })
                .isISO8601({ strict: true })
                .withMessage('start_date must be a valid YYYY-MM-DD date'),
            check('filters.*.end_date')
                .optional({ checkFalsy: true })
                .isISO8601({ strict: true })
                .withMessage('end_date must be a valid YYYY-MM-DD date'),
            check('globalfilter')
                .optional({ nullable: true })
                .isString()
                .withMessage('globalfilter must be a string'),
        ];
    }



    NewPermitInventoryListMiddlewareValidator(): object {
        return [
            check('first')
                .notEmpty()
                .withMessage('first parameter is required')
                .isInt({ min: 0 })
                .withMessage('first parameter must be a non-negative integer'),
            check('rows')
                .notEmpty()
                .withMessage('rows parameter is required')
                .isInt({ min: 1 })
                .withMessage('rows parameter must be greater than 0'),
            check('sortField')
                .optional({ checkFalsy: true })
                .isIn(['start_number', 'end_number', 'total_permit', 'total_permits', 'state'])
                .withMessage('sortField must be start_number, end_number, total_permits, or state'),
            check('sortOrder')
                .optional({ nullable: true })
                .isIn([1, -1])
                .withMessage('sortOrder must be 1 or -1'),
            check('filters')
                .optional({ nullable: true })
                .isObject()
                .withMessage('filters must be an object'),
            check('filters.permit_category')
                .optional({ checkFalsy: true })
                .isIn([1, 2, 3])
                .withMessage('permit_category must be 1 (Fuel), 2 (Trip), or 3 (Combo Trip)'),
            check('filters.start_date')
                .optional({ checkFalsy: true })
                .isISO8601({ strict: true })
                .withMessage('start_date must be a valid YYYY-MM-DD date'),
            check('filters.end_date')
                .optional({ checkFalsy: true })
                .isISO8601({ strict: true })
                .withMessage('end_date must be a valid YYYY-MM-DD date'),
            check('globalfilter')
                .optional({ nullable: true })
                .isString()
                .withMessage('globalfilter must be a string'),
        ];
    }



    NewMapFormConfigurationMiddlewareValidator(): object {
        return [            
            check('permit_category')
                .notEmpty()
                .withMessage('permit_category is required')
                .isInt()
                .withMessage('Permit category must be an integer')
                .isIn([1, 2, 3])
                .withMessage('permit_category must be 1 (Fuel), 2 (Trip), or 3 (Combo Trip)'),
            check('state_id')
                .notEmpty()
                .withMessage('State id parameter is required')
                .isInt({ min: 1 })
                .withMessage('State id parameter must be greater that 0'),
        ];
    }



    NewMapFormConfigurationUpdateMiddlewareValidator(): object {
        return [
            check('permit_category')
                .notEmpty()
                .withMessage('permit_category is required')
                .isInt()
                .withMessage('Permit category must be an integer')
                .isIn([1, 2, 3])
                .withMessage('permit_category must be 1 (Fuel), 2 (Trip), or 3 (Combo Trip)'),

            check('state_id')
                .notEmpty()
                .withMessage('State id parameter is required')
                .isInt({ min: 1 })
                .withMessage('State id parameter must be greater than 0'),

            check('is_show')
                .notEmpty()
                .withMessage('is_show is required')
                .isInt()
                .withMessage('is_show must be an integer')
                .isIn([0, 1])
                .withMessage('is_show must be 0 (Inactive) or 1 (Active)'),

            check('final_sections')
                .notEmpty()
                .withMessage('final_sections is required')
                .isArray({ min: 1 })
                .withMessage('final_sections must be a non-empty array'),

            check('final_sections.*.section_id')
                .notEmpty()
                .withMessage('section_id is required')
                .isInt({ min: 1 })
                .withMessage('section_id must be greater than 0'),

            check('final_sections.*.is_completed')
                .notEmpty()
                .withMessage('is_completed is required')
                .isBoolean()
                .withMessage('is_completed must be a boolean'),

            check('final_sections.*.section_name')
                .notEmpty()
                .withMessage('section_name is required')
                .isString()
                .withMessage('section_name must be a string'),

            check('final_sections.*.master_fields')
                .isArray()
                .withMessage('master_fields must be an array'),

            check('final_sections.*.master_fields.*.field_id')
                .notEmpty()
                .withMessage('field_id is required')
                .isInt({ min: 1 })
                .withMessage('field_id must be greater than 0'),

            check('final_sections.*.master_fields.*.field_name')
                .notEmpty()
                .withMessage('field_name is required')
                .isString()
                .withMessage('field_name must be a string'),

            check('final_sections.*.master_fields.*.field_code')
                .notEmpty()
                .withMessage('field_code is required')
                .isString()
                .withMessage('field_code must be a string'),

            check('final_sections.*.master_fields.*.type')
                .notEmpty()
                .withMessage('type is required')
                .isString()
                .withMessage('type must be a string'),

            check('final_sections.*.master_fields.*.sort_order')
                .notEmpty()
                .withMessage('sort_order is required')
                .isInt({ min: 1 })
                .withMessage('sort_order must be greater than 0'),

            check('final_sections.*.master_fields.*.is_required')
                .notEmpty()
                .withMessage('is_required is required')
                .isBoolean()
                .withMessage('is_required must be a boolean'),

            check('final_sections.*.master_fields.*.field_config')
                .optional()
                .isArray()
                .withMessage('field_config must be an array'),

            check('final_sections.*.master_fields.*.field_config.*.field_config_name')
                .notEmpty()
                .withMessage('field_config_name is required')
                .isString()
                .withMessage('field_config_name must be a string'),

            check('final_sections.*.master_fields.*.field_config.*.field_config_value')
                .exists({ checkNull: true })
                .withMessage('field_config_value is required and cannot be null'),

        ];
    }



    NewStatePermitListValidator(): object {
        return [
            check('first')
                .notEmpty()
                .withMessage('First parameter is required')
                .isInt({ min: 0 })
                .withMessage('First parameter must be a non-negative integer'),
            check('rows')
                .notEmpty()
                .withMessage('Rows parameter is required')
                .isInt({ min: 1 })
                .withMessage('Rows parameter must be a positive integer'),
            check('globalfilter')
                .optional({ checkFalsy: true })
                .isString()
                .withMessage('Global filter must be a string'),
        ];
    }



    NewStatePermitPriceListValidator(): object {
        return [
            check('state_id')
                .notEmpty()
                .withMessage('State id parameter is required')
                .isInt({ min: 1 })
                .withMessage('State id parameter must be greater that 0')
        ];
    }



    NewCheckPermitFieldsMiddlewareValidator(): object {
        return [
            check('cart_id')
            .notEmpty()
            .withMessage('Cart id parameter is required')
            .isInt({ min: 0 })
            .withMessage('Cart id parameter must be 0 or greater'),

        check('permit_category')
            .notEmpty()
            .withMessage('permit_category is required')
            .isInt()
            .withMessage('Permit category must be an integer')
            .isIn([1, 2, 3])
            .withMessage('permit_category must be 1 (Fuel), 2 (Trip), or 3 (Combo Trip)'),

        check('state_id')
            .notEmpty()
            .withMessage('State id parameter is required')
            .isInt({ min: 1 })
            .withMessage('State id parameter must be greater than 0'),

        check('user_id')
            .notEmpty()
            .withMessage('User id parameter is required')
            .isInt({ min: 1 })
            .withMessage('User id parameter must be greater than 0'),
        ]
    }

}