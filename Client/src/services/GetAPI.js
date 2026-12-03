import APIsCustomize from "../utils/APIsCustomize";

const createNewUser = async (user) => {
  try {
    const responseData = await APIsCustomize.post("user/create", user, {
      headers: { "Content-Type": "application/json" },
    });
    console.log(responseData);
    return responseData.data;
  } catch (e) {
    console.error("Error >>>", e.message);
    throw e;
  }
};

const handleListUser = async () => await APIsCustomize.get("user/view/admin", { headers: { "Content-Type": "application/json" } });
const handleDeleteUser = async (userData) => await APIsCustomize.delete(`user/delete/${userData}`, { headers: { "Content-Type": "application/json" } });
const handleUpdate = async (Id, Email, Password, FirstName, LastName, UserName, Phone, Address, Role) => {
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
    const responseUpdate = await APIsCustomize.put("user/update/admin", UpdateUser, { headers: { "Content-Type": "application/json" } });
    return responseUpdate.data;
  } catch (error) {
    console.log("Update Error >>>>", error);
    throw error;
  }
};

//Product Controller
const handleListSubCate = async () => await APIsCustomize.get("product/view/subCategories", { headers: { "Content-Type": "application/json" } });
const handleCategories = async () => await APIsCustomize.get("product/view/categories", { headers: { "Content-Type": "application/json" } });
const addNewProduct = async (formData) => {
  try {
    await APIsCustomize.post("/product/add", formData, { headers: { "Content-Type": "multipart/form-data" } });
  } catch (error) {
    throw error;
  }
};
const updateProduct = async (Product) => {
  await APIsCustomize.put("product/update", Product, { headers: { "Content-Type": "application/json" } });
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
    return await APIsCustomize.get("/product/view", { params: params, headers: { "Content-Type": "application/json" } });
  }
};
const getProductByAdvFilter = async (fetchData) => {
  if (fetchData) {
    let temp = { ...fetchData };
    if (temp.unit && temp.unit.length === 0) {
      temp.unit = null;
    }
    if (temp.subCategory && temp.subCategory.length === 0) {
      temp.subCategory = null;
    }
    if (temp.priceRange && temp.priceRange[0] === "") {
      temp.priceRange[0] = 0;
    }
    if (temp.priceRange && temp.priceRange[1] === "") {
      temp.priceRange[1] = 1000000;
    }
    if (temp.brand && temp.brand.length === 0) {
      temp.brand = null;
    }

    return APIsCustomize.post("product/view/multi_filter", temp, { headers: { "Content-Type": "application/json" } });
  }
};
const getNewProduct = (data) => APIsCustomize.get("/product/view/spec_product", { params: data, headers: { "Content-Type": "application/json" } });
const getFilterData = async (cdt) => APIsCustomize.post("product/view/filter", cdt, { headers: { "Content-Type": "application/json" } });
const getAllProducts = async () => APIsCustomize.get("/product/all_products", { headers: { "Content-Type": "application/json" } });
const deleteProduct = async (id) => await APIsCustomize.delete(`/product/delete/${id}`, { headers: { "Content-Type": "application/json" } });
const fetchProductById = async (productId) => await APIsCustomize.get(`/product/view/product-info/${productId}`, { headers: { "Content-Type": "application/json" } });
//Variant Controller

