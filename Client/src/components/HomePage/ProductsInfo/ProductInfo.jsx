import SearchHeader from "./SearchHeader";
import ProductCard from "./ProductCard";
import FilterProducts from "./FilterProducts";
import "../../../assets/scss/productsinfo/productsinfo.scss";

import { useState } from "react";

import {
  useLoaderData,
  useNavigation,
  useLocation,
  useSearchParams,
} from "react-router-dom";

import PromotionFilter from "./PromotionFilter";
import logo from "../../../assets/No-product.jpg";
import Pageable from "../../common/Pageable";

const ProductInfo = () => {
  const { Product, FilterData, filters: appliedFilters } = useLoaderData();

  const navigation = useNavigation();
  const location = useLocation();

  const [, setSearchParams] = useSearchParams();

  const [draft, setDraft] = useState(null);

  const User = JSON.parse(localStorage.getItem("user"));

  const loading = navigation.state === "loading";

  const filters = draft?.key === location.key ? draft.value : appliedFilters;

  const setFilters = (updater) => {
    setDraft((prev) => {
      const currentFilters =
        prev?.key === location.key ? prev.value : appliedFilters;

      return {
        key: location.key,
        value:
          typeof updater === "function" ? updater(currentFilters) : updater,
      };
    });
  };

  const applyFilters = (nextFilters) => {
    const params = new URLSearchParams();

    if (nextFilters.category) {
      params.set("category", nextFilters.category);
    }

    if (nextFilters.subCate) {
      params.set("sub-category", nextFilters.subCate);
    }

    if (nextFilters.name) {
      params.set("search", nextFilters.name);
    }

    if (nextFilters.promotion) {
      params.set("promotion", nextFilters.promotion);
    }

    nextFilters.unit?.forEach((value) => {
      params.append("unit", value);
    });

    nextFilters.subCategory?.forEach((value) => {
      params.append("subCategory", value);
    });

    nextFilters.brand?.forEach((value) => {
      params.append("brand", value);
    });

    const minPrice = nextFilters.priceRange?.[0];
    const maxPrice = nextFilters.priceRange?.[1];

    if (minPrice !== "" && minPrice !== undefined && minPrice !== null) {
      params.set("minPrice", String(minPrice));
    }

    if (maxPrice !== "" && maxPrice !== undefined && maxPrice !== null) {
      params.set("maxPrice", String(maxPrice));
    }

    params.set("page", String(nextFilters.page ?? 0));

    setSearchParams(params, {
      preventScrollReset: true,
    });
  };

  const fetchByFilter = (filter) => {
    const nextFilters = {
      ...filter,
      page: 0,
    };

    setFilters(nextFilters);
    applyFilters(nextFilters);
  };

  const handleFilterChange = (filterType, value) => {
    setFilters((prev) => ({
      ...prev,
      [filterType]: value,
    }));
  };

  const handlePriceChange = (index, value) => {
    setFilters((prev) => {
      const newRange = [...prev.priceRange];

      newRange[Number(index)] = value === "" ? "" : Number(value);

      return {
        ...prev,
        priceRange: newRange,
      };
    });
  };

  const handlePageChange = (updater) => {
    const nextFilters =
      typeof updater === "function" ? updater(appliedFilters) : updater;

    applyFilters(nextFilters);
  };

  const onSortChange = (products, sortBy) => {
    const sortProduct = [...products];

    const getPrice = (product) =>
      product.salePrice > 0 ? product.salePrice : product.price;

    switch (sortBy) {
      case "price-low":
        return sortProduct.sort((a, b) => getPrice(a) - getPrice(b));

      case "price-high":
        return sortProduct.sort((a, b) => getPrice(b) - getPrice(a));

      case "recommended":
      default:
        return sortProduct;
    }
  };

  return (
    <div className="products-app">
      <div className="products-container">
        <SearchHeader
          product={Product.data}
          category={appliedFilters.category}
          subCate={appliedFilters.subCate}
        />

        <PromotionFilter
          category={appliedFilters.category}
          flatVariant={Product.data}
          promotion
          User={User}
        />

        <div className="products-main-content">
          <FilterProducts
            filterData={FilterData}
            filters={filters}
            onFilterChange={handleFilterChange}
            onValueChange={handlePriceChange}
            subCate={filters.subCate}
            fetchByFilter={fetchByFilter}
            setFilters={setFilters}
          />

          <div
            className="product-table"
            aria-busy={loading}
            style={{
              opacity: loading ? 0.5 : 1,
              pointerEvents: loading ? "none" : "auto",
              transition: "opacity 0.2s ease",
            }}
          >
            {loading && <div role="status">Đang tải sản phẩm...</div>}

            {Product.data.length > 0 ? (
              <ProductCard
                Loading={loading}
                products={Product.data}
                filters={appliedFilters}
                onSortChange={onSortChange}
                sortBy="recommended"
              />
            ) : (
              <div className="No-product">
                <div className="notice">
                  <img src={logo} alt="" />

                  <h2>Hiện tại không có sản phẩm bạn mong muốn</h2>

                  <br />

                  <h5>Bạn hãy thử chọn lựa các sản phẩm khác trong cửa hàng</h5>
                </div>
              </div>
            )}
          </div>
        </div>

        {Product.total > 0 && (
          <div className="product-paginate">
            <Pageable
              total={Product.total}
              currentPage={appliedFilters.page}
              pageChange={handlePageChange}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductInfo;
