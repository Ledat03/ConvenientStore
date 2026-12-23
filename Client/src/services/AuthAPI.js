import { APIsCustomize, AuthAPI } from "../utils/APIsCustomize";

const jsonConfig = {
  headers: { "Content-Type": "application/json" },
};

const fetchLogin = async (user) =>
  await APIsCustomize.post("api/check/login", user, jsonConfig);

const fetchRegister = async (newUser) =>
  await APIsCustomize.post("api/check/signup", newUser, jsonConfig);

const fetchLogOut = async (id) =>
  await APIsCustomize.post("api/check/logout", null, {
    params: { id },
    ...jsonConfig,
  });

const forgotPassword = async (email) =>
  await APIsCustomize.post("api/check/forgot", null, {
    params: { gmail: email },
    ...jsonConfig,
  });

const verifyRegister = async (email) =>
  await APIsCustomize.post("api/check/register-number", null, {
    params: { gmail: email },
    ...jsonConfig,
  });

const checkOtpReset = async (email, code) =>
  await APIsCustomize.post("/api/check/verify/forgot", null, {
    params: {
      gmail: email,
      code: code,
    },
    ...jsonConfig,
  });

const resendOtp = async (email, type) =>
  await APIsCustomize.post("/api/check/renew-otp", null, {
    params: {
      gmail: email,
      type: type,
    },
    ...jsonConfig,
  });

const checkOtpRegister = async (email, code) =>
  await APIsCustomize.post("/api/check/verify/register", null, {
    params: {
      gmail: email,
      code: code,
    },
    ...jsonConfig,
  });

const re_Password = async (email, password) =>
  await APIsCustomize.put(
    "/api/check/update-password",
    {
      email: email,
      password: password,
    },
    jsonConfig,
  );

const re_Pay = async (id) => await AuthAPI.post(`order/Re_Pay?id=${id}`);

const chatHandleRequest = async (message) =>
  await APIsCustomize.post("/api/chatbot/message", message, {
    headers: {
      "Content-Type": "text/plain; charset=UTF-8",
    },
  });

export {
  chatHandleRequest,
  fetchLogin,
  fetchRegister,
  fetchLogOut,
  forgotPassword,
  re_Password,
  re_Pay,
  checkOtpReset,
  checkOtpRegister,
  resendOtp,
  verifyRegister,
};
