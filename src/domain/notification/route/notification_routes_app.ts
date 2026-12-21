import express from 'express';
import { Request, Response, NextFunction } from "express";
const router = express.Router();

const methodNotAllowed = (req: Request, res: Response, next: NextFunction) => global.Helpers.methodNotAllowedStatusBuild(res, 'Method not allowed');

import { common_middleware } from '../../../helper/common_middleware';
const commonmiddleware = new common_middleware();
import { NotificationControllerApp } from '../controller/notification_controller_app';
import { NotificationMiddleware } from '../middleware/notification_middleware';


const notificationMiddleware = new NotificationMiddleware();
const notificationController = new NotificationControllerApp();


let notificationListMiddleware: any[] = [
  commonmiddleware.checkAppVersionAllow,
  commonmiddleware.validateFormData,
  commonmiddleware.validateToken,
  notificationMiddleware.notificationListValidator(),
  commonmiddleware.checkforerrors
];

router.route('/list')
  .post(notificationListMiddleware, notificationController.notificationListController)
  .all(methodNotAllowed);

let notificationDelete: any[] = [
  commonmiddleware.checkAppVersionAllow,
  commonmiddleware.validateFormData,
  commonmiddleware.validateToken,
  notificationMiddleware.notificationDeleteValidator(),
  commonmiddleware.checkforerrors
];

router.route('/delete')
  .post(notificationDelete, notificationController.notificationDeleteController)
  .all(methodNotAllowed);


export const notification_routing_app = router; 