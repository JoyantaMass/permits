import express from 'express';
import { Request, Response, NextFunction } from "express";
const router = express.Router();

const methodNotAllowed = (req: Request, res: Response, next: NextFunction) => global.Helpers.methodNotAllowedStatusBuild(res, 'Method not allowed');

import { AuthMiddleware } from '../middleware/auth_middleware';
const authMiddleware = new AuthMiddleware();

import { common_middleware } from '../../../helper/common_middleware';
const commonmiddleware = new common_middleware();

let middleware: any[] = [];

import { AuthController } from '../controller/auth_controller';
const authController = new AuthController();

middleware = [
    authMiddleware.generateAuthCodeValidationRule(),
    commonmiddleware.checkforerrors
]
router.route('/login')
    .post(middleware, authController.login)
    .all(methodNotAllowed);

middleware = [
    authMiddleware.generateTokenValidationRule(),
    commonmiddleware.checkforerrors
]
router.route('/generateToken')
    .post(middleware, authController.generateAuthToken)
    .all(methodNotAllowed);

middleware = [
    commonmiddleware.validateRefreshToken,
    authMiddleware.regenrateTokenValidationRule(),
    commonmiddleware.checkforerrors
]
router.route('/regenerateToken')
    .post(middleware, authController.regenerateToken)
    .all(methodNotAllowed);

middleware = [
    commonmiddleware.validateToken,
    authMiddleware.changePasswordValidation(),
    commonmiddleware.checkforerrors
]
router.route('/changePassword')
    .post(middleware, authController.changePassword)
    .all(methodNotAllowed);

middleware = [
    authMiddleware.checkEmailValidation(),
    commonmiddleware.checkforerrors
]
router.route('/sendEmailOtp')
    .post(middleware, authController.sendEmailForOtp)
    .all(methodNotAllowed);

middleware = [
    authMiddleware.checkOTPValidation(),
    commonmiddleware.checkforerrors
]
router.route('/verifyOtp')
    .post(middleware, authController.verifyOtpFromEmail)
    .all(methodNotAllowed);

middleware = [
    authMiddleware.resetPasswordValidation(),
    commonmiddleware.checkforerrors
]
router.route('/resetPassword')
    .post(middleware, authController.resetPassword)
    .all(methodNotAllowed);

middleware = [
    authMiddleware.checkEmailValidation(),
    commonmiddleware.checkforerrors
]
router.route('/resendOtp')
    .post(middleware, authController.resendOtp)
    .all(methodNotAllowed);

export const auth_routing = router;