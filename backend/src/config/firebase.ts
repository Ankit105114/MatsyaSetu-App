import admin from 'firebase-admin';

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.applicationDefault(),
    projectId: 'matsyasetu-app',
  });
}

export const auth = admin.auth();
export const firestore = admin.firestore();

export default admin;
