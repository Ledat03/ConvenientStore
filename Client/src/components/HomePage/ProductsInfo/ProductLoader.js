import { getProductByAdvFilter, getFilterData } from "../../../services/GetAPI";

export const productLoader = async ({ request }) => {
  const url = new URL(request.url);
  const params = url.searchParams;

  const filters = {
    category: params.get("category"),
    subCate: params.get("sub-category"),
    name: params.get("search"),
    promotion: params.get("promotion"),
    unit: params.getAll("unit"),
    subCategory: params.getAll("subCategory"),
    brand: params.getAll("brand"),
    priceRange: [
      params.has("minPrice") ? Number(params.get("minPrice")) : "",
      params.has("maxPrice") ? Number(params.get("maxPrice")) : "",
    ],
    page: Math.max(0, Number(params.get("page")) || 0),
  };

  const [res, filterData] = await Promise.all([
    getProductByAdvFilter({
      ...filters,
      priceRange: [...filters.priceRange],
    }),
    getFilterData(filters),
  ]);

  return {
    filters,

    Product: {
      data: res.data.data,
      total: res.data.totalItems,
    },

    FilterData: {
      unit: filterData.data.unit,
      subCategory: filterData.data.subCategory,
      brand: filterData.data.brand,
    },
  };
};
