import Notification from "./Notification";
import QuickCategory from "./QuickCategory";
import BestDeal from "./BestDeal";
import BestSeller from "./BestSeller";
import NewProduct from "./NewProduct";
import Promotion from "./Promotion";
import { getMainPage } from "../../services/UserSevice";
import { AddToCart } from "../../services/UserSevice";
import { Bounce, ToastContainer, toast } from "react-toastify";
import { useState, useEffect } from "react";
export const Home = () => {
  const [Product, setProduct] = useState([]);
  const fetchListProduct = async () => {
    try {
      const res = await getMainPage();
      setProduct(Array.isArray(res?.data) ? res.data : []);
    } catch (error) {
      console.error("Failed to fetch products:", error);
      setProduct([]);
    }
  };
  const [userData, setUserData] = useState();
  useEffect(() => {
    fetchListProduct();
    handleUser();
  }, []);
  const flatVariant = Product.flatMap((product) =>
    (Array.isArray(product?.productVariant) ? product.productVariant : []).map(
      (variant) => ({
        ...variant,
        productName: product.productName,
        brand: product.brand,
        subCategory: product.subCategory,
        productId: product.productId,
        image: product.image,
        status: product.status,
        Active: product.isActive,
        category: product.category,
      }),
    ),
  );
  const handleAddToCart = async (variantId, productId) => {
    try {
      const info = {
        userId: userData.id,
        variantId: variantId,
        productId: productId,
        quantity: 1,
      };
      await AddToCart(info);
      toast.success("Thêm Vào Giỏ Hàng Thành Công");
    } catch (e) {
      toast.error("Tạm thời đã tới giới hạn số lượng sản phẩm");
      throw e;
    }
  };
  const handleUser = () => {
    const data = localStorage.getItem("user");
    setUserData(JSON.parse(data));
  };
  return (
    <>
      <Notification />
      <Promotion User={userData} />
      <QuickCategory />
      <BestDeal product={flatVariant} handleAddToCart={handleAddToCart} />
      <div
        style={{ display: "flex", justifyContent: "center", height: "350px" }}
      >
        <img
          src="https://res.cloudinary.com/donwvgcah/image/upload/v1775059006/photo_2026-04-01_22-56-29_opt64l.jpg"
          alt=""
        />
      </div>

      <BestSeller products={flatVariant} handleAddToCart={handleAddToCart} />
      <div
        style={{ display: "flex", justifyContent: "center", height: "350px" }}
      >
        <img
          src="https://res.cloudinary.com/donwvgcah/image/upload/v1775058416/944x300-20251009065907_oo5omj.png"
          alt=""
        />
      </div>
      <NewProduct
        flatVariant={flatVariant}
        user={userData}
        handleAddToCart={handleAddToCart}
      />
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        transition={Bounce}
      />
    </>
  );
};
