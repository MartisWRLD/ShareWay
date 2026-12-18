const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const jwt = require('jsonwebtoken');
const { initializeApp, cert, getApps } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

// 1. Firebase Admin / Firestore initialisieren (serviceAccountKey.json bevorzugt, sonst .env)
const serviceAccountPath = path.join(__dirname, 'serviceAccountKey.json');

if (!getApps().length) {
  if (fs.existsSync(serviceAccountPath)) {
    const serviceAccount = require(serviceAccountPath);
    initializeApp({ credential: cert(serviceAccount) });
  } else {
    const serviceAccount = {
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
    };
    initializeApp({ credential: cert(serviceAccount) });
  }
}

const db = getFirestore();
const router = express.Router();

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET fehlt in der .env-Datei.');
  }
  return secret;
}

// 2. Hilfsfunktionen für Passwort-Hashing & JWT
function hashPassword(plainPassword) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(plainPassword, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(plainPassword, storedValue) {
  if (!storedValue || !storedValue.includes(':')) return false;
  const [salt, originalHex] = storedValue.split(':');
  if (!salt || !originalHex) return false;

  const derivedBuf = crypto.scryptSync(plainPassword, salt, 64);
  const originalBuf = Buffer.from(originalHex, 'hex');

  if (derivedBuf.length !== originalBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, originalBuf);
}

function signToken(user) {
  return jwt.sign(
    { userId: user.userId, email: user.email },
    getJwtSecret(),
    { expiresIn: JWT_EXPIRES_IN }
  );
}

function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({
      success: false,
      message: 'Authentifizierung erforderlich (Bearer-Token fehlt).',
    });
  }

  try {
    const payload = jwt.verify(token, getJwtSecret());
    req.userId = payload.userId;
    req.userEmail = payload.email;
    return next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Token ist ungültig oder abgelaufen.',
    });
  }
}

function stripPassword(userDoc) {
  if (!userDoc) return null;
  const { password, ...safeUser } = userDoc;
  return safeUser;
}

// 3. User registrieren (Daten anlegen)
router.post('/api/auth/register', async (req, res) => {
  try {
    const {
      firstname,
      lastname,
      username,
      email,
      phone = '',
      password,
      picture = '',
      bio = '',
      residence = '',
      language = 'de',
      app_language = 'de',
    } = req.body || {};

    if (!firstname || !lastname || !username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'firstname, lastname, username, email und password sind Pflichtfelder.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedUsername = String(username).trim();
    const usersRef = db.collection('users');

    const [emailSnap, usernameSnap] = await Promise.all([
      usersRef.where('email', '==', normalizedEmail).limit(1).get(),
      usersRef.where('username', '==', normalizedUsername).limit(1).get(),
    ]);

    if (!emailSnap.empty || !usernameSnap.empty) {
      return res.status(409).json({
        success: false,
        message: 'E-Mail oder Benutzername ist bereits vergeben.',
      });
    }

    const docRef = usersRef.doc();
    const userDoc = {
      firstname: String(firstname).trim(),
      lastname: String(lastname).trim(),
      username: normalizedUsername,
      email: normalizedEmail,
      phone: String(phone).trim(),
      password: hashPassword(String(password)),
      picture: String(picture).trim(),
      bio: String(bio).trim(),
      residence: String(residence).trim(),
      language: String(language).trim(),
      app_language: String(app_language).trim(),
      last_login: null,
      created_at: FieldValue.serverTimestamp(),
    };

    await docRef.set(userDoc);
    const token = signToken({ userId: docRef.id, email: userDoc.email });

    return res.status(201).json({
      success: true,
      message: 'Registrierung erfolgreich.',
      id: docRef.id,
      userId: docRef.id,
      token,
      user: stripPassword({ userId: docRef.id, ...userDoc }),
    });
  } catch (err) {
    console.error('POST /api/auth/register:', err);
    return res.status(500).json({ success: false, message: 'Registrierung fehlgeschlagen.' });
  }
});

// 4. User einloggen (gibt nur den JWT Token zurück)
router.post('/api/auth/login', async (req, res) => {
  try {
    const { email, username, password } = req.body || {};
    const identifier = email || username;

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'E-Mail/Benutzername und Passwort werden benötigt.',
      });
    }

    const usersRef = db.collection('users');
    const field = email ? 'email' : 'username';
    const value = email ? String(email).trim().toLowerCase() : String(username).trim();

    const snap = await usersRef.where(field, '==', value).limit(1).get();
    if (snap.empty) {
      return res.status(401).json({
        success: false,
        message: 'E-Mail oder Passwort ungültig.',
      });
    }

    const doc = snap.docs[0];
    const userData = { userId: doc.id, ...doc.data() };

    if (!verifyPassword(String(password), userData.password)) {
      return res.status(401).json({
        success: false,
        message: 'E-Mail oder Passwort ungültig.',
      });
    }

    await doc.ref.update({ last_login: FieldValue.serverTimestamp() });
    const token = signToken(userData);

    return res.status(200).json({ token });
  } catch (err) {
    console.error('POST /api/auth/login:', err);
    return res.status(500).json({ success: false, message: 'Login fehlgeschlagen.' });
  }
});

// 5. Alle User auslesen (nur Namen / Basisdaten)
router.get('/api/users', async (req, res) => {
  try {
    const snap = await db.collection('users').get();
    const users = snap.docs.map((doc) => {
      const data = doc.data();
      return {
        userId: doc.id,
        firstname: data.firstname || '',
        lastname: data.lastname || '',
        username: data.username || '',
      };
    });

    return res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (err) {
    console.error('GET /api/users:', err);
    return res
      .status(500)
      .json({ success: false, message: 'Fehler beim Laden der Benutzer.' });
  }
});

// 6. User-Profil auslesen (nur über userId)
router.get('/api/users/:userId', verifyToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const snap = await db.collection('users').doc(userId).get();

    if (!snap.exists) {
      return res.status(404).json({ success: false, message: 'Benutzer nicht gefunden.' });
    }

    const data = { userId: snap.id, ...snap.data() };
    return res.status(200).json({
      success: true,
      data: stripPassword(data),
    });
  } catch (err) {
    console.error('GET /api/users/:userId:', err);
    return res.status(500).json({ success: false, message: 'Fehler beim Laden des Benutzers.' });
  }
});

// 7. Eigenes User-Profil aktualisieren
router.patch('/api/users/:userId', verifyToken, async (req, res) => {
  try {
    const { userId } = req.params;
    if (req.userId !== userId) {
      return res.status(403).json({ success: false, message: 'Kein Zugriff auf fremdes Profil.' });
    }

    const allowed = ['firstname', 'lastname', 'phone', 'picture', 'bio', 'residence', 'language', 'app_language'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        updates[key] = typeof req.body[key] === 'string' ? req.body[key].trim() : req.body[key];
      }
    }
    updates.updated_at = FieldValue.serverTimestamp();

    await db.collection('users').doc(userId).update(updates);
    const snap = await db.collection('users').doc(userId).get();

    return res.status(200).json({
      success: true,
      id: userId,
      data: stripPassword({ userId, ...snap.data() }),
    });
  } catch (err) {
    console.error('PATCH /api/users/:userId:', err);
    return res.status(500).json({ success: false, message: 'Profil konnte nicht aktualisiert werden.' });
  }
});

module.exports = router;