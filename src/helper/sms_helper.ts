import axios from 'axios';
import { messages, SMSconfig as config } from '../configuration/message_config';
export class SmsHelper {
    private apiKey: string;
    private senderId: string;
    private entityId: string;
    private templateId: string;
    private baseUrl: string;
    private router: string;

    constructor() {
        this.apiKey = config.apiKey;
        this.senderId = config.senderId;
        this.entityId = config.entityId;
        this.templateId = config.templateId;
        this.baseUrl = config.baseUrl;
        this.router = config.router;
    }

    initLog() {
        global.logs.logObj.file_name = "V1-SmsHelper";
        global.logs.logObj.application = global.path.dirname(__filename) + global.path.basename(__filename);
    }

    private getMessage(messageType: string, dynamicData: { [key: string]: string }): string {
        let message = messages[messageType];

        if (!message) {
            throw new Error(`Message type "${messageType}" not found.`);
        }

        for (const key in dynamicData) {
            const placeholder = `<${key}>`;
            message = message.replace(new RegExp(placeholder, 'g'), dynamicData[key]);
        }

        return message;
    }

    public async sendSms(mobileNumber: string, data: { [key: string]: string }, messageType: string): Promise<void> {
        this.initLog();
        const apiname_with_trace_id: string = "sendSms" + global.Helpers.getTraceID({ mobileNumber, data, messageType });
        global.logs.writelog(apiname_with_trace_id, ["Request : ", { mobileNumber, data, messageType }]);

        let message = this.getMessage(messageType, data);
        const url = `${this.baseUrl}?APIKey=${this.apiKey}&senderid=${this.senderId}&channel=2&DCS=0&flashsms=0&number=${mobileNumber}&text=${message}&route=${this.router}&EntityId=${this.entityId}&dlttemplateid=${this.templateId}`;
        try {
            const response = await axios.get(url);
            if (!response.data.MessageData) {
                global.logs.writelog(apiname_with_trace_id, ['ERROR SENDING SMS ', response.data.ErrorMessage]);
            }
            global.logs.writelog(apiname_with_trace_id, ['SMS SENT SUCCESSFULLY ', response.data]);
        } catch (error: any) {
            global.logs.writelog(apiname_with_trace_id, ['ERROR SENDING SMS ', error.message]);
        }
    }
}