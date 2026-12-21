import { body, check } from "express-validator";

export class MasterMiddleware {
    constructor() {}

    stateListValidator() {
        return [
            body('first')
                .notEmpty()
                .withMessage('First parameter is required')
                .isInt({ min: 0 })
                .withMessage('First parameter must be a non-negative integer'),
            body('rows')
                .notEmpty()
                .withMessage('Rows parameter is required')
                .isInt({ min: 1 })
                .withMessage('Rows parameter must be a positive integer'),
            body('status')
                .notEmpty()
                .withMessage('Status parameter is required')
                .isInt({ min: 0, max: 2 })
                .withMessage('Status must be 0 (Inactive), 1 (Active), or 2 (All)'),
            body('globalFilter')
                .optional({ checkFalsy: true })
                .isString()
                .withMessage('Global filter must be a string'),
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
            body('sortField')
                .optional({checkFalsy: true})
                .isIn(["state_name"])
                .withMessage('Please provide valid sort field'),
        ];
    }

    addEditFuelTypeValidationRule() {
        return [
            check('fuel_type_id')
                .notEmpty()
                .withMessage("Please provide fuel type id.")
                .isInt({ min: 0 })
                .withMessage("Please provide fuel type id."),
 
            check('fuel_type')
                .trim()
                .notEmpty()
                .withMessage("Please provide fuel type.")
                .isLength({ min: 1, max: 50 })
                .withMessage('Maximum 50 characters allowed for fuel type.'),
 
            check('status')
                .notEmpty()
                .withMessage("Please provide status.")
                .isInt({ min: 0, max: 1 })
                .withMessage("Status must be 0 (Inactive) or 1 (Active).")
        ];
    }

    fuelTypeListValidator() {
        return [
            body('first')
                .notEmpty()
                .withMessage('First parameter is required')
                .isInt({ min: 0 })
                .withMessage('First parameter must be a non-negative integer'),
            body('rows')
                .notEmpty()
                .withMessage('Rows parameter is required')
                .isInt({ min: 1 })
                .withMessage('Rows parameter must be a positive integer'),
            body('status')
                .optional({ checkFalsy: true })
                .isInt({ min: 0, max: 1 })
                .withMessage('Status must be 0 (Inactive) or 1 (Active)'),
            body('globalFilter')
                .optional({ checkFalsy: true })
                .isString()
                .withMessage('Global filter must be a string'),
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
            body('sortField')
                .optional({checkFalsy: true})
                .isIn(["fuel_type", "status", "created_at"])
                .withMessage('Please provide valid sort field'),
        ];
    }

