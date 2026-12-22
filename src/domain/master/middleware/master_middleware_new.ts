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
}