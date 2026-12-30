import express from 'express';
import { Request, Response, NextFunction } from "express";
const router = express.Router();

const methodNotAllowed = (req: Request, res: Response, next: NextFunction) => global.Helpers.methodNotAllowedStatusBuild(res, 'Method not allowed');

import { common_middleware } from '../../../helper/common_middleware';
import { MasterMiddleware } from '../middleware/master_middleware';
import { MasterMiddlewareNew } from '../middleware/master_middleware_new';

const masterMiddleware = new MasterMiddleware();
const masterMiddlewareNew = new MasterMiddlewareNew();
const commonmiddleware = new common_middleware();

import { MasterControllerAdmin } from '../controller/master_controller_admin';
const masterController = new MasterControllerAdmin();


// let addEditColorMiddleware: any[] = [
//   commonmiddleware.validateFormData,
//   commonmiddleware.validateToken,
//   commonmiddleware.checkAllPermission,
//   masterMiddleware.addEditColorValidationRule(),
//   commonmiddleware.checkforerrors
// ];

// router.route('/addEditColour')
//   .post(addEditColorMiddleware, masterController.addEditColorController)
//   .all(methodNotAllowed);

let colorListMiddleware: any[] = [
  commonmiddleware.validateFormData,
  commonmiddleware.validateToken,
  commonmiddleware.checkAllPermission,
  masterMiddleware.colorListValidator(),
  commonmiddleware.checkforerrors
];

router.route('/colourList')
  .post(colorListMiddleware, masterController.colorListController)
  .all(methodNotAllowed);

let stateListMiddleware: any[] = [
  commonmiddleware.validateFormData,
  commonmiddleware.validateToken,
  // commonmiddleware.checkAllPermission,
  masterMiddlewareNew.NewStateListValidator(),
  commonmiddleware.checkforerrors
];
router.route('/stateManagement')
  .post(stateListMiddleware, masterController.stateListController)
  .all(methodNotAllowed);


let statePriceConfigurationListMiddleware: any[] = [
  commonmiddleware.validateFormData,
  commonmiddleware.validateToken,
  // commonmiddleware.checkAllPermission,
  masterMiddlewareNew.NewStatePriceConfigurationListValidator(),
  commonmiddleware.checkforerrors
];
router.route('/priceConfiguration')
  .post(statePriceConfigurationListMiddleware, masterController.statePriceConfigurationListController)
  .all(methodNotAllowed);



let statePriceConfigurationUpdateMiddleware: any[] = [
  commonmiddleware.validateFormData,
  commonmiddleware.validateToken,
  // commonmiddleware.checkAllPermission,
  masterMiddlewareNew.NewStatePriceConfigurationUpdateValidator(),
  commonmiddleware.checkforerrors
];
router.route('/priceConfigurationUpdate')
  .post(statePriceConfigurationUpdateMiddleware, masterController.statePriceConfigurationUpdateController)
  .all(methodNotAllowed);



let stateInventoryAddMiddleware: any[] = [
  commonmiddleware.validateFormData,
  commonmiddleware.validateToken,
  // commonmiddleware.checkAllPermission,
  masterMiddlewareNew.NewStateInventoryAddMiddlewareValidator(),
  commonmiddleware.checkforerrors
];
router.route('/addInventory')
  .post(stateInventoryAddMiddleware, masterController.stateInventoryAddController)
  .all(methodNotAllowed);



let stateInventoryHistoryListMiddleware: any[] = [
  commonmiddleware.validateFormData,
  commonmiddleware.validateToken,
  // commonmiddleware.checkAllPermission,
  masterMiddlewareNew.NewStateInventoryHistoryListMiddlewareValidator(),
  commonmiddleware.checkforerrors
];
router.route('/inventoryHistory')
  .post(stateInventoryHistoryListMiddleware, masterController.stateInventoryHistoryListController)
  .all(methodNotAllowed);



let permitInventoryListMiddleware: any[] = [
  commonmiddleware.validateFormData,
  commonmiddleware.validateToken,
  // commonmiddleware.checkAllPermission,
  masterMiddlewareNew.NewPermitInventoryListMiddlewareValidator(),
  commonmiddleware.checkforerrors
];
router.route('/permitInventory')
  .post(permitInventoryListMiddleware, masterController.permitInventoryListController)
  .all(methodNotAllowed);



let mapFormConfigurationMiddleware: any[] = [
  commonmiddleware.validateFormData,
  commonmiddleware.validateToken,
  // commonmiddleware.checkAllPermission,
  masterMiddlewareNew.NewMapFormConfigurationMiddlewareValidator(),
  commonmiddleware.checkforerrors
];
router.route('/manageFields')
  .post(mapFormConfigurationMiddleware, masterController.mapFormConfigurationController)
  .all(methodNotAllowed);



let mapFormConfigurationUpdateMiddleware: any[] = [
  commonmiddleware.validateFormData,
  commonmiddleware.validateToken,
  // commonmiddleware.checkAllPermission,
  masterMiddlewareNew.NewMapFormConfigurationUpdateMiddlewareValidator(),
  commonmiddleware.checkforerrors
];
router.route('/updateFields')
  .post(mapFormConfigurationUpdateMiddleware, masterController.mapFormConfigurationUpdateController)
  .all(methodNotAllowed);



let statePermitListMiddleware: any[] = [
  commonmiddleware.validateFormData,
  commonmiddleware.validateToken,
  // commonmiddleware.checkAllPermission,
  masterMiddlewareNew.NewStatePermitListValidator(),
  commonmiddleware.checkforerrors
];
router.route('/statePermits')
  .post(statePermitListMiddleware, masterController.statePermitListController)
  .all(methodNotAllowed);



let statePermitPriceListMiddleware: any[] = [
  commonmiddleware.validateFormData,
  commonmiddleware.validateToken,
  // commonmiddleware.checkAllPermission,
  masterMiddlewareNew.NewStatePermitPriceListValidator(),
  commonmiddleware.checkforerrors
];
router.route('/statePermitPrice')
  .post(statePermitPriceListMiddleware, masterController.statePermitPriceListController)
  .all(methodNotAllowed);



let checkPermitFieldsMiddleware: any[] = [
  commonmiddleware.validateFormData,
  commonmiddleware.validateToken,
  // commonmiddleware.checkAllPermission,
  masterMiddlewareNew.NewCheckPermitFieldsMiddlewareValidator(),
  commonmiddleware.checkforerrors
];
router.route('/checkPermitFields')
  .post(checkPermitFieldsMiddleware, masterController.checkPermitFieldsController)
  .all(methodNotAllowed);


export const master_routing_admin = router;