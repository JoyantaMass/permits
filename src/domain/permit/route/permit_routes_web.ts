import express from 'express';
import { Request, Response, NextFunction } from "express";
const router = express.Router();

const methodNotAllowed = (req: Request, res: Response, next: NextFunction) => global.Helpers.methodNotAllowedStatusBuild(res, 'Method not allowed');

import { common_middleware } from '../../../helper/common_middleware';
import { PermitMiddleware } from '../middleware/permit_middleware';

const permitMiddleware = new PermitMiddleware();
const commonmiddleware = new common_middleware();

import { PermitControllerWeb } from '../controller/permit_controller_web';
const permitController = new PermitControllerWeb();



let checkPermitFieldsMiddleware: any[] = [
  commonmiddleware.validateFormData,
  commonmiddleware.validateToken,
  // commonmiddleware.checkAllPermission,
  permitMiddleware.CheckExportOrderPdfMiddlewareValidator(),
  commonmiddleware.checkforerrors
];
router.route('/exportOrderPdf')
  .post(checkPermitFieldsMiddleware, permitController.exportOrderPdfController)
  .all(methodNotAllowed);


let checkCartListMiddleware: any[] = [
  commonmiddleware.validateToken,
  // commonmiddleware.checkAllPermission,
  commonmiddleware.checkforerrors
];
router.route('/cartList')
  .post(checkCartListMiddleware, permitController.cartListController)
  .all(methodNotAllowed);


export const permit_routing_web = router;