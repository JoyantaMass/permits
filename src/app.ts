import express from "express";
import http from 'http';
const app = express();
const server = http.createServer(app);
import cookieParser from "cookie-parser";
import pathModule from 'path';
import morgan from "morgan";
import { winstonlog } from './configuration/winston';
import { LOGGER_SETTINGS } from './configuration/log_config';
import dotenv from "dotenv";
dotenv.config();
import { common_helper } from "./helper/common_helper";
import { helperConfig } from "./helper/helper_config";
import cors from 'cors';
import helmet from 'helmet';
import { Encryption } from "./helper/encrypt_decrypt_helper"; // For API request and response encryption
import { rateLimit } from 'express-rate-limit'
let winlog = new winstonlog(LOGGER_SETTINGS); // Logger settings From env
let global_helper = new common_helper();

let encrypt_decypt_helper = new Encryption({
  algorithm: process.env.CRYPT_ALGO as string,
  encryptionKey: process.env.ENCRYPT_KEY as string,
  iv: process.env.IV as string
})

declare global {
  var Helpers: typeof global_helper;
  var logs: typeof winlog;
  var path: typeof pathModule;
  var helper_config: typeof helperConfig;
  var encrypt_decrypt_helper: typeof encrypt_decypt_helper;
}

global.Helpers = global_helper;
global.helper_config = helperConfig;
global.encrypt_decrypt_helper = encrypt_decypt_helper;
global.logs = winlog;
global.path = pathModule;//Use global,dotenv before importing route
app.use(morgan(':method :url :status :res[content-length] - :response-time ms :remote-user [:date[iso]] :total-time[5] ms', { stream: { write: message => global.logs.logger.info(message) } }));

//=========================Helmet==================
app.use(helmet());
// Sets "Content-Security-Policy: default-src 'none';
app.use(
  helmet.contentSecurityPolicy({
    directives: {
      defaultSrc: ["'none'"]
    },
  })
);
// Sets "X-Frame-Options: DENY"
app.use(
  helmet.frameguard({
    action: "deny",
  })
);
// Sets "X-Content-Type-Options: nosniff"
app.use(helmet.noSniff());
// Removes the X-Powered-By header if it was set.
app.use(helmet.hidePoweredBy());
//============End==============//

app.use(cookieParser());
app.use(express.json({ limit: '150mb' }));
app.use(express.urlencoded({ limit: '150mb', extended: true }));
app.use(express.static(pathModule.join(__dirname, 'public')));
app.set('views', pathModule.join(__dirname, './views'));
app.set('view engine', 'ejs');

/*********ALLOW CORS***********/
app.use(cors({
  origin: '*',
  optionsSuccessStatus: 200
}));
/**********END**********/

/*********RATE LIMIT CONFIGURATION********/
// If behind proxy (e.g., Nginx, or even Postman on localhost)
app.set('trust proxy', 1);
// app.use(rateLimit({ windowMs: 5 * 60 * 1000, limit: 3, message: "Too many requests" }));

// Apply the rate limiting middleware
const limiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  limit: 100, // correct key for v8
  standardHeaders: 'draft-8', // sends combined RateLimit header
  legacyHeaders: false, // disables X-RateLimit-* headers
  message: {"response":{"data":{},"status":{"msg":"Too many requests, please try again later.","action_status":false},"publish":{"version":"1.0.0","developer":"www.massoftind.com"}}}, // better structure
  statusCode: 429, // optional, default is 429
  handler: (req, res, next, options) => {
    res.status(options.statusCode).send(options.message);
  },
});

// Routes you want to apply rate limit to
const rateLimitedRoutes = [
  '/v1/app/auth/sendOtp',
  '/v1/app/auth/resendOtp',
  '/v2/app/auth/sendOtp',
  '/v2/app/auth/resendOtp'
];

// Apply limiter to all defined routes
rateLimitedRoutes.forEach((route) => {
  app.use(route, limiter);
});
/**********END**********/


import { app_route } from "./app_routing";
import { common_middleware } from "./helper/common_middleware";
// import { Socket } from "socket.io";


const common_middleware_obj = new common_middleware();
app.use(common_middleware_obj.decryptFromdata);
app.use('/v1', app_route);

const PORT = process.env.PORT; // 3000;
winlog.initiateLoggingSystem();
app.get("/", (req, res) => {
  res.render("error");
});

// catch 404 and forward to error handler
// app.use('/', app_route)
//End

server.listen(PORT, () => {
  console.log(`App listening on port ${PORT}`)
});