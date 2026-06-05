import { config } from '../config';

let firebaseMessaging: any = null;

async function initializeFirebase() {
  if (firebaseMessaging) return;

  try {
    const admin = await import('firebase-admin');
    
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: config.firebase.projectId,
          privateKey: config.firebase.privateKey?.replace(/\\n/g, '\n'),
          clientEmail: config.firebase.clientEmail,
        }),
      });
    }

    firebaseMessaging = admin.messaging();
    console.log('[Push] Firebase initialized');
  } catch (error) {
    console.warn('[Push] Firebase not configured, push notifications disabled');
  }
}

export interface PushPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
}

export async function sendPush(token: string, payload: PushPayload) {
  if (!firebaseMessaging) {
    await initializeFirebase();
  }

  if (!firebaseMessaging) return;

  try {
    await firebaseMessaging.send({
      token,
      notification: {
        title: payload.title,
        body: payload.body,
      },
      data: payload.data || {},
      apns: {
        payload: {
          aps: {
            sound: 'default',
            badge: 1,
          },
        },
      },
      android: {
        priority: 'high',
        notification: {
          channelId: 'couple_joy',
          priority: 'high',
        },
      },
    });
  } catch (error) {
    console.error('[Push] Failed to send notification:', error);
  }
}

export async function sendToPartner(
  partnerPushToken: string | null,
  payload: PushPayload
) {
  if (!partnerPushToken) return;
  await sendPush(partnerPushToken, payload);
}
