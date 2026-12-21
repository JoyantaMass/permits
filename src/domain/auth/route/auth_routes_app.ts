import express from 'express';
import { Request, Response, NextFunction } from "express";
const router = express.Router();

const methodNotAllowed = (req: Request, res: Response, next: NextFunction) => global.Helpers.methodNotAllowedStatusBuild(res, 'Method not allowed');

import { AppAuthMiddleware } from '../middleware/auth_middleware_app';
const appAuthMiddleware = new AppAuthMiddleware();

import { common_middleware } from '../../../helper/common_middleware';
const commonmiddleware = new common_middleware();

let middleware: any[] = [];

import { AppAuthController } from '../controller/auth_controller_app';
const appAuthController = new AppAuthController();

middleware = [
    commonmiddleware.checkAppVersionAllow,
    appAuthMiddleware.sendOtpValidationRule(),
    commonmiddleware.checkforerrors
]
router.route('/sendOtp')
    .post(middleware, appAuthController.sendOtpController)
    .all(methodNotAllowed);

middleware = [
    commonmiddleware.checkAppVersionAllow,
    appAuthMiddleware.sendOtpValidationRule(),
    commonmiddleware.checkforerrors
]
router.route('/resendOtp')
    .post(middleware, appAuthController.resendOtpController)
    .all(methodNotAllowed);


middleware = [
    commonmiddleware.checkAppVersionAllow,
    appAuthMiddleware.verifyOtpValidationRule(),
    commonmiddleware.checkforerrors
]
router.route('/verifyOtp')
    .post(middleware, appAuthController.verifyOtpController)
    .all(methodNotAllowed);

middleware = [
    commonmiddleware.validateFormData,
    commonmiddleware.validateToken,
    appAuthMiddleware.validDeviceUid(),
    commonmiddleware.checkforerrors
]
router.route('/logout')
    .post(middleware, appAuthController.logoutController)
    .all(methodNotAllowed);

export const app_auth_routing = router;