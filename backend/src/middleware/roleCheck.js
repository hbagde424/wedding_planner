const { USER_ROLES } = require('../constants/roles');
const { ERROR_MESSAGES } = require('../constants/errorMessages');

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: ERROR_MESSAGES.FORBIDDEN,
      });
    }

    next();
  };
};

const adminOnly = authorize(USER_ROLES.ADMIN);
const vendorOnly = authorize(USER_ROLES.VENDOR);
const clientOnly = authorize(USER_ROLES.CLIENT);
const clientOrAdmin = authorize(USER_ROLES.CLIENT, USER_ROLES.ADMIN);
const vendorOrAdmin = authorize(USER_ROLES.VENDOR, USER_ROLES.ADMIN);

module.exports = { authorize, adminOnly, vendorOnly, clientOnly, clientOrAdmin, vendorOrAdmin };
