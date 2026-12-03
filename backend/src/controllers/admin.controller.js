import { ApiResponse } from "../utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";
import {
  createStore,
  createUser,
  getDashboard,
  getUserDetails,
  listStores,
  listUsers,
} from "../services/admin.service.js";

const dashboard = asyncHandler(async (req, res) => {
  const data = await getDashboard();
  return res.status(200).json(new ApiResponse(200, data, "Dashboard totals"));
});

const addUser = asyncHandler(async (req, res) => {
  const user = await createUser(req.body);
  return res.status(201).json(new ApiResponse(201, user, "User created"));
});

const users = asyncHandler(async (req, res) => {
  const data = await listUsers(req.query);
  return res.status(200).json(new ApiResponse(200, data, "Users loaded"));
});

const userDetails = asyncHandler(async (req, res) => {
  const user = await getUserDetails(Number(req.params.userId));
  return res.status(200).json(new ApiResponse(200, user, "User details"));
});

const addStore = asyncHandler(async (req, res) => {
  const store = await createStore(req.body);
  return res.status(201).json(new ApiResponse(201, store, "Store created"));
});

const stores = asyncHandler(async (req, res) => {
  const data = await listStores(req.query);
  return res.status(200).json(new ApiResponse(200, data, "Stores loaded"));
});

export { addStore, addUser, dashboard, stores, userDetails, users };
