import { check } from "express-validator";
import { common_helper } from "../../../helper/common_helper";

export class AclMiddleware{
    private _common_helper= new common_helper()
    constructor(){}

    createUpdateRoles() {
        return [
            check('role_id').isInt({min : 0}).withMessage('Please provide valid role id.'),

            check('role_name').trim().notEmpty().withMessage('Please provide role name.').isLength({ max: 50 }).withMessage('role name must not exceed 50 characters.'),
            
            check('status').isInt({min: 0, max:1}).withMessage('Please provide valid status.'),                             
        ]
    }

    createPermissionValidationRule() {
        return [
            check('role_id').not().isEmpty().withMessage("Please provide role id.").isInt({min : 1}).withMessage('Please provide valid role id.'),

            check('permission_details').notEmpty().withMessage('Please provide permission details.').custom((value:any)=>{
                try{
                    if(!Array.isArray(value)){
                        throw new Error('Please provide valid permission details.');
                    }
                    JSON.stringify(value);

                }catch(err){
                    throw new Error('Please provide valid permission details.');
                }
                return true;
            })                
        ]
    }

    viewAllPermissionValidation() {
        return [
            check('role_id').not().isEmpty().withMessage("Please provide role id.").isInt({min : 1}).withMessage('Please provide valid role id.'),
        ]
    }             
    
    roleListvalidation() {
        return [
            check('status').isInt({min :0,max:2}).withMessage('Please provide valid status.'),                             
        ]
    }
    
    roleDeletevalidation() {
        return [
            check('role_id').isInt({min : 1}).withMessage('Please provide valid role id.')                           
        ]
    }

   createUserRequestValidation() {
        return [
            check('user_id')
                .isInt({ min: 0 })
                .withMessage('Please provide valid user id.'),

            check('role_id')
                .isInt({ min: 1 })
                .withMessage('Please provide valid role.'),

            check('user_password')
                .if(check('user_id').equals('0'))
                .trim()
                .notEmpty()
                .withMessage('Please provide user password.')
                .isLength({ min: 8, max: 100 })
                .withMessage('Password must be 8 to 100 characters.')
                .custom((value: any) => {
                    return this._common_helper.strongPasswordCheck(value)
                }),

            check('name')
                .trim()
                .notEmpty()
                .withMessage('Please provide name.')
                .isLength({ max: 100 })
                .withMessage('User name must not exceed 100 characters.'),

            check('status')
                .isInt({ min: 0, max: 1 })
                .withMessage('Please provide valid status.'),

            check('user_email')
                .isEmail()
                .withMessage('Please provide valid email id.')
                .isLength({ max: 100 })
                .withMessage('Email id must not exceed 100 characters.'),

            check('phone')
                .optional({ checkFalsy: true })
                .trim()
                .notEmpty()
                .withMessage('Please provide phone number.')
                .matches(/^[0-9]{10,15}$/)
                .withMessage('Phone number must be 10 to 15 digits.'),

            check('job_title')
                .optional({ checkFalsy: true })
                .isLength({ max: 150 })
                .withMessage('Job title must not exceed 150 characters.'),

            check('city')
                .optional({ checkFalsy: true })
                .trim()
                .notEmpty()
                .withMessage('Please provide city.')
                .isLength({ max: 100 })
                .withMessage('City name must not exceed 100 characters.'),

            check('state')
                .optional({ checkFalsy: true })
                .trim()
                .notEmpty()
                .withMessage('Please provide state.')
                .isLength({ max: 100 })
                .withMessage('State name must not exceed 100 characters.'),

            check('address1')
                .optional({ checkFalsy: true })
                .trim()
                .notEmpty()
                .withMessage('Please provide address line 1.')
                .isLength({ max: 255 })
                .withMessage('Address line 1 must not exceed 255 characters.'),

            check('address2')
                .optional({ checkFalsy: true })
                .trim()
                .isLength({ max: 255 })
                .withMessage('Address line 2 must not exceed 255 characters.'),

            check('zipcode')
                .optional({ checkFalsy: true })
                .trim()
                .notEmpty()
                .withMessage('Please provide zipcode.')
                .matches(/^[0-9]{4,10}$/)
                .isLength({ min:4 , max: 12 })
                .withMessage('Zipcode must be between 4 to 12 digits.')
        ];
    }


    userDeleteValidation() {
        return [
            check('user_id').isInt({min : 1}).withMessage('Please provide valid user id.'),                           
        ]
    }

    assetManagerListValidation() {
        return [
            check('first')
                .isInt({ min: 0 })
                .withMessage('Please prodvide valid first.'),

            check('rows')
                .isInt({ min: 1 })
                .withMessage('Please prodvide valid rows.'),

            check('status')
                .optional({ checkFalsy: true })
                .isInt({ min: 0, max: 1 })
                .withMessage('Status must be 0 (Inactive) or 1 (Active).'),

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

            check('globalFilter')
                .optional({ checkFalsy: true })
                .isString()
                .withMessage('Global filter must be a string.')
        ]
    }

     assetManagerDeleteValidation() {
        return [
            check('asset_manager_id').isInt({min : 1}).withMessage('Please provide valid asset manager id.'),   
            
            check('city_id').isInt({min : 1}).withMessage('Please provide valid city id.'),            
        ]
    }
    
}
