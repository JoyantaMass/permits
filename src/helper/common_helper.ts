import moment, { Moment } from "moment-timezone";
import * as xlsx from 'node-xlsx';
import * as fs from 'fs';
import {
	statusBuild,
	response_object_detail,
	methodNotAllowed,
	ICheckUnique,
	mailData,
} from "./common_interface";
import { helperConfig } from "./helper_config";
import Cryptr from "cryptr";
import * as argon2 from "argon2";
import { jWT_helper } from './jwt_helper';
import axios from 'axios';
import { Op } from "sequelize";
import { awsS3_helper } from "./awsS3_helper";
import { sendEmail_helper } from "./send_email_helper";
import ejs from "ejs"

export class common_helper {
	private api_var: {
		'version': string,
		'developer': string
	};
	private _awsS3_helper = new awsS3_helper()
	private _mailService = new sendEmail_helper()
	constructor() {
		this.api_var = {
			'version': process.env.VERSION as string,
			'developer': process.env.API_DEVELOPER as string
		};

	}

	public getCurrentISTDate(): string {
		let utc = Date.now() / 1000;
		return moment.unix(utc).tz(process.env.TZ as string).format('YYYY-MM-DD');
	}
	fileUnlink(filePath: string) {
		global.logs.writelog('FILE_UNLINK', ["REQUEST: ", filePath]);
		fs.unlink(filePath, function (unlinkErr) {
			if (unlinkErr) {
				global.logs.writelog('FILE_UNLINK', ["REMOVE_FILE_ERROR: ", unlinkErr]);
			}
		});
	}

	public getCurrentISTDateTime(): string {
		const date = new Date();
		let mons = date.toLocaleString('default', { month: 'short' });
		const str_date: string = mons + " " + date.getDate() + " " + ("0" + date.getHours()).slice(-2) + ":" + ("0" + date.getMinutes()).slice(-2) + ":" + ("0" + date.getSeconds()).slice(-2);
		return str_date;
	}

	public checkTimeDiffenceForAnswerPublish(targetTime: string): boolean {
		// SPECIFY THE TARGET DATE AND TIME USING MOMENT.JS
		const targetDate = moment.utc(new Date(targetTime));

		// GET THE CURRENT DATE AND TIME USING MOMENT.JS
		const currentDate = moment.utc();

		// CALCULATE THE DIFFERENCE IN HOURS
		const hoursDifference = currentDate.diff(targetDate, 'hours');

		// CHECK IF THE DIFFERENCE IS LESS THAN Specified HOURS
		const isLessThanSpecifiedHours = hoursDifference < parseInt(process.env.ANS_TIME_LIMIT as any);

		return isLessThanSpecifiedHours;
	}

	convertHoursToDaysAndHours(hours: number) {
		// CALCULATE THE NUMBER OF WHOLE DAYS
		const days = Math.floor(hours / 24);

		// CALCULATE THE REMAINING HOURS AFTER REMOVING WHOLE DAYS
		const remainingHours = hours % 24;

		return { days, remainingHours }
	}

	public successStatusBuild(res: statusBuild, dataset: object, msg: string): void {

		let response_status = {
			msg: msg,
			action_status: true
		};
		if (process.env.ENCRYPTED_DATA == '1') {
			dataset = {
				enc_data: global.encrypt_decrypt_helper.encryptResponse(JSON.stringify(dataset))
			}
		}
		let response_data: response_object_detail = {
			data: dataset,
			status: response_status,
			publish: this.api_var
		};

		res.status(helperConfig.HTTP_RESPONSE_OK);
		// res.send({ response: this.capitalizeFirstLetter(response_data) });
		res.send({ response: response_data });
	}

	public capitalizeFirstLetter(object: { [key: string]: any }): object {
		object.status.msg = object.status.msg.toLowerCase();
		object.status.msg = object.status.msg.charAt(0).toUpperCase() + object.status.msg.slice(1);
		return object
	}

	public badRequestStatusBuild(res: statusBuild, msg: string): void {
		let response_status = {
			msg: msg,
			action_status: false
		};
		let response_data: response_object_detail = {
			data: {},
			status: response_status,
			publish: this.api_var
		};

		res.status(helperConfig.HTTP_RESPONSE_BAD_REQUEST);
		// res.send({ response: this.capitalizeFirstLetter(response_data) });
		res.send({ response: response_data });
	}

