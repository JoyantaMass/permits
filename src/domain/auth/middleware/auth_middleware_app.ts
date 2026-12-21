import { check } from "express-validator";


export class AppAuthMiddleware{

    constructor(){}

    sendOtpValidationRule() {
        return [
            check('phone').trim().not().isEmpty().withMessage('Please provide phone no.').isLength({min:10, max:15}).withMessage('Please provide valid phone no.'),
            check('client_secret').trim().not().isEmpty().withMessage('Please provide client secret.'),
        ];
    }

    verifyOtpValidationRule() {
        return [
            check('phone').trim().not().isEmpty().withMessage('Please provide phone no.'),

            check('otp').trim().not().isEmpty().withMessage('Please provide OTP.').isLength({min: 4}).withMessage('Please provide valid OTP.'),

            check('client_secret').trim().not().isEmpty().withMessage('Please provide client secret.'),
            
            check('api_version').trim().not().isEmpty().withMessage('Please provide api version.'),

            check('device_os_type').not().isEmpty().withMessage('Please provide device os type.').bail().isIn([1, 2]).withMessage('Please provide valid device os type.')
            .custom((value: any, { req }) => {
                if (value == 1 || value == 2) { // 1 => Android, 2 => Web 
                    if (!req.body.app_version || req.body.app_version.trim() == '') {
                        throw new Error('Please provide app version.');
                    } else if (req.body.app_version.length > 10) {
                        throw new Error('The maximum length allowed is 10 characters.');
                    }
                    if (!req.body.device_uid || req.body.device_uid.trim() == '') {
                        throw new Error('Please provide device uid.');
                    } else if (req.body.device_uid.length > 50) {
                        throw new Error('The maximum length allowed is 50 characters.');
                    }
                    if (!req.body.device_token || req.body.device_token.trim() == '') {
                        throw new Error('Please provide device token.');
                    } else if (req.body.device_token.length > 200) {
                        throw new Error('The maximum length allowed is 200 characters.');
                    }
                    if (!req.body.device_name || req.body.device_name.trim() == '') {
                        throw new Error('Please provide device name.');
                    } else if (req.body.device_name.length > 50) {
                        throw new Error('The maximum length allowed is 50 characters.');
                    }
                    if (!req.body.device_model || req.body.device_model.trim() == '') {
                        throw new Error('Please provide device model.');
                    } else if (req.body.device_model.length > 20) {
                        throw new Error('The maximum length allowed is 20 characters.');
                    }
                    if (!req.body.device_version || req.body.device_version.trim() == '') {
                        throw new Error('Please provide device version.');
                    } else if (req.body.device_version.length > 10) {
                        throw new Error('The maximum length allowed is 10 characters.');
                    }
                } 
                return true;
            })
        ];
    }

    verifyReferralCodeValidationRule() {
        return [
            check('referral_code')
                .trim()
                .not()
                .isEmpty()
                .withMessage('Referral code is required')
                .isString()
                .withMessage('Referral code must be a string')
        ];
    }
    validDeviceUid (){
        return [
            check('device_uid')
                .trim()
                .not()
                .isEmpty()
                .withMessage('Device UID is required')
                .isString()
                .withMessage('Device UID must be a string')
        ];
    }
}
