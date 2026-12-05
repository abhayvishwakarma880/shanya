import fs from "fs";
import admin from "firebase-admin";

const renderSecretPath = "/etc/secrets/serviceAccountKey.json";

const serviceAccountPath = fs.existsSync(renderSecretPath)
  ? renderSecretPath
  : new URL("./serviceAccountKey.json", import.meta.url);

const serviceAccount = JSON.parse(
  fs.readFileSync(serviceAccountPath, "utf-8")
);

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

export default admin;