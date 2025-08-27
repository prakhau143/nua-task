const admin = require('firebase-admin');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('./'));

// Initialize Firebase Admin SDK from .env credentials
const serviceAccount = JSON.parse(process.env.FIREBASE_CREDENTIALS);
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

// Endpoint to verify Firebase ID token (after OTP verification on client)
app.post('/api/verify-otp', async (req, res) => {
  const { idToken } = req.body;
  if (!idToken) {
    return res.status(400).json({ error: 'Missing idToken' });
  }
  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    return res.json({ success: true, uid: decodedToken.uid, phone_number: decodedToken.phone_number });
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token', details: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});