const AddNewVariant = async (formData) => await APIsCustomize.post("/variant/add", formData, { headers: { "Content-Type": "multipart/form-data" } });
const GetListVariant = async (id) => await APIsCustomize.get(`/variant/view/${id}`, { headers: { "Content-Type": "application/json" } });
const deleteVariant = async (id) => await APIsCustomize.delete(`/variant/delete/${id}`, { headers: { "Content-Type": "application/json" } });
const UpdateVariantItem = async (formData) => await APIsCustomize.put(`/variant/update`, formData, { headers: { "Content-Type": "multipart/form-data" } });
//Brand Controller
const addBrand = async (brand) => await APIsCustomize.post("/brand/add", brand, { headers: { "Content-Type": "application/json" } });
const updateBrand = async (brand) => await APIsCustomize.put("/brand/update", brand, { headers: { "Content-Type": "application/json" } });
const deleteBrand = async (brand) => await APIsCustomize.delete("/brand/delete", { params: { brand }, headers: { "Content-Type": "application/json" } });
const viewBrand = async () => await APIsCustomize.get("/brand/view", { headers: { "Content-Type": "application/json" } });
//PromotionController
const addNewPromotion = async (formData) => await APIsCustomize.post("/promotion/add", formData, { headers: { "Content-Type": "application/json" } });
const fetchListPromotion = async () => await APIsCustomize.get("/promotion/view", { headers: { "Content-Type": "application/json" } });
const fetchListPromotionByFilter = async (code) => await APIsCustomize.get("/promotion/filterpromo", { params: { code }, headers: { "Content-Type": "application/json" } });
const updatePromotion = async (promotion) => await APIsCustomize.put("/promotion/update", promotion, { headers: { "Content-Type": "application/json" } });
const deletePromotion = async (id) => await APIsCustomize.delete(`/promotion/delete?id=${id}`);
//OrderController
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
    return await APIsCustomize.get("/order/filter", { params: params, headers: { "Content-Type": "application/json" } });
  } else {
    return await APIsCustomize.get("/order/filter", { params: data, headers: { "Content-Type": "application/json" } });
  }
};
const preCheckout = async (checkoutId) => APIsCustomize.post("/order/pre/checkout",{params:checkoutId ? checkoutId : {},headers: { "Content-Type": "application/json" }})
const getRelatedProducts = async (params) => await APIsCustomize.get("/product/view/related_product", { params: { id: params }, headers: { "Content-Type": "application/json" } });
const getAllOrder = async () => await APIsCustomize.get("/order/view/management", { headers: { "Content-Type": "application/json" } });
const getAllImport = async () => await APIsCustomize.get("/import/view", { headers: { "Content-Type": "application/json" } });
const fetchListOrderById = async (id) => await APIsCustomize.get(`/order/view/${id}`, { headers: { "Content-Type": "application/json" } });
const updateDelivery = async (delivery) => await APIsCustomize.put("/order/update/delivery", delivery, { headers: { "Content-Type": "application/json" } });
const updatePayment = async (payment) => await APIsCustomize.put("/order/update/payment", payment, { headers: { "Content-Type": "application/json" } });
const deleteOrder = async (id) => await APIsCustomize.delete(`/order/delete?id=${id}`);
//InventoryImport

const addImport = async (inventImport) => await APIsCustomize.post("/import/add", inventImport, { headers: { "Content-Type": "application/json" } });
const viewImport = async (filter) => {
  let params = { ...filter };
  if (params.code === "") {
    params.code = null;
  }
  return await APIsCustomize.get("/import/filter", { params: params, headers: { "Content-Type": "application/json" } });
};
const updateImport = async (inventImport) => await APIsCustomize.put("/import/update", inventImport, { headers: { "Content-Type": "application/json" } });
const deleteImport = async (id) => await APIsCustomize.delete(`/import/delete?id=${id}`, { headers: { "Content-Type": "application/json" } });
export { createNewUser, handleListUser,preCheckout, handleUpdate, handleDeleteUser, handleCategories, handleListSubCate, addNewProduct, fetchListProduct, getProductByAdvFilter, getFilterData, getNewProduct, getAllProducts, getRelatedProducts, getAllOrder, updateProduct, deleteProduct, AddNewVariant, GetListVariant, deleteVariant, UpdateVariantItem, fetchProductById, addNewPromotion, addBrand, updateBrand, deleteBrand, viewBrand, fetchListPromotion, updatePromotion, fetchListPromotionByFilter, deletePromotion, fetchListOrder, fetchListOrderById, updateDelivery, updatePayment, addImport, viewImport, updateImport, deleteImport, deleteOrder, getAllImport };
