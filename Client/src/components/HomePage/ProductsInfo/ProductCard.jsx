import { Button } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { AddToCart } from "../../../services/UserSevice";

const ProductCard = ({
  products = [],
  onSortChange,
  sortBy = "recommended",
}) => {
  const navigate = useNavigate();

  const calSavePrice = (price, salePrice) => {
    if (price <= 0) return 0;

    return Math.round(((price - salePrice) / price) * 100);
  };

  const formatCurrency = (value) =>
    Number(value).toLocaleString("vi-VN", {
      style: "currency",
      currency: "VND",
    });

  const handleAddToCart = async (e, variantId, productId) => {
    e.preventDefault();
    e.stopPropagation();

    const user = JSON.parse(localStorage.getItem("user"));

    if (!user) {
      navigate("/authenticate");
      return;
    }

    try {
      const info = {
        userId: user.id,
        variantId,
        productId,
        quantity: 1,
      };

      await AddToCart(info);

      toast.success("Thêm Vào Giỏ Hàng Thành Công");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Không thể thêm sản phẩm vào giỏ hàng",
      );
    }
  };

  const sortedProducts = onSortChange
    ? onSortChange(products, sortBy)
    : products;

  return (
    <>
      <div className="product-grid">
        {sortedProducts.length > 0 ? (
          sortedProducts.map((item) => (
            <Link
              to={`product/${item.productId}?${new URLSearchParams({
                variant: item.calUnit,
              }).toString()}`}
              className="product-card-detail"
              key={item.id}
            >
              {item.stock >= 0 && (
                <div
                  className={`product-card-detail__badge ${
                    item.stock > 10
                      ? "product-card-detail__badge--high-stock"
                      : ""
                  } ${
                    item.stock === 0
                      ? "product-card-detail__badge--out-stock"
                      : ""
                  }`}
                >
                  {item.stock > 10 && "Còn Hàng"}

                  {item.stock === 0 && "Hết Hàng"}

                  {item.stock > 0 && item.stock <= 10 && "Sắp Hết Hàng"}
                </div>
              )}

              <div className="product-card-detail__image-container">
                <img
                  src={item.image || "/placeholder.svg?height=200&width=200"}
                  alt={item.productName}
                  className="product-card-detail__image"
                />
              </div>

              <div className="product-card-detail__info">
                <h3 className="product-card-detail__name">
                  {item.productName}
                </h3>

                <div className="product-card-detail__tags">
                  <span className="product-card-detail__tag">
                    {item.subCategory}
                  </span>

                  <span className="product-card-detail__tag">{item.brand}</span>

                  <span className="product-card-detail__tag">
                    {item.calUnit}
                  </span>
                </div>

                {item.salePrice > 0 ? (
                  <div className="product-card-detail__pricing">
                    <span className="product-card-detail__current-price">
                      {formatCurrency(item.salePrice)}
                    </span>

                    <span className="product-card-detail__original-price">
                      {formatCurrency(item.price)}
                    </span>

                    <div>
                      <span className="product-card__discount">
                        Save {calSavePrice(item.price, item.salePrice)}%
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="product-card-detail__pricing">
                    <span className="product-card-detail__current-price">
                      {formatCurrency(item.price)}
                    </span>
                  </div>
                )}

                <div className="Card-ButtonGroup">
                  <Button
                    className="Card-Button"
                    onClick={(e) => handleAddToCart(e, item.id, item.productId)}
                    disabled={item.stock <= 0}
                  >
                    {item.stock <= 0 ? "Hết Hàng" : "Thêm vào giỏ hàng"}
                  </Button>
                </div>
              </div>
            </Link>
          ))
        ) : (
          <div>Không có sản phẩm nào</div>
        )}
      </div>

      <div className="pagination-container" />
    </>
  );
};

export default ProductCard;
