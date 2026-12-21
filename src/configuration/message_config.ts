import { ISmsConfig } from "../helper/common_interface";

export const messages: { [key: string]: string } = {
    OTP_MESSAGE: `<%23>Dear User, your OTP for verification of carslice is <user_otp>. OTP valid for <time_min> min. Do not share this with anyone. Carslice-${process.env.AUTO_READ_ID}`,
};

export const SMSconfig: ISmsConfig = {
    apiKey: process.env.SMS_API_KEY || '',
    senderId: process.env.SMS_SENDER_ID || '',
    entityId: process.env.SMS_ENTITY_ID || '',
    templateId: process.env.SMS_TEMPLATE_ID || '',
    baseUrl: process.env.SMS_BASE_URL || '',
    router: process.env.SMS_ROUTER || ''
};