    addEditColorValidationRule() {
        return [
            check('color_id')
                .notEmpty()
                .withMessage("Please provide colour id.")
                .isInt({ min: 0 })
                .withMessage("Please provide colour id."),
 
            check('color_name')
                .trim()
                .notEmpty()
                .withMessage("Please provide colour name.")
                .isLength({ min: 1, max: 100 })
                .withMessage('Maximum 100 characters allowed for colour name.'),
 
            check('hex_code')
                .trim()
                .notEmpty()
                .withMessage("Please provide hex code.")
                .isLength({ min: 1, max: 7 })
                .withMessage('Maximum 7 characters allowed for hex code.')
                .matches(/^#[A-Fa-f0-9]{6}$/)
                .withMessage('Hex code must be in valid format (e.g., #FF0000).'),
 
            check('status')
                .notEmpty()
                .withMessage("Please provide status.")
                .isInt({ min: 0, max: 1 })
                .withMessage("Status must be 0 (Inactive) or 1 (Active).")
        ];
    }

    colorListValidator() {
        return [
            body('first')
                .notEmpty()
                .withMessage('First parameter is required')
                .isInt({ min: 0 })
                .withMessage('First parameter must be a non-negative integer'),
            body('rows')
                .notEmpty()
                .withMessage('Rows parameter is required')
                .isInt({ min: 1 })
                .withMessage('Rows parameter must be a positive integer'),
            body('status')
                .optional({ checkFalsy: true })
                .isInt({ min: 0, max: 1 })
                .withMessage('Status must be 0 (Inactive) or 1 (Active)'),
            body('globalFilter')
                .optional({ checkFalsy: true })
                .isString()
                .withMessage('Global filter must be a string'),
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
            body('sortField')
                .optional({checkFalsy: true})
                .isIn(["colour_name", "status", "created_at"])
                .withMessage('Please provide valid sort field'),
        ];
    }

    addEditBrandValidationRule() {
        return [
            check('brand_id')
                .notEmpty()
                .withMessage("Please provide brand id.")
                .isInt({ min: 0 })
                .withMessage("Brand id must be valid id."),
 
            check('brand_name')
                .trim()
                .notEmpty()
                .withMessage("Please provide brand name.")
                .isLength({ min: 1, max: 100 })
                .withMessage('Maximum 100 characters allowed for brand name.'),
 
            check('status')
                .notEmpty()
                .withMessage("Please provide status.")
                .isInt({ min: 0, max: 1 })
                .withMessage("Status must be 0 (Inactive) or 1 (Active).")
        ];
    }

    brandListValidator() {
        return [
            body('first')
                .notEmpty()
                .withMessage('First parameter is required')
                .isInt({ min: 0 })
                .withMessage('First parameter must be a non-negative integer'),
            body('rows')
                .notEmpty()
                .withMessage('Rows parameter is required')
                .isInt({ min: 1 })
                .withMessage('Rows parameter must be a positive integer'),
            body('status')
                .optional({ checkFalsy: true })
                .isInt({ min: 0, max: 1 })
                .withMessage('Status must be 0 (Inactive) or 1 (Active)'),
            body('globalFilter')
                .optional({ checkFalsy: true })
                .isString()
                .withMessage('Global filter must be a string'),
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
            body('sortField')
                .optional({checkFalsy: true})
                .isIn(["brand_name", "status", "created_at"])
                .withMessage('Please provide valid sort field'),
        ];
    }

    addEditCityValidationRule() {
        return [
            check('city_id')
                .notEmpty()
                .withMessage("Please provide city id.")
                .isInt({ min: 0 , max:Number("9223372036854775807")})
                .withMessage("Please provide city id."),
 
            check('city_name')
                .trim()
                .notEmpty()
                .withMessage("Please provide city name.")
                .isLength({ min: 1, max: 100 })
                .withMessage('Maximum 100 characters allowed for city name.'),
 
            check('state_id')
                .notEmpty()
                .withMessage("Please provide valid state.")
                .isInt({ min: 1 ,max:Number("9223372036854775807")})
                .withMessage("Please provide valid state."),

            check('asset_manager_id')
                .notEmpty()
                .withMessage("Please provide valid Asset manager.")
                .isArray()
                .withMessage("Asset manager id must be an array.")
                .custom(async (value: any) => {
                    if (!Array.isArray(value) || value.length === 0) {
                        throw new Error('Asset manager id must be a non-empty array.');
                    }
                    return true;
                }),

            check('notes')
                .optional({ checkFalsy: true })
                .trim()
                .isLength({ min: 0, max: 250 })
                .withMessage('Maximum 250 characters allowed for notes.'),

            check('status')
                .optional({ checkFalsy: true })
                .isInt({ min: 0, max: 2 })
                .withMessage("Status must be 0 (Inactive), 1 (Active), or 2 (Unpublished).")
        ];
    }

    cityListValidator() {
        return [
            body('first')
                .notEmpty()
                .withMessage('First parameter is required')
                .isInt({ min: 0 })
                .withMessage('First parameter must be a non-negative integer'),
            body('rows')
                .notEmpty()
                .withMessage('Rows parameter is required')
                .isInt({ min: 1 })
                .withMessage('Rows parameter must be a positive integer'),
            body('filters')
                .optional({ checkFalsy: true })
                .isObject()
                .withMessage('Filters must be an object'),
            body('filters.status')
                .optional({ checkFalsy: true })
                .isIn(['0', '1', '2', ''])
                .withMessage('Status filter must be 0 (Inactive), 1 (Active), 2 (Unpublished), or empty'),
            body('filters.region')
                .optional({ checkFalsy: true })
                .isInt({ min: 1 })
                .withMessage('Region filter must be a positive integer'),
            body('filters.asset_manager')
                .optional({ checkFalsy: true })
                .isInt({ min: 1 })
                .withMessage('Asset manager filter must be a positive integer'),
            body('globalFilter')
                .optional({ checkFalsy: true })
                .isString()
                .withMessage('Global filter must be a string'),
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
            body('sortField')
                .optional({ checkFalsy: true })
                .isIn(['city_name', 'status', 'created_at', ''])
                .withMessage('Please provide valid sort field')
        ];
    }

    deleteFuelTypeValidationRule() {
        return [
            check('fuel_type_id')
                .notEmpty()
                .withMessage("Please provide valid fuel type id.")
                .isInt({ min: 1 })
                .withMessage("Please provide valid fuel type id.")
        ];
    }

    deleteColorValidationRule() {
        return [
            check('color_id')
                .notEmpty()
                .withMessage("Please provide valid colour id.")
                .isInt({ min: 1 })
                .withMessage("Please provide valid colour id.")
        ];
    }

    deleteCityValidationRule() {
        return [
            check('city_id')
                .notEmpty()
                .withMessage("Please provide valid city id.")
                .isInt({ min: 1 })
                .withMessage("Please provide valid city id.")
        ];
    }

    deleteBrandValidationRule() {
        return [
            check('brand_id')
                .notEmpty()
                .withMessage("Please provide valid brand id.")
                .isInt({ min: 1 })
                .withMessage("Please provide valid brand id.")
        ];
    }
    settingViewValidationRule () {
        return [
            check('settings_id')
                .notEmpty()
                .withMessage("Please provide valid city id.")
                .isInt({ min: 1 })
                .withMessage("Please provide valid city id.")
        ];
    }

    settingUpdateValidationRule() {

        return [
            check('settings_id')
                .notEmpty()
                .withMessage("Please provide valid settings id.")
                .bail()
                .isInt({ min: 1 })
                .withMessage("Please provide valid settings id."),

            check('json')
                .notEmpty()
                .withMessage("Please provide valid json.")
                .bail()
                .isObject()
                .withMessage("json must be a valid object."),

            check('json.website_settings')
                .notEmpty()
                .withMessage("website_settings is required.")
                .bail()
                .withMessage("website_settings must be a non-empty object."),

            body('json.website_settings')
                .custom((value) => {
                    const requiredKeys = [
                        'community_fee',
                        'transfer_price',
                        'waitlist_price',
                        'daily_penalties',
                        'subscription_price',
                        'refferal_credit',
                        'amc_discount_percentage',
                        'community_strike_fee',
                        'transfer_strike_price',
                        'waitlist_strike_price',
                        'subscription_strike_price',
                    ];
                    for (const item in value) {
                        if (!requiredKeys.includes(item)) {
                            throw new Error(`Invalid setting key: '${item}'`);
                        }
                    }
                    return true;
                })
        ];
    }


} 