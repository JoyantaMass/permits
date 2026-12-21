import express from 'express';
import { Request, Response, NextFunction } from "express";
const router = express.Router();

const methodNotAllowed = (req: Request, res: Response, next: NextFunction) => global.Helpers.methodNotAllowedStatusBuild(res, 'Method not allowed');

import { common_middleware } from '../../../helper/common_middleware';
import { AclMiddleware } from '../middleware/acl_middleware';
import { AclAppController } from '../controller/acl_controller_app';

let middleware: any[] = [];
const commonmiddleware = new common_middleware();
const aclappController = new AclAppController()

middleware = [
    // commonmiddleware.validateFormData,
    commonmiddleware.validateToken,
    commonmiddleware.checkforerrors
]
router.route('/userDetails')
    .post(middleware, aclappController.userDetailsAppController)
    .all(methodNotAllowed);

export const acl_routing_app = router;