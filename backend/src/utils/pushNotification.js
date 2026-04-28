const webpush = require('web-push');

// Configure web push with VAPID keys
if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || `mailto:${process.env.EMAIL_FROM || 'support@wedperfect.com'}`,
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
}

/**
 * Send a push notification to a specific subscription
 * @param {object} subscription - PushSubscription object { endpoint, keys: { p256dh, auth } }
 * @param {object} payload - Notification payload
 */
const sendPushNotification = async (subscription, payload) => {
  if (!process.env.VAPID_PUBLIC_KEY) {
    console.warn('⚠️  VAPID keys not configured — push notification skipped');
    return null;
  }

  if (!subscription || !subscription.endpoint) {
    return null;
  }

  const notificationPayload = JSON.stringify({
    title: payload.title || 'WedPerfect',
    body: payload.body || payload.message || '',
    icon: payload.icon || '/icons/icon-192x192.png',
    badge: payload.badge || '/icons/badge-72x72.png',
    data: {
      url: payload.url || payload.actionUrl || '/',
      type: payload.type || 'general',
      ...payload.data,
    },
    actions: payload.actions || [],
    requireInteraction: payload.requireInteraction || false,
    silent: payload.silent || false,
  });

  try {
    return await webpush.sendNotification(subscription, notificationPayload);
  } catch (error) {
    if (error.statusCode === 410 || error.statusCode === 404) {
      // Subscription expired — caller should remove it from DB
      const expiredError = new Error('Push subscription expired');
      expiredError.code = 'SUBSCRIPTION_EXPIRED';
      expiredError.endpoint = subscription.endpoint;
      throw expiredError;
    }
    throw error;
  }
};

/**
 * Send push notification to multiple subscriptions
 * Returns { sent: n, failed: n, expiredEndpoints: [...] }
 */
const sendBulkPushNotification = async (subscriptions, payload) => {
  if (!subscriptions || subscriptions.length === 0) return { sent: 0, failed: 0, expiredEndpoints: [] };

  const results = await Promise.allSettled(
    subscriptions.map((sub) => sendPushNotification(sub, payload))
  );

  let sent = 0, failed = 0;
  const expiredEndpoints = [];

  results.forEach((result, i) => {
    if (result.status === 'fulfilled') {
      sent++;
    } else {
      failed++;
      if (result.reason?.code === 'SUBSCRIPTION_EXPIRED') {
        expiredEndpoints.push(subscriptions[i].endpoint);
      }
    }
  });

  return { sent, failed, expiredEndpoints };
};

/**
 * Generate VAPID keys (run once to generate and store in .env)
 * Usage: node -e "require('./src/utils/pushNotification').generateVAPIDKeys()"
 */
const generateVAPIDKeys = () => {
  const keys = webpush.generateVAPIDKeys();
  console.log('Generated VAPID Keys:');
  console.log('VAPID_PUBLIC_KEY=' + keys.publicKey);
  console.log('VAPID_PRIVATE_KEY=' + keys.privateKey);
  return keys;
};

module.exports = {
  sendPushNotification,
  sendBulkPushNotification,
  generateVAPIDKeys,
  vapidPublicKey: process.env.VAPID_PUBLIC_KEY || null,
};
