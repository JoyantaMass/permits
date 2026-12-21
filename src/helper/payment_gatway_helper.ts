import Razorpay from "razorpay";
import { PaymentConfig as config } from "../configuration/payment_gateway_config";
const crypto = require('crypto');

export class PaymentGatewayHelper {
    private keyId: string;
    private keySecret: string;
    private razorpay: Razorpay;

    constructor() {
        this.keyId = config.key_id;
        this.keySecret = config.key_secret;

        // Initialize Razorpay instance safely here
        this.razorpay = new Razorpay({
            key_id: this.keyId,
            key_secret: this.keySecret,
        });
    }

    private initLog(): void {
        global.logs.logObj.file_name = "V1-PaymentGatewayHelper";
        global.logs.logObj.application = global.path.join(global.path.dirname(__filename), global.path.basename(__filename));
    }

    /**
      * 
      * @Developer: Anjali Show
      * @Date: 2025-10-08
      * @Function: Create Payment (Make Razorpay payment)
      */
    public async createPayment(amount: number): Promise<any> {
        this.initLog();
        try {
            const options = {
                amount: amount * 100, // amount in paise
                currency: "INR",
                receipt: `rcpt_${Date.now()}`,
                payment_capture: 1,
            };

            const order = await this.razorpay.orders.create(options);
            return order;
        } catch (error: any) {
            global.logs.writelog("Razorpay Error", error);
            throw error;
        }
    }

    /**
      * 
      * @Developer: Anjali Show
      * @Date: 2025-10-08
      * @Function: Verify Payment (Verify Razorpay payment)
      */
    public async verifyPayment(reqObj: {razorpay_payment_id:string, razorpay_order_id: string, razorpay_signature: string}): Promise<any> {
        this.initLog();
        try {
            const generated = crypto.createHmac('sha256', this.keySecret)
                .update(reqObj.razorpay_order_id + "|" + reqObj.razorpay_payment_id)
                .digest('hex');
               
            return (generated === reqObj.razorpay_signature);

        } catch (error: any) {
            global.logs.writelog("Razorpay Error", error);
            throw error;
        }
    }
}
