import { check } from "express-validator";
export class AuthMiddleware{

    constructor(){

    }

     generateAuthCodeValidationRule() {
        return [
            check('email').trim().not().isEmpty().withMessage('Please enter Email address.').isEmail().withMessage('Please enter valid email address.'),

            check('password').trim().not().isEmpty().withMessage('Please enter password.'),

            check('client_secret').trim().not().isEmpty().withMessage('Please provide client secret.'),
            
            check('api_version').trim().not().isEmpty().withMessage('Please provide api version.'),

            check('device_os_type').not().isEmpty().withMessage('Please provide device os type.').bail().isIn([1, 2, 3]).withMessage('Please provide valid device os type.').custom((value: any, { req }) => {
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
                } else if (value == 3) { // 3 => Web
                    if (!req.body.browser_id || req.body.browser_id.trim() == '') {
                        throw new Error('Please provide browser id.');
                    } else if (req.body.browser_id.length > 250) {
                        throw new Error('The maximum length allowed is 250 characters.');
                    }
                    if (!req.body.browser_version || req.body.browser_version.trim() == '') {
                        throw new Error('Please provide browser version.');
                    } else if (req.body.browser_version.length > 50) {
                        throw new Error('The maximum length allowed is 50 characters.');
                    }
                    if (!req.body.session_id || req.body.session_id.trim() == '') {
                        throw new Error('Please provide session id.');
                    } else if (req.body.session_id.length > 250) {
                        throw new Error('The maximum length allowed is 250 characters.');
                    }
                    if (!req.body.browser_name || req.body.browser_name.trim() == '') {
                        throw new Error('Please provide browser name.');
                    } else if (req.body.browser_name.length > 80) {
                        throw new Error('The maximum length allowed is 80 characters.');
                    }
                }
                return true;
            })
        ];
    }

    regenrateTokenValidationRule() {
        return [
            check('refresh_token').trim().not().isEmpty().withMessage('Please provide refresh token.')
        ];
    }

    generateTokenValidationRule() {
        return [
            check('authorization_code').trim().not().isEmpty().withMessage('Please provide Authorization code.')
        ];
    }
    changePasswordValidation() {
        return [
            check('old_password').trim().not().isEmpty().withMessage('Please old password.'),
            check('new_password').trim().not().isEmpty().withMessage('Please provide new password.')
            .custom((value, { req }) => {
                    if (req.body.old_password == req.body.new_password) {
                        throw new Error("Old password and new passowrd cannot be same")
                    }
                    return true;
                }),
            check('confirm_password').trim().not().isEmpty().withMessage('Please provide confirm password')
                .custom((value, { req }) => {
                    if (req.body.new_password !== req.body.confirm_password) {
                        throw new Error("Confirm password not matched")
                    }
                    return true;
                })
        ];
    }

    checkEmailValidation(){
        return[
            check('email').trim().not().isEmpty().withMessage('Please enter Email address.').isEmail().withMessage('Please enter valid email address.'),
        ]
    }

    checkOTPValidation() {
        return [
            check('email').trim().not().isEmpty().withMessage('Please enter Email address.').isEmail().withMessage('Please enter valid email address.'),
            check('otp').trim().not().isEmpty().withMessage('Please enter OTP.').isString().isLength({ min: 4, max: 4 }).withMessage('Please enter valid OTP.')
        ]
    }

    resetPasswordValidation(){
        return [
            check('email').trim().not().isEmpty().withMessage('Please provide email id').isEmail().withMessage('Please provide valid email id'),
            check('new_password').trim().not().isEmpty().withMessage('Please provide new password').isLength({ min: 8 }).withMessage('Password should have at least 8 characters.'),
            check('confirm_password').not().isEmpty().withMessage('Please provide confirm password').if(check('new_password').exists()).custom((value, { req }) => {
                if (value !== req.body.new_password) {
                    throw new Error('New password and confirm password not matched');
                }
                return true;
            })
        ]
    }

}