	public methodNotAllowedStatusBuild(res: methodNotAllowed, msg: string): void {
		let response_status = {
			msg: msg,
			action_status: false
		};
		let response_data: response_object_detail = {
			data: {},
			status: response_status,
			publish: this.api_var

		};

		res.setHeader('content-type', 'application/json');
		res.status(helperConfig.HTTP_RESPONSE_METHOD_NOT_ALLOWED);
		res.send({ response: this.capitalizeFirstLetter(response_data) });
	}

	public notAcceptableStatusBuild(res: statusBuild, msg: string): void {
		let response_status: { [key: string]: any } = {};
		let response_dataset: object[] = [];
		let response_data: { [key: string]: any } = {};
		response_status.msg = msg;
		response_status.action_status = false;
		response_data.data = response_dataset;
		response_data.status = response_status;
		response_data.publish = this.api_var;
		res.status(helperConfig.HTTP_RESPONSE_NOT_ACCEPTABLE);
		res.send({ response: this.capitalizeFirstLetter(response_data) });
	}

	public unauthorizedStatusBuild(res: statusBuild, msg: string) {
		let response_status: { [key: string]: any } = {};
		let response_dataset: { [key: string]: any } = [];
		let response_data: { [key: string]: any } = {};
		response_status.msg = msg;
		response_status.action_status = false;
		response_data.data = response_dataset;
		response_data.status = response_status;
		response_data.publish = this.api_var;
		res.status(helperConfig.HTTP_RESPONSE_UNAUTHORIZED);
		res.send({ response: this.capitalizeFirstLetter(response_data) });
	}

	getTraceID(reqbody: { [key: string]: any }) {
		if (reqbody.hasOwnProperty("loginDetails") && reqbody.loginDetails.hasOwnProperty("id")) {
			return ' - ' + reqbody.loginDetails.id;
		} else {
			return '';
		}
	}

	encryptId(id: string) {
		let cryptr = new Cryptr('1');
		const encryptedId = cryptr.encrypt(id);
		return encryptedId;
	}

	decryptId(id: string) {
		let cryptr = new Cryptr('1');
		const decryptedId = cryptr.decrypt(id);
		return decryptedId;
	}

	encryptObject(data: string) {
		let cryptr = new Cryptr('1');
		const encryptedId = cryptr.encrypt(data);
		return encryptedId;
	}

	decryptObj(id: string) {
		let cryptr = new Cryptr('1');
		const decryptedId = cryptr.decrypt(id);
		return decryptedId;
	}

	async hashPassword(password: string) {
		const hash = await argon2.hash(password);
		return hash;
	}

	async comparePassword(password: string, hash: string) {
		if (await argon2.verify(hash, password)) {
			return true;
		} else {
			return false;
		}
	}

	randomNumber(length: number): number {
        if (length < 0) {
            throw new Error("Length must be a positive number");
        }
        const min = Math.pow(10, length - 1);
        const max = Math.pow(10, length) - 1;
        return Math.floor(min + Math.random() * (max - min + 1));
    }  

	otpExpTime(otp_exp_time: string) {
		const date = new Date();
		let exp_time = otp_exp_time;
		exp_time = exp_time.substring(0, exp_time.length - 1);
		const dateNew = moment.utc(date).tz(process.env.TZ as string).add(exp_time, 'second').format('YYYY-MM-DD HH:mm:ss');
		return dateNew
	}

	getDateTimeOnlyWithFormat(date: string | Date, format_type: string) {
		if (!date) {
			return null;
		}
		const currDate = new Date(date);
		const dateNew = moment.utc(currDate).tz(process.env.TZ as string).format(format_type);
		return dateNew
	}

	async tokenDecrypt(encrypted: string) {
		let decryptOriginalToken = new jWT_helper();
		let token = await decryptOriginalToken.decryptMe(encrypted)
		return token as string;
	}

	randomNumberSixDig() {
		const ranNum = Math.floor(100000 + Math.random() * 900000);
		return ranNum;
	}

