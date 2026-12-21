import express from 'express';
import { Request, Response, NextFunction } from "express";
const router = express.Router();

const methodNotAllowed = (req: Request, res: Response, next: NextFunction) => global.Helpers.methodNotAllowedStatusBuild(res, 'Method not allowed');

import { common_middleware } from '../../../helper/common_middleware';
import { AclController } from '../controller/acl_controller';
import { AclMiddleware } from '../middleware/acl_middleware';

let middleware: any[] = [];
const aclMiddleware=new AclMiddleware();
const commonmiddleware = new common_middleware();
const aclController = new AclController()

middleware = [
    commonmiddleware.validateFormData,
    commonmiddleware.validateToken,  
    commonmiddleware.checkAllPermission,
    aclMiddleware.createUpdateRoles(),
    commonmiddleware.checkforerrors
]
router.route('/createRole')
    .post(middleware, aclController.createRole)
    .all(methodNotAllowed); 

middleware = [
    commonmiddleware.validateFormData,
    commonmiddleware.validateToken,  
    commonmiddleware.checkAllPermission,
    aclMiddleware.roleListvalidation(),
    commonmiddleware.checkforerrors
]
router.route('/roleList')
    .post(middleware, aclController.roleList)
    .all(methodNotAllowed); 

middleware = [
    commonmiddleware.validateFormData,
    commonmiddleware.validateToken,  
    commonmiddleware.checkAllPermission,
    aclMiddleware.roleDeletevalidation(),
    commonmiddleware.checkforerrors
]
router.route('/roleDelete')
    .post(middleware, aclController.roleDelete)
    .all(methodNotAllowed);

middleware = [
    commonmiddleware.validateFormData,
    commonmiddleware.validateToken,  
    commonmiddleware.checkAllPermission,
    aclMiddleware.createUserRequestValidation(),
    commonmiddleware.checkforerrors
]
router.route('/createUser')
    .post(middleware, aclController.createUser)
    .all(methodNotAllowed);

middleware = [
    commonmiddleware.validateToken,
    commonmiddleware.checkAllPermission,
]
router.route('/userList')
    .post(middleware, aclController.userList)
    .all(methodNotAllowed);

middleware = [
    commonmiddleware.validateFormData,
    commonmiddleware.validateToken,  
    // commonmiddleware.checkAllPermission,
    aclMiddleware.userDeleteValidation(),
    commonmiddleware.checkforerrors
]
router.route('/deleteUser')
    .post(middleware, aclController.deleteUser)
    .all(methodNotAllowed);

middleware = [
    commonmiddleware.validateFormData,
    commonmiddleware.validateToken,
    commonmiddleware.checkAllPermission,
    aclMiddleware.createPermissionValidationRule(),
    commonmiddleware.checkforerrors
]
router.route('/createPermission')
    .post(middleware, aclController.createPermission)
    .all(methodNotAllowed);

middleware = [
    commonmiddleware.validateFormData,
    commonmiddleware.validateToken,
    commonmiddleware.checkAllPermission,
    aclMiddleware.viewAllPermissionValidation(),
    commonmiddleware.checkforerrors
]
router.route('/getAllPermission')
    .post(middleware, aclController.getAllPermission)
    .all(methodNotAllowed);

middleware = [
    commonmiddleware.validateToken,
]
router.route('/checkAllPermission')
    .post(middleware, aclController.checkAllPermission)
    .all(methodNotAllowed);

middleware = [
    commonmiddleware.validateToken,
    commonmiddleware.checkforerrors
]
router.route('/userDetails')
    .post(middleware, aclController.userDetailsAdminController)
    .all(methodNotAllowed);

export const acl_routing = router;