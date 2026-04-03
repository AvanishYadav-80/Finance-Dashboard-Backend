const authService = require("./auth.service");
const { sendSuccess, sendCreated, sendError } = require("../../utils/response");

function register(req, res, next) {
  try {
    const { user, token } = authService.register(req.body);
    return sendCreated(res, { user, token }, "Account created successfully");
  } catch (err) {
    next(err);
  }
}

function login(req, res, next) {
  try {
    const { user, token } = authService.login(req.body);
    return sendSuccess(res, { user, token }, "Logged in successfully");
  } catch (err) {
    next(err);
  }
}

function getMe(req, res, next) {
  try {
    const user = authService.getMe(req.user.id);
    if (!user) return sendError(res, 404, "User not found");
    return sendSuccess(res, { user }, "Profile retrieved successfully");
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, getMe };
