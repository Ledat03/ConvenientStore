import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const ScrollPage = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    });
  }, [pathname]);

  return null;
};

export default ScrollPage;
