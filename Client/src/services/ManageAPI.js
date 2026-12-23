import { AuthAPI } from "../utils/APIsCustomize";

const NumberOfUsers = async () => await AuthAPI.get("/user/count_user");

const NumberOfProducts = async () =>
  await AuthAPI.get("/product/count_product");

export { NumberOfUsers, NumberOfProducts };
