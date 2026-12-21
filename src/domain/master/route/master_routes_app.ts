import express from 'express';
import { Request, Response, NextFunction } from "express";
const router = express.Router();

const methodNotAllowed = (req: Request, res: Response, next: NextFunction) => global.Helpers.methodNotAllowedStatusBuild(res, 'Method not allowed');

import { common_middleware } from '../../../helper/common_middleware';
import { MasterMiddleware } from '../middleware/master_middleware';

const masterMiddleware = new MasterMiddleware();
const commonmiddleware = new common_middleware();

import { MasterControllerApp } from '../controller/master_controller_app';
const masterController = new MasterControllerApp();




let colorListMiddleware: any[] = [
  commonmiddleware.checkAppVersionAllow,
  commonmiddleware.validateFormData,
  commonmiddleware.validateToken,
  commonmiddleware.checkAllPermission,
  masterMiddleware.colorListValidator(),
  commonmiddleware.checkforerrors
];

router.route('/colourList')
  .post(colorListMiddleware, masterController.colorListController)
  .all(methodNotAllowed);

export const master_routing_app = router; 