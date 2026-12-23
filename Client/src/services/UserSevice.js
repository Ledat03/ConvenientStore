import { APIsCustomize, AuthAPI } from "../utils/APIsCustomize";

const AddToCart = async (info) =>
  await AuthAPI.post("cart/add", info, {
    headers: { "Content-Type": "application/json" },
  });

const getUserProfile = async (id) =>
  await AuthAPI.get("user/view", {
    params: { id },
    headers: { "Content-Type": "application/json" },
  });

const updateInfo = async (user) =>
  await AuthAPI.put("user/update", user, {
    headers: { "Content-Type": "application/json" },
  });

const handleChangePassword = async (changePassword) =>
  await AuthAPI.put("user/change-password", changePassword, {
    headers: { "Content-Type": "application/json" },
  });

const ViewCart = async (userId) =>
  await AuthAPI.get("cart/view", {
    params: { userId },
    headers: { "Content-Type": "application/json" },
  });

const DeleteCartDetail = async (cartDetailId) =>
  AuthAPI.delete("cart/delete", {
    params: { cartDetailId },
    headers: { "Content-Type": "application/json" },
  });


const getMainPage = async () =>
  APIsCustomize.get("/", {
    headers: { "Content-Type": "application/json" },
  });

const addCheckout = async (order) =>
  AuthAPI.post("/order/add", order, {
    headers: { "Content-Type": "application/json" },
  });

const cancelOrder = async (id) => await AuthAPI.post(`order/cancel?id=${id}`);

export {
  AddToCart,
  ViewCart,
  DeleteCartDetail,
  getMainPage,
  addCheckout,
  getUserProfile,
  updateInfo,
  handleChangePassword,
  cancelOrder,
};
