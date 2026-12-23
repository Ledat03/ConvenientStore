import "../../assets/scss/paginate.scss";

const Pageable = ({ total, pageChange, currentPage }) => {
  const pageSize = 8;

  const totalPages = Math.ceil(total / pageSize);

  const getPrevious = () => {
    if (currentPage <= 0) return;

    pageChange((prev) => ({
      ...prev,
      page: currentPage - 1,
    }));
  };

  const getNext = () => {
    if (currentPage >= totalPages - 1) return;

    pageChange((prev) => ({
      ...prev,
      page: currentPage + 1,
    }));
  };

  const getSelectPage = (index) => {
    if (index === currentPage || index < 0 || index >= totalPages) {
      return;
    }

    pageChange((prev) => ({
      ...prev,
      page: index,
    }));
  };

  if (totalPages <= 1) return null;

  return (
    <div className="paginate">
      {currentPage > 0 && (
        <button className="paginate_button" onClick={getPrevious}>
          Previous
        </button>
      )}

      {Array.from({ length: totalPages }, (_, index) => (
        <button
          key={index}
          className={`paginate_button ${currentPage === index ? "active" : ""}`}
          onClick={() => getSelectPage(index)}
          aria-current={currentPage === index ? "page" : undefined}
        >
          {index + 1}
        </button>
      ))}

      {currentPage < totalPages - 1 && (
        <button className="paginate_button" onClick={getNext}>
          Next
        </button>
      )}
    </div>
  );
};

export default Pageable;
