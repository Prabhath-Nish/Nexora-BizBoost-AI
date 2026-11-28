import {
  registerUser,
  loginUser,
  getCurrentUser,
  changeUserPassword,
} from '../services/auth.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function register(req, res, next) {
  try {
    const result = await registerUser(req.body);
    return sendSuccess(res, result, null, 201);
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const result = await loginUser(req.body);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function logout(_req, res) {
  // Stateless Bearer JWT strategy: client discards token on logout.
  return sendSuccess(res, { loggedOut: true });
}

export async function me(req, res, next) {
  try {
    const user = await getCurrentUser(req.user._id);
    return sendSuccess(res, { user });
  } catch (err) {
    return next(err);
  }
}

export async function updatePassword(req, res, next) {
  try {
    const result = await changeUserPassword(req.user._id, req.body);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}
