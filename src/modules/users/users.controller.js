const usersService = require("./users.service");
const { sendSuccess, sendError, sendNotFound } = require("../../utils/response");

function getAllUsers(req, res, next) {
  try {
    const { users, meta } = usersService.getAllUsers(req.query);
    return sendSuccess(res, { users }, "Users retrieved successfully", 200, meta);
  } catch (err) {
    next(err);
  }
}

function getUserById(req, res, next) {
  try {
    const user = usersService.getUserById(Number(req.params.id));
    if (!user) return sendNotFound(res, "User not found");
    return sendSuccess(res, { user }, "User retrieved successfully");
  } catch (err) {
    next(err);
  }
}

function updateUser(req, res, next) {
  try {
    const user = usersService.updateUser(Number(req.params.id), req.body);
    if (!user) return sendNotFound(res, "User not found");
    return sendSuccess(res, { user }, "User updated successfully");
  } catch (err) {
    next(err);
  }
}

function updateUserStatus(req, res, next) {
  try {
    const user = usersService.updateUserStatus(Number(req.params.id), req.body.status);
    if (!user) return sendNotFound(res, "User not found");
    return sendSuccess(res, { user }, `User ${req.body.status === "active" ? "activated" : "deactivated"} successfully`);
  } catch (err) {
    next(err);
  }
}

function deleteUser(req, res, next) {
  try {
    const result = usersService.deleteUser(Number(req.params.id), req.user.id);
    if (!result) return sendNotFound(res, "User not found");
    return sendSuccess(res, result, "User deactivated successfully");
  } catch (err) {
    next(err);
  }
}

module.exports = { getAllUsers, getUserById, updateUser, updateUserStatus, deleteUser };
