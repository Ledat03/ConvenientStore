import { APIsCustomize, AuthAPI } from "../utils/APIsCustomize";

const jsonConfig = {
  headers: { "Content-Type": "application/json" },
};

const multipartConfig = {
  headers: { "Content-Type": "multipart/form-data" },
};

const createNewUser = async (user) => {
  try {
    const responseData = await AuthAPI.post("user/create", user, jsonConfig);

    console.log(responseData);

    return responseData.data;
  } catch (e) {
    console.error("Error >>>", e.message);
    throw e;
  }
};

const handleListUser = async () =>
  await AuthAPI.get("user/view/admin", jsonConfig);

const handleDeleteUser = async (userData) =>
  await AuthAPI.delete(`user/delete/${userData}`, jsonConfig);

const handleUpdate = async (
  Id,
  Email,
  Password,
  FirstName,
  LastName,
  UserName,
  Phone,
  Address,
  Role,
) => {
  let UpdateUser = {
    id: Id,
    email: Email,
    password: Password,
    username: UserName,
    phone: Phone,
    address: Address,
    role: Role,
    firstName: FirstName,
    lastName: LastName,
  };

  try {
    const responseUpdate = await AuthAPI.put(
      "user/update/admin",
      UpdateUser,
      jsonConfig,
    );

    return responseUpdate.data;
  } catch (error) {
    console.log("Update Error >>>>", error);
    throw error;
  }
};

const handleListSubCate = async () =>
  await APIsCustomize.get("product/view/subCategories", jsonConfig);

const handleCategories = async () =>
  await APIsCustomize.get("product/view/categories", jsonConfig);

const addNewProduct = async (formData) => {
  try {
    await AuthAPI.post("/product/add", formData, multipartConfig);
  } catch (error) {
    throw error;
  }
};

const updateProduct = async (Product) => {
  await AuthAPI.put("product/update", Product, jsonConfig);
};

const fetchListProduct = async (filter) => {
  if (filter !== undefined) {
    const params = { ...filter };

    if (params.state === "null" || params.state === "") {
      params.state = null;
    }

    if (params.status === "null" || params.status === "") {
      params.status = null;
    }

    if (params.name === "") {
      params.name = null;
    }

    return await APIsCustomize.get("/product/view", {
      params: params,
      ...jsonConfig,
    });
  }
};

const getProductByAdvFilter = async (fetchData, signal) => {
  if (!fetchData) return;

  const temp = {
    ...fetchData,
    priceRange: fetchData.priceRange ? [...fetchData.priceRange] : undefined,
  };

  if (temp.unit?.length === 0) {
    temp.unit = null;
  }

  if (temp.subCategory?.length === 0) {
    temp.subCategory = null;
  }

  if (temp.brand?.length === 0) {
    temp.brand = null;
  }

  if (temp.priceRange?.[0] === "") {
    temp.priceRange[0] = 0;
  }

  if (temp.priceRange?.[1] === "") {
    temp.priceRange[1] = 1000000;
  }

  return APIsCustomize.post("product/view/multi_filter", temp, {
    signal,
    headers: {
      "Content-Type": "application/json",
    },
  });
};

const getFilterData = async (cdt, signal) =>
  APIsCustomize.post("product/view/filter", cdt, {
    signal,
    headers: {
      "Content-Type": "application/json",
    },
  });

const getNewProduct = (data) =>
  APIsCustomize.get("/product/view/spec_product", {
    params: data,
    ...jsonConfig,
  });

const getAllProducts = async () =>
  APIsCustomize.get("/product/all_products", jsonConfig);

const deleteProduct = async (id) =>
  await AuthAPI.delete(`/product/delete/${id}`, jsonConfig);

const fetchProductById = async (productId) =>
  await APIsCustomize.get(
    `/product/view/product-info/${productId}`,
    jsonConfig,
  );

const AddNewVariant = async (formData) =>
  await AuthAPI.post("/variant/add", formData, multipartConfig);

const GetListVariant = async (id) =>
  await APIsCustomize.get(`/variant/view/${id}`, jsonConfig);

const deleteVariant = async (id) =>
  await AuthAPI.delete(`/variant/delete/${id}`, jsonConfig);

