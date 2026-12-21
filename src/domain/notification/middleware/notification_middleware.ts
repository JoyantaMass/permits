import { body } from "express-validator";

export class NotificationMiddleware {
    constructor() {}

    notificationListValidator() {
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
        ];
    }

    notificationDeleteValidator() {
        return [
            body('id')
                .notEmpty()
                .withMessage('Please provide valid id')
                .isInt({ min: 0 })
                .withMessage('Please provide valid id'),
        ];
    }
} 