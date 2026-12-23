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
}