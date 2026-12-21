import { mailData, dataForSes, sesEmailParam } from "./common_interface";
import nodemailer from "nodemailer";
import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";
import * as AWS from "@aws-sdk/client-ses";

const ses = new AWS.SES({
	region: process.env.SES_REGION,
	// credentials:{
	// 	accessKeyId:process.env.SES_KEY as string,
	//     secretAccessKey:process.env.SES_SECRET as string
	// } 
});

// const ses = new SESClient({ region: process.env.SES_REGION });
export class sendEmail_helper {

	private client: any;
	constructor() {
		this.client = new SESClient({
			region: process.env.SES_REGION,
			/* credentials:{
				accessKeyId:process.env.SES_KEY as string,
				secretAccessKey:process.env.SES_SECRET as string
			} */
		});
	}

	/**
	 * @description : Send SMTP Mail
	*/
	public smtpSendSMTPEmail = async (sendMailDetail: mailData) => {
		let transporter = nodemailer.createTransport({
			host: process.env.SMTP_HOST,
			port: 465,
			secure: true, // secure:true for port 465, secure:false for port 587
			// logger:true,
			// debug:true,
			auth: {
				user: process.env.SMTP_USERNAME,
				pass: process.env.SMTP_PASSWORD,
			},
			tls: {
				rejectUnauthorized: false // Allow self-signed certificates
			}
		});

		return new Promise(function (resolve, reject) {
			transporter.sendMail({
				to: sendMailDetail.to,
				from: sendMailDetail.from,
				replyTo: sendMailDetail.reply_to,
				subject: sendMailDetail.subject,
				attachments: sendMailDetail.attachments,
				html: sendMailDetail.emailbody
			}, function (err: any, mail: any/* sendMailResponse */) {
				
				if (err) {
					if (err.message?.includes("Too many login attempts")) {
						return reject("Email temporarily blocked due to too many login attempts. Please try again later.");
					}
					return reject(err);
				} else if (mail) {
					if (mail.accepted.length > 0) {
						return resolve(mail);
					}
					else {
						return reject('Not send');
					}
				}
			});
		});
	}

	/**
	 * @description : Send Mail Helper
	*/
	public smtpSendSESEmail = async (sendMailDetail: mailData) => {
		try {
			/**************SEND MAIL FULL PARAM[FOR REFERRENCE]***************/
			if (!sendMailDetail.from || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sendMailDetail.from)) {
				throw new Error(`Invalid FROM email: ${sendMailDetail.from}`);
			}
			if (!sendMailDetail.to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sendMailDetail.to)) {
				throw new Error(`Invalid TO email: ${sendMailDetail.to}`);
			}
	
			const params: sesEmailParam = {
				Source: process.env.SES_SENDERNAME + " <" + sendMailDetail.from + ">",
				Destination: {
					ToAddresses: [sendMailDetail.to,]
				},
				Message: {
					Subject: {
						Data: sendMailDetail.subject,
						Charset: "UTF-8",
					},
					Body: {
						Html: {
							Data: sendMailDetail.emailbody as string,
							Charset: "UTF-8",
						},
					},
				}
			};
	
			const sendMailCommand = new SendEmailCommand(params);
			return new Promise((resolve, reject): any => {
				this.client.send(sendMailCommand).then(
					(data: dataForSes) => {
						resolve(data)
					},
					(error: any) => {
						reject(error)
					});
			});
			
		} catch (error) {
			console.log("SEND SES EMAIL Error:", error);
		}
	}

	/**
	 * @description : Send SES Mail With Attachment
	*/
	async smtpSendSESEmailWithAttachments(sendMailDetail: mailData) {
		// Create an SES transporter using Nodemailer
		const transporter = nodemailer.createTransport({
			SES: { ses, aws: AWS },
		} as any);
		try {
			// Email content
			const mailOptions = {
				from: sendMailDetail.from,
				// from: {
				// 	name: 'Lexits',
				// 	address: sendMailDetail.from
				// }, // SENDER ADDRESS
				to: [sendMailDetail.to], // LIST OF RECEIVERS
				subject: sendMailDetail.subject,
				// text: 'Hello, this is a test email with attachments!', // plain text body
				html: sendMailDetail.emailbody as string, // HTML BODY
				attachments: sendMailDetail.attachments
			}
			// SEND THE EMAIL
			const info = await transporter.sendMail(mailOptions);
			return info;
		} catch (error) {
			return false
		}
	}

}