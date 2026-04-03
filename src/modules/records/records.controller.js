const recordsService = require("./records.service");
const { sendSuccess, sendCreated, sendNotFound } = require("../../utils/response");

function listRecords(req, res, next) {
  try {
    const { records, meta } = recordsService.listRecords(req.query);
    return sendSuccess(res, { records }, "Records retrieved successfully", 200, meta);
  } catch (err) {
    next(err);
  }
}

function getRecordById(req, res, next) {
  try {
    const record = recordsService.getRecordById(Number(req.params.id));
    if (!record) return sendNotFound(res, "Financial record not found");
    return sendSuccess(res, { record }, "Record retrieved successfully");
  } catch (err) {
    next(err);
  }
}

function createRecord(req, res, next) {
  try {
    const record = recordsService.createRecord(req.body, req.user.id);
    return sendCreated(res, { record }, "Financial record created successfully");
  } catch (err) {
    next(err);
  }
}

function updateRecord(req, res, next) {
  try {
    const record = recordsService.updateRecord(Number(req.params.id), req.body);
    if (!record) return sendNotFound(res, "Financial record not found");
    return sendSuccess(res, { record }, "Record updated successfully");
  } catch (err) {
    next(err);
  }
}

function deleteRecord(req, res, next) {
  try {
    const result = recordsService.deleteRecord(Number(req.params.id));
    if (!result) return sendNotFound(res, "Financial record not found");
    return sendSuccess(res, result, "Record deleted successfully");
  } catch (err) {
    next(err);
  }
}

function getCategories(req, res, next) {
  try {
    const categories = recordsService.getCategories();
    return sendSuccess(res, { categories }, "Categories retrieved successfully");
  } catch (err) {
    next(err);
  }
}

module.exports = { listRecords, getRecordById, createRecord, updateRecord, deleteRecord, getCategories };
