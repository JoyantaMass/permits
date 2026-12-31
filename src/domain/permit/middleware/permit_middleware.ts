import { check } from "express-validator";

export class PermitMiddleware {
    CheckExportOrderPdfMiddlewareValidator(): object {

        return [
            check('order_id')
                .trim()
                .notEmpty()
                .withMessage('Order id parameter is required')
                .isInt({ min: 1 })
                .withMessage('Order id parameter must be greater that 0'),

            check('permit_ids')
                .isArray({ min: 1 })
                .withMessage('Permit ids parameter is required and must be a non-empty array')
                .bail(),

            check('permit_ids.*')
                .isString()
                .withMessage('Each permit id must be a string')
                .trim()
                .notEmpty()
                .withMessage('Permit id cannot be empty'),
        ];

    }
}