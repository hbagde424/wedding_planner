const Stripe = require('stripe');
const logger = require('./logger');

let stripe = null;

const getStripe = () => {
  if (!stripe) {
    if (!process.env.STRIPE_SECRET_KEY) {
      logger.warn('Stripe secret key not configured');
      return null;
    }
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2023-10-16',
    });
    logger.info('Stripe initialized successfully');
  }
  return stripe;
};

module.exports = getStripe;