const UpdateVariantItem = async (formData) =>
  await AuthAPI.put("/variant/update", formData, multipartConfig);

const addBrand = async (brand) =>
  await AuthAPI.post("/brand/add", brand, jsonConfig);

const updateBrand = async (brand) =>
  await AuthAPI.put("/brand/update", brand, jsonConfig);

const deleteBrand = async (brand) =>
  await AuthAPI.delete("/brand/delete", {
    params: { brand },
    ...jsonConfig,
  });

const viewBrand = async () =>
  await APIsCustomize.get("/brand/view", jsonConfig);

const addNewPromotion = async (formData) =>
  await AuthAPI.post("/promotion/add", formData, jsonConfig);

const fetchListPromotion = async () =>
  await APIsCustomize.get("/promotion/view", jsonConfig);

const fetchListPromotionByFilter = async (code) =>
  await AuthAPI.get("/promotion/filterpromo", {
    params: { code },
    ...jsonConfig,
  });

const updatePromotion = async (promotion) =>
  await AuthAPI.put("/promotion/update", promotion, jsonConfig);

const deletePromotion = async (id) =>
  await AuthAPI.delete(`/promotion/delete?id=${id}`);

const fetchListOrder = async (data) => {
  if (data !== undefined) {
    const params = { ...data };

    if (params.paymentStatus === "null" || params.paymentStatus === "") {
      params.paymentStatus = null;
    }

    if (params.deliveryStatus === "null" || params.deliveryStatus === "") {
      params.deliveryStatus = null;
    }

    if (params.search === "") {
      params.search = null;
    }

    return await AuthAPI.get("/order/filter", {
      params: params,
      ...jsonConfig,
    });
  } else {
    return await AuthAPI.get("/order/filter", {
      params: data,
      ...jsonConfig,
    });
  }
};

const preCheckout = async (checkoutId) =>
  AuthAPI.post("/order/pre/checkout", null, {
    params: { checkoutId },
    ...jsonConfig,
  });

const getRelatedProducts = async (params) =>
  await APIsCustomize.get("/product/view/related_product", {
    params: { id: params },
    ...jsonConfig,
  });

const getAllOrder = async () =>
  await AuthAPI.get("/order/view/management", jsonConfig);

const fetchListOrderById = async (id) =>
  await AuthAPI.get(`/order/view/${id}`, jsonConfig);

const updateDelivery = async (delivery) =>
  await AuthAPI.put("/order/update/delivery", delivery, jsonConfig);

const updatePayment = async (payment) =>
  await AuthAPI.put("/order/update/payment", payment, jsonConfig);

const deleteOrder = async (id) =>
  await AuthAPI.delete(`/order/delete?id=${id}`);

const getAllImport = async () => await AuthAPI.get("/import/view", jsonConfig);

const addImport = async (inventImport) =>
  await AuthAPI.post("/import/add", inventImport, jsonConfig);

const viewImport = async (filter) => {
  let params = { ...filter };

  if (params.code === "") {
    params.code = null;
  }

  return await AuthAPI.get("/import/filter", {
    params: params,
    ...jsonConfig,
  });
};

const updateImport = async (inventImport) =>
  await AuthAPI.put("/import/update", inventImport, jsonConfig);

const deleteImport = async (id) =>
  await AuthAPI.delete(`/import/delete?id=${id}`, jsonConfig);

export {
  createNewUser,
  handleListUser,
  preCheckout,
  handleUpdate,
  handleDeleteUser,
  handleCategories,
  handleListSubCate,
  addNewProduct,
  fetchListProduct,
  getProductByAdvFilter,
  getFilterData,
  getNewProduct,
  getAllProducts,
  getRelatedProducts,
  getAllOrder,
  updateProduct,
  deleteProduct,
  AddNewVariant,
  GetListVariant,
  deleteVariant,
  UpdateVariantItem,
  fetchProductById,
  addNewPromotion,
  addBrand,
  updateBrand,
  deleteBrand,
  viewBrand,
  fetchListPromotion,
  updatePromotion,
  fetchListPromotionByFilter,
  deletePromotion,
  fetchListOrder,
  fetchListOrderById,
  updateDelivery,
  updatePayment,
  addImport,
  viewImport,
  updateImport,
  deleteImport,
  deleteOrder,
  getAllImport,
};
