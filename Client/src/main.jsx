import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
  createBrowserRouter,
  createRoutesFromElements,
  RouterProvider,
  Route,
  Outlet,
} from "react-router-dom";

import "./index.css";
import "bootstrap/dist/css/bootstrap.min.css";

import App from "./App.jsx";
import Authentication from "./components/auth/Authentication.jsx";
import { NotFound } from "./components/common/NotFound.jsx";
import { Home } from "./components/HomePage/Home.jsx";
import { AdminPage } from "./components/admin/AdminPage.jsx";
import { AdminManageUser } from "./components/admin/ManageUser.jsx";
import { ManageProduct } from "./components/admin/ManageProduct.jsx";
import MainPage from "./components/admin/MainPage.jsx";
import ProductPage from "./components/HomePage/ProductDetail/ProductPage.jsx";
import ProductInfo from "./components/HomePage/ProductsInfo/ProductInfo.jsx";
import Cart from "./components/HomePage/Cart.jsx";
import ManagePromotion from "./components/admin/ManagePromotion.jsx";
import { ManageBrand } from "./components/admin/ManageBrand.jsx";
import Checkout from "./components/HomePage/Checkout.jsx";
import Thankyou from "./components/HomePage/Thankyou.jsx";
import ScrollPage from "./components/common/ScrollPage.jsx";
import ManageOrder from "./components/admin/ManageOrder.jsx";
import ManageImport from "./components/admin/ManageImport.jsx";
import UserProfile from "./components/HomePage/UserProfile.jsx";
import RePassword from "./components/auth/RePassword.jsx";
import LoadingAnimation from "./components/common/LoadingAnimation.jsx";

import { productLoader } from "./components/HomePage/ProductsInfo/ProductLoader.js";

const RootLayout = () => (
  <>
    <ScrollPage />
    <Outlet />
  </>
);

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route element={<RootLayout />}>
      <Route path="/" element={<App />}>
        <Route index element={<Home />} />

        <Route
          path="/products"
          element={<ProductInfo />}
          loader={productLoader}
        />

        <Route path="/products/product/:productId" element={<ProductPage />} />

        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/ordercheck" element={<Thankyou />} />
      </Route>

      <Route path="/authenticate" element={<Authentication />} />

      <Route path="/userprofile" element={<UserProfile />} />

      <Route path="/re-password" element={<RePassword />} />

      <Route path="/admin" element={<AdminPage />}>
        <Route index element={<MainPage />} />

        <Route path="manage-user" element={<AdminManageUser />} />

        <Route path="manage-stock" element={<ManageProduct />} />

        <Route path="manage-brand" element={<ManageBrand />} />

        <Route path="manage-order" element={<ManageOrder />} />

        <Route path="manage-promotion" element={<ManagePromotion />} />

        <Route path="manage-import" element={<ManageImport />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Route>,
  ),
);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={router} fallbackElement={<LoadingAnimation />} />
  </StrictMode>,
);
