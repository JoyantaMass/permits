import * as admin from "firebase-admin";
import * as fs from "fs";

if (!admin.apps.length) {
    const serviceAccount = JSON.parse(
        fs.readFileSync("./service-account.json", "utf-8")
    );

    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
    });
}

export default admin;
