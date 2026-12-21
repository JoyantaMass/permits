import { IPaymentGatewayConfig } from "../helper/common_interface";

export const PaymentConfig: IPaymentGatewayConfig = {
    key_id: process.env.RP_KEY_ID || '',
    key_secret: process.env.RP_KEY_SECRET || ''
};
