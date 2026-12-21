import { v4 as uuid } from 'uuid';
import {SendMessageCommand,ReceiveMessageCommand,DeleteMessageCommand,SendMessageBatchCommand, SQSClient } from "@aws-sdk/client-sqs";
import  { SNSClient, PublishCommand } from "@aws-sdk/client-sns";

export class awsSQS_helper {
	private sns;
	private client;

	constructor(){
		// CREATE SQS SERVICE OBJECT.
		if(process.env.NODE_ENV == 'development') {
			this.client = new SQSClient({
				region: process.env.AWS_DEFAULT_REGION as string,
				credentials: {
					accessKeyId:process.env.AWS_SQS_ACCESS_KEY as string,
					secretAccessKey:process.env.AWS_SQS_SECRET_KEY as string,
				}
			});
		}else{
			this.client = new SQSClient({
				region: process.env.AWS_DEFAULT_REGION as string,
			});
		}

		// CREATE SNS SERVICE OBJECT.
        this.sns = new SNSClient({ region: process.env.AWS_DEFAULT_REGION as string });
	}

	/**
	 * @developer : Anjali Show
	 * @date : 19-11-2024
	 * @description : Push message to queue
  	*/

	  public sendSQSMessage = async (queue_name:string|undefined, message:object) => {
		let that = this;
		return new Promise(function (resolve, reject) {
			const accountId = process.env.AWS_SQS_ACCOUNT_ID;
			const params = {
				MessageBody: JSON.stringify(message),
				QueueUrl: `${process.env.AWS_SQS_QUEUE_URL}${accountId}/${queue_name}`
			};
			that.client.send(new SendMessageCommand(params)).then((data) => {
				return resolve({error:false, message:'Message has been pushed to queue successfully.',data:data.MessageId});
			}).catch((err) => {
				return resolve({error:true, message:'Unable to push to queue.', errorstack:err});
			});	
		});
	}
	
	/**
	 * @developer : Anjali Show
	 * @date : 19-11-2024
	 * @description : Receive messages from queue
  	*/
	  public receiveSQSMessage = async (queueName: string | undefined) => {
		try {
			if (!queueName) {
				throw new Error("Queue name is required.");
			}

			const accountId = process.env.AWS_SQS_ACCOUNT_ID;
			const queueURL = `${process.env.AWS_SQS_QUEUE_URL}${accountId}/${queueName}`;

			const params: any = {
				AttributeNames: ["SentTimestamp"],
				MaxNumberOfMessages: 10,
				VisibilityTimeout: 20,
				MessageAttributeNames: ["All"],
				QueueUrl: queueURL,
				WaitTimeSeconds: 0,
			};

			const data = await this.client.send(new ReceiveMessageCommand(params));
			return {
				error: false,
				message: "Queue has been fetched successfully.",
				data: data.Messages || [],
			};
		} catch (err: any) {
			console.error("Error fetching SQS messages:", err);
			return {
				error: true,
				message: err.message || "Failed to fetch messages from the queue.",
			};
		}
	};
	  
	/**
	 * @developer : Anjali Show
	 * @date : 19-11-2024
	 * @description : Delete message in queue
  	*/
	public deleteSQSMessage = async (queueName: string | undefined, receiptHandle: string) => {
		try {
			if (!queueName || !receiptHandle) {
				throw new Error("Queue name and ReceiptHandle are required.");
			}
			const accountId = process.env.AWS_SQS_ACCOUNT_ID;
			const queueURL = `${process.env.AWS_SQS_QUEUE_URL}${accountId}/${queueName}`;

			const params = {
				QueueUrl: queueURL,
				ReceiptHandle: receiptHandle,
			};

			const data = await this.client.send(new DeleteMessageCommand(params));
			return {
				error: false,
				message: "Message deleted successfully.",
				data: data,
			};
		} catch (err: any) {
			console.error("Error deleting SQS message:", err);
			return {
				error: true,
				message: err.message || "Failed to delete the message.",
			};
		}
	};

	/**
	 * @developer : Anjali Show
	 * @date : 12-04-2023
	 * @description : Push multiple messages to queue
  	*/

	public sendBatchMessages = async (queue_name:string, message:object,messageAttributes:object) => {

		let that = this;
  	  	return new Promise(function (resolve, reject) {
		
			let maxBatchSize = 5 //Current maximum allowed
			let splitMsgArr = that.array_split(message,maxBatchSize);
			const accountId = process.env.AWS_SQS_ACCOUNT_ID;

			for (const arr of splitMsgArr) {
				const entries:any[] = []
				let params = {
					QueueUrl: `${process.env.AWS_SQS_QUEUE_URL}${accountId}/${queue_name}`,
					Entries: entries
				};
				let i = 1;
				
				for (const msg of arr) {
					params.Entries.push({
						Id: uuid(),
						MessageBody: JSON.stringify(msg),
						MessageAttributes:messageAttributes
					});
					i++;
				}

				that.client.send(new SendMessageBatchCommand(params));
			}
      
  		});
	}

	/**
	 * @developer : Anjali Show
	 * @date : 12-04-2023
	 * @description : Array split for multiple messages
  	*/
	public array_split (input:object, maxLength:number) {

		if (!Array.isArray(input)) {
			throw new TypeError('Expected an array to split');
		}
	
		if (typeof maxLength !== 'number') {
			throw new TypeError('Expected a number of groups to split the array in');
		}
	
		let result:any = [];
		let part:any = [];
	
		for (let i = 0; i < input.length; i++) {
			part.push(input[i]);
			if (part.length === maxLength || i === input.length - 1) {
				result.push(part);
				part = [];
			}
		}
		return result;
	};

	/**
	 * @developer : Anjali Show
	 * @date : 20-07-2023
	 * @description : Publish messages to SNS
  	*/
	sendDataTo_sns = async (message: object, mode: string, topic_arn: string) => {
        let that = this; 
        let params = {
            Message: JSON.stringify(message),
            TopicArn: topic_arn,
            MessageAttributes:{
                'mode': {
                    'DataType': 'String',
                    'StringValue': mode,  // email,push
                }
            }
        };
        let publishTextPromise = await that.sns.send(new PublishCommand(params));
    }
}