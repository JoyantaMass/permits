# backend_service

### TypeScript + Node express JS | Node Version - v22.17.1 | Typescript Version - v5.1.6

To take full advantage of this tutorial, be sure you have the following:

- Node.js version ≥ v18.17.0 installed in your local development environment
- Access to a package manager like npm
- Basic knowledge of Node.js and Express

### Features

- Create a package.json file
- Create a minimal server with Express
- Installing TypeScript
- Generating tsconfig.json
- Create an Express server with a .ts extension
- Watching file changes and build directory
- Conclusion

#### Step-by-step to create an environment

Let’s now take a step-by-step to create an environment for using the Typescript language within an Express.js project.

- `npm init`

#### Typescript package

Let’s now install the typescript package -

- `npm install typescript -s`

#### Changes in package.json

Inside our package.json we will put a script called tsc:

- `“scripts” : {“tsc” : “tsc”}`

This modification allows us to call typescript functions from the command line in the project’s folder. So we can use the following command:

- `npm run tsc -- --init`
  This command initializes the typescript project by creating the tsconfig.json file.
- `{"compilerOptions": {"target": "es2016","module": "commonjs","rootDir": "./src","outDir": "./dist","noEmitOnError": true,"esModuleInterop": true,"forceConsistentCasingInFileNames": true,"strict": true,"skipLibCheck": true}}`

#### Create ‘dist’ and ‘src’ folder in the root directory

- `./dist`
- `./src`

#### Install express

Installing node express.js

- `npm install express -s`

#### Express and Typescript packages are independent. The consequence of this is that Typescript does not “know” types of Express classes. There is a specific npm package for the Typescript to recognize the Express types.

Installing typescript express.js

- `npm install @types/express -s`

#### Inside the src folder create a file called ‘app.ts’ and paste the code below -

// lib/app.ts
import express = require('express');

// Create a new express application instance
const app: express.Application = express();

app.get('/', function (req, res) {
  res.send('Hello World!');
});

app.listen(3000, function () {
  console.log('Example app listening on port 3000!');
});

Inside package.json -> “scripts” add the code listed below:
"dev": "npx ts-node-dev ./src/app.ts",
    	"prod": "tsc && node ./dist/app.js",
    	"build": "npx tsc"

#### Basic packages installation

Run these scripts to add the packages -

"dependencies": {
  "@types/cookie-parser": "^1.4.3",
  "@types/cors": "^2.8.13",
  "@types/crypto-js": "^4.2.2",
  "@types/ejs": "^3.1.2",
  "@types/express": "^4.17.17",
  "@types/jsonwebtoken": "^9.0.2",
  "@types/morgan": "^1.9.4",
  "@types/multiparty": "^0.0.36",
  "@types/request-ip": "^0.0.41",
  "@types/uuid": "^9.0.2",

  "app-root-path": "^3.1.0",
  "axios": "^1.6.8",
  "argon2": "^0.43.0",

  "cookie-parser": "^1.4.6",
  "cors": "^2.8.5",
  "cryptr": "^6.2.0",
  "dotenv": "^16.3.1",
  "ejs": "^3.1.9",
  "express": "^4.18.2",
  "express-validator": "^7.0.1",
  "helmet": "^7.0.0",
  "jsonwebtoken": "^9.0.1",
  "moment-timezone": "^0.5.43",
  "morgan": "^1.10.0",
  "multiparty": "^4.2.3",
  "nodemon": "^3.0.1",
  "pg": "^8.11.5",
  "request-ip": "^3.3.0",
  "sequelize": "^6.32.1",
  "ts-node-dev": "^2.0.0",
  "typescript": "^5.1.6",
  "winston": "^3.10.0"
}

"devDependencies": {
  "@types/nodemailer": "^7.0.1"
}