	validEmail(email: string) {
		const emailPattern = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([A-Za-zÃÁÂÀÄÇÉÈÊËÍÌÎÏÕÒÔÓÖÛÚÙÜãáàâäçéèêëíìîïñõôóòöûúùü\-0-9]+\.)+[A-Za-zÃÁÂÀÄÇÉÈÊËÍÌÎÏÕÒÔÓÖÛÚÙÜãáàâäçéèêëíìîïñõôóòöûúùü]{2,}))$/;
		return emailPattern.test(String(email).toLowerCase());
	}

	validPhoneNumber(phone: string) {
		const phonePattern = /^[0-9]{8,12}$/;
		return phonePattern.test(phone.replace(/\s+/g, ''));
	}

	validPhoneNumberForNonInd(phone: string) {
		const phonePattern = /^[0-9]{4,16}$/;
		return phonePattern.test(phone.replace(/\s+/g, ''));
	}

	validPinCode(pin: string) {
		const pinPattern = /^[0-9]{6,6}$/;
		return pinPattern.test(pin.replace(/\s+/g, ''));
	}

	validPinCodeForNonInd(pin: string) {
		const pinPattern = /^[A-Za-z0-9-]{1,12}$/;
		return pinPattern.test(pin.replace(/\s+/g, ''));
	}

	TokenExpiryDate(token_time: string) {
		let exp_time = token_time.substring(0, token_time.length - 1)
		const date = new Date();
		const dateNew = moment.utc(date).tz(process.env.TZ as string).add(exp_time, 'second').format('YYYY-MM-DD HH:mm:ss');
		return dateNew
	}

	makeSuccessServiceStatus = (msg: string, data: object) => {
		let make_status_obj = {
			status: true,
			status_code: global.helper_config.HTTP_RESPONSE_OK,
			data_sets: data,
			status_message: msg
		};
		return make_status_obj;
	}

	makeBadServiceStatus = (msg: string) => {
		let make_status_obj = {
			status: false,
			status_code: global.helper_config.HTTP_RESPONSE_BAD_REQUEST,
			data_sets: {},
			status_message: msg
		};
		return make_status_obj;
	}

	getCurrentTimestampUTCunix(): number {
		const utc = Math.floor(Date.now() / 1000)
		return utc;
	}

	public checkWhiteSpaceNullBlank(checkStr: string): boolean {
		if (checkStr === null) {
			return false;
		} else if (typeof checkStr === 'string') {
			if (checkStr.trim() == "") {
				return false;
			} else {
				return true;
			}
		} else {
			return true;
		}
	}
	public startsWith(value: string): string {
		return value.trim() + "%";
	}

	public contains(value: string): string {
		return "%" + value.trim() + "%";
	}

	public notContains(value: string): string {
		return "%" + value.trim() + "%";
	}

	public endsWith(value: string): string {
		return "%" + value.trim();
	}

	public equals(value: string): string {
		if (typeof value == 'string') {
			return value.trim();
		}
		return value
	}

	public notEquals(value: string): string {
		return value.trim();
	}

	public globalFilter(value: string | number): string {
		if (typeof value === 'string') {
			return "%" + value.trim() + "%";
		} else {
			return "%" + value + "%";
		}
	}

	generateCaseId() {
		const year = moment.utc().format('YYYY');
		const randomNumeric = Math.floor(Date.now() * Math.random()); // GENERATE A UNIQUE NUMBER FROM DATE
		const sixDigitResult = randomNumeric.toString().slice(2, 8);

		const caseId = year + 'L' + sixDigitResult;

		return caseId;
	}

	public convertDate = (val: number, type: 'minutes' | 'hours' | 'seconds') => {
		return moment().add(val, type).format('YYYY-MM-DD HH:mm:ss')

	}

	callOtherMicroServices = async (data_array: any, base_url: string, api_url: string, data_headers = { 'content-type': 'application/json', 'Authorization': '' }): Promise<{ error: boolean, data: any }> => {
		return await axios.post(base_url + api_url, data_array, {
			headers: data_headers,
		}).then((response) => {
			return {
				error: false,
				data: response.data,
			}
		}).catch((err) => {
			return {
				error: true,
				data: err.response.data
			}
		})
	}

	// Helper function to create conditions for the where clause
	addFilterCondition = (filterValue: string | { startsWith: string; endsWith: string }, matchMode: string) => {
		switch (matchMode) {
			case 'startsWith':
				return { [Op.like]: `${filterValue}%` };
			case 'contains':
				return { [Op.like]: `%${filterValue}%` };
			case 'notContains':
				return { [Op.notLike]: `%${filterValue}%` };
			case 'endsWith':
				return { [Op.like]: `%${filterValue}` };
			case 'equals':
				return { [Op.eq]: filterValue };
			case 'notEquals':
				return { [Op.ne]: filterValue };
			case 'gt':
				return { [Op.gt]: filterValue };
			case 'gte':
				return { [Op.gte]: filterValue };
			case 'lt':
				return { [Op.lt]: filterValue };
			case 'lte':
				return { [Op.lte]: filterValue };
			case 'dateIs': {
				if (typeof filterValue === 'object' && filterValue.startsWith) {
					return {
						[Op.gte]: new Date(filterValue.startsWith + 'T00:00:00.000Z'),
						[Op.lt]: new Date(filterValue.startsWith + 'T23:59:59.999Z')
					};
				}
				break;
			}
			case 'dateIsNot': {
				if (typeof filterValue === 'object' && filterValue.startsWith) {
					return {
						[Op.notBetween]: [
							new Date(filterValue.startsWith + 'T00:00:00.000Z'),
							new Date(filterValue.startsWith + 'T23:59:59.999Z')
						]
					};
				}
				break;
			}
			case 'dateAfter': {
				if (typeof filterValue === 'object' && filterValue.startsWith) {
					return {
						[Op.gt]: new Date(filterValue.startsWith + 'T23:59:59.999Z')
					};
				}
				break;
			}
			case 'dateBefore': {
				if (typeof filterValue === 'object' && filterValue.startsWith) {
					return {
						[Op.lt]: new Date(filterValue.startsWith + 'T00:00:00.000Z')
					};
				}
				break;
			}
			case 'dateRange': {
				if (typeof filterValue === 'object' && filterValue.startsWith && filterValue.endsWith) {
					return {
						[Op.between]: [
							new Date(filterValue.startsWith + 'T00:00:00.000Z'),
							new Date(filterValue.endsWith + 'T23:59:59.999Z')
						]
					};
				}
				break;
			}
			default:
				return { [Op.iLike]: `%${filterValue}%` };
		}
	};

	generateRandomCode(length:number) {
		const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ123456789';
		let result = '';
		for (let i = 0; i < length; i++) {
			result += chars.charAt(Math.floor(Math.random() * chars.length));
		}
		return result;
	}

	//  valid json checking in middleware
	public isValidJson(keyName: string, arg: { [key: string]: any }) {
		if (arg && arg.length >= 0) {
			throw new Error(`${keyName} must be in json `)
		}
		if (typeof arg === "object") {
			return true;
		}
		throw new Error(`${keyName} must be in json `);
	}
	// sortOrder input convertion
	public SortOrder(order: string | number, defaultOrder: string) {
		if (order == -1) {
			return "DESC"
		} else if(order == 1){
			return "ASC"
		} else{
			return `${defaultOrder}`
		}
	}

	public forbiddenStatusBuild(res: statusBuild, msg: string): void {
		let response_status = {
			msg: msg,
			action_status: false
		};
		let response_data: response_object_detail = {
			data: {},
			status: response_status,
			publish: this.api_var
		};

		res.status(helperConfig.HTTP_RESPONSE_FORBIDDEN);
		res.send({ response: this.capitalizeFirstLetter(response_data) });
	}

	// CALL WATCH_SERVICE_PART_LIST GENERATION API
	public async sendNotification(dataObj: { redirect: string, event_type: string, requestHeader: any, receivers: string[], title: string, body: string, userData: {}[], notification_time: Moment }) {
		const notification: any = await global.Helpers.callOtherMicroServices(
			{
				event_type: dataObj.event_type,
				receivers: dataObj.receivers,
				title: dataObj.title,
				body: dataObj.body,
				redirect: dataObj.redirect,
				userData: dataObj.userData,
				notification_time: dataObj.notification_time
			},
			process.env.NOTIFICATION_SERVICE as string, 'notification/sendNotification',
			{ 'content-type': 'application/json', 'Authorization': dataObj.requestHeader });
		return notification;
	}

	//CONVERT TO EXCEL FILE 
	async createXLSXFileAndUpload(dataArr: any[], worksheetName: string, fileName: string, localUploadPath: string, s3UploadPath: string , table_head : any[]): Promise<any> {
		try {
			// Prepare data for the worksheet
			const data = [
				// Add headers
				table_head ,
				// Add data rows
				...dataArr.map(item => Object.values(item))
			];
			// Define sheet options (e.g., custom column widths)
			const sheetOptions = {
				'!cols': Object.keys(dataArr[0]).map((items: any) => {
					return { wch: 20 } // Width for the column
				})
			};
			// Build the workbook buffer with options
			const buffer:any = xlsx.build([{ name: worksheetName, data: data, options: {} }], { sheetOptions }); // Include options here
			// Create a new local file
			const currentTime = new Date().getTime();
			const newFileName = `${fileName}${currentTime}.xlsx`;
			const filePath = `${localUploadPath}/${newFileName}`;
			// Write the buffer to the local file
			fs.writeFileSync(filePath, buffer);
			// Upload the file to AWS S3 bucket
			await this._awsS3_helper.s3Upload(filePath, s3UploadPath + newFileName);
			// Return the result
			return {
				document_link: process.env.AWS_S3_BASE_URL+ s3UploadPath + newFileName
			};
		} catch (error) {
			console.log("Error generate During Excel Generate",error);
			return false;
		}
	}


	//checking wheather the the string is stron or not example-Jake@456
	async strongPasswordCheck(value: string) {
		const passwordCriteria = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
		if (passwordCriteria.test(value)) {
			return true;
		}
		throw new Error(`Please enter strong password`)
	}

	// Check if value is unique in the database //
    async uniqueChecking(reqObj: ICheckUnique): Promise<boolean> {
        try {
			const {model, column_name, exclude_id, value} = reqObj;
			
            const whereClause: any = {
				[column_name]: value
            };
			
            // IF EXCLUDE_ID IS PROVIDED, EXCLUDE THAT RECORD FROM THE CHECK (FOR EDIT OPERATIONS)
            if (exclude_id) {
				const primaryKey = reqObj.id_column_name ? reqObj.id_column_name : model.primaryKeyAttribute
                whereClause[primaryKey] = { [Op.ne]: exclude_id };
            }
 
            const existingRecord = await model.findOne({
                where: whereClause,
                attributes: [column_name]
            });
 
            // RETURN TRUE IF NO RECORD FOUND, FALSE IF RECORD EXISTS
            return !existingRecord;
        } catch (error:any) {
			global.logs.writelog('uniqueChecking', ['Error checking uniqueness:', JSON.stringify(error)], 'ERROR');
            throw new Error(error);
        }
    }

	checkTimeDifference(givenTime: Date | string | number, differenceMs: number): boolean {
		const currentTime = new Date().getTime();
		const pastTime = new Date(givenTime).getTime();
		const diff = currentTime - pastTime;
		return diff >= differenceMs;
	}

	checkOtpTime() {
		const currentDate = new Date();
		const oneHourAgo = new Date(currentDate.getTime() - Number(process.env.OTP_LIMIT_TIME) * 60 * 1000);
		return oneHourAgo;
	}

	getTimestampUTC(date: any, format: any) {
		let moment = require('moment-timezone');
		const dateNew = moment.utc(date, null).tz(process.env.TZ).format(format);
		return dateNew
	}

	generateAlphaNumericCode(): string {
		const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
		let result = '';
		for (let i = 0; i < 6; i++) {
			const randomIndex = Math.floor(Math.random() * chars.length);
			result += chars[randomIndex];
		}
		return result;
	}

	transformRequestBody(body: any) {
		const result: any = { id: body.id, files: [] };

		Object.keys(body).forEach((key) => {
			// Match files[n][field] or files[n][document][m]
			const match = key.match(/^files\[(\d+)\]\[(\w+)\](?:\[(\d+)\])?$/);
			if (match) {
				const index = parseInt(match[1], 10);  // n
				const field = match[2];                // opt_for / document
				const subIndex = match[3] ? parseInt(match[3], 10) : null; // m if present

				if (!result.files[index]) {
					result.files[index] = { document: [] };
				}

				if (field === "document") {
					if (subIndex !== null) {
						// push document at correct index
						result.files[index].document[subIndex] = body[key][0];
					} else {
						// if no subIndex (like your HV single file case)
						if (!Array.isArray(result.files[index].document)) {
							result.files[index].document = [];
						}
						result.files[index].document.push(body[key][0]);
					}
				} else {
					result.files[index][field] = body[key];
				}
			}
		});

		return result;
	}


	getDateDifferenceInDays(startDate: string, endDate: string): number {
		const d1 = new Date(startDate);
		const d2 = new Date(endDate);

		// Difference in milliseconds
		const diffMs = d2.getTime() - d1.getTime();

		// Convert ms → days
		return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
	}

	getMonthDateRange(year:number, month:number) {
		const startDate = moment(`${year}-${month}`, 'YYYY-M').startOf('month').format('YYYY-MM-DD');
		const endDate = moment(`${year}-${month}`, 'YYYY-M').endOf('month').format('YYYY-MM-DD');

		return { startDate, endDate };
	}

	getLatestTimestamp(records: any) {
		return records.reduce((latestTime: any, current: any) => {
			const createdTime = new Date(current.created_at).getTime();
			const updatedTime = current.updated_at ? new Date(current.updated_at).getTime() : 0;
			const currentLatest = Math.max(createdTime, updatedTime);

			return currentLatest > latestTime ? currentLatest : latestTime;
		}, 0);
	}

	sendEmailThroughSmtp = (data: mailData): Promise<any> => {
        // this.initLog();
        const apiname_with_trace_id: string = "sendEmailThroughSmtp" + global.Helpers.getTraceID({ data });
        global.logs.writelog(apiname_with_trace_id, ["REQUEST : ", { data }]);
 
        return new Promise((resolve, reject) => {
            try {
                const senderemail = process.env.EMAIL_TYPE === 'SES' ? process.env.SES_SENDERNAME as string : process.env.NO_REPLY as string;
                const reciveremail = data.to;
                const subject = data.subject;
                const emaildata: any = data.emailbody;
                const attachments = emaildata.attachments;
 
                ejs.renderFile(global.path.resolve(__dirname, '../views/email_templates/' + emaildata.ejs_path), emaildata, async (err, renderedData) => {
                    if (err) {
                        global.logs.writelog(apiname_with_trace_id, err, "ERROR");
                        return reject(err);  // Reject the promise if rendering fails
                    }
 
                    const mailObj = {
                        to: reciveremail,
                        from: senderemail,
                        subject: subject,
                        reply_to: '',
                        attachments: attachments,
                        emailbody: renderedData
                    };
 
                    try {
                        let emailInfo;
                        if (process.env.EMAIL_TYPE === 'SMTP') {
                            emailInfo = await this._mailService.smtpSendSMTPEmail(mailObj);
                        } else if (process.env.EMAIL_TYPE === 'SES') {
                            emailInfo = await this._mailService.smtpSendSESEmail(mailObj);
                        }
                        resolve(emailInfo); // Resolve with email info if sending succeeds
                    } catch (error: any) {
						
                        global.logs.writelog(apiname_with_trace_id, error, "ERROR");
                        reject(error); // Reject if email sending fails
                    }
                });
            } catch (error: any) {
				
                global.logs.writelog(apiname_with_trace_id, error, "ERROR");
                reject(error); // Reject the promise if any unexpected error occurs
            }
        });
    };

	toISTWithMs(datetime: string | Date, format: string) {
		return moment(datetime)
			.tz(process.env.TZ as string)       // Convert to IST
			.format(format);
	}

	convertArrayToIST(dates:string[], format:string) {
		if (!Array.isArray(dates)) return [];

		return dates.map(date =>
			moment(date)
				.tz("Asia/Kolkata")
				.format(format)
		);
	}

	getPercentage = (strikePrice: number, actualPrice: number) => {
        if (!strikePrice || !actualPrice || strikePrice === 0) return 0;
        const percentage = ((strikePrice - actualPrice) / strikePrice) * 100;
        return Math.round(percentage);
    }

	getDiscountedPrice = (originalPrice: number, discountPercentage: number): number => {
		return Math.round((originalPrice * (100 - discountPercentage)) / 100);
	}

	covertToSlug(text: string) {
		return text
			.toString()                   // Convert to string
			.toLowerCase()                // Convert to lowercase
			.trim()                       // Remove leading/trailing spaces
			.replace(/\s+/g, '-')         // Replace spaces with hyphens
	}

	fromSlugToNormal(slug: string) {
		return slug.replace(/-/g, ' ');
	}

	bookedStatusLabel(status: number): string {
		const statusMap: Record<number, string> = {
			1: "Pending",
			2: "Active",
			3: "Cancel"
		};

		return statusMap[status] || "Unknown";
	}

	/**Sougata Bauri */
	public upgradeRequiredStatusBuild(res: statusBuild, msg: string): void {
		let response_status = {
			msg: msg,
			action_status: false
		};
		let response_data: response_object_detail = {
			data: {},
			status: response_status,
			publish: this.api_var
		};

		res.status(helperConfig.HTTP_RESPONSE_UPGRADE_REQUIRED);
		res.send({ response: this.capitalizeFirstLetter(response_data) });
	}
	/**Sougata Bauri */
	public temporaryRedirectStatusBuild(res: statusBuild, msg: string): void {
		let response_status = {
			msg: msg,
			action_status: false
		};
		let response_data: response_object_detail = {
			data: {},
			status: response_status,
			publish: this.api_var
		};

		res.status(helperConfig.HTTP_RESPONSE_TEMPORARY_REDIRECT);
		res.send({ response: this.capitalizeFirstLetter(response_data) });
	}
}
