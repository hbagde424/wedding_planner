const nodemailer = require('nodemailer');
const logger = require('./logger');

let transporter = null;

const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransporter({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT) || 587,
      secure: process.env.EMAIL_PORT === '465',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });

    // Verify connection
    transporter.verify((error, success) => {
      if (error) {
        logger.error(`Email transporter verification failed: ${error.message}`);
      } else {
        logger.info('Email transporter ready to send messages');
      }
    });
  }
  return transporter;
};

module.exports = getTransporter;
