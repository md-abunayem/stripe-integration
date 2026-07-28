import { useState } from "react";

import ProductCard from "./components/ProductCard";

function App() {
  const [product, setProduct] = useState({
    name: "Lenovo IdeaPad",
    price: 700,
    productBy: "Lenovo",
  });

  return (
    <>
      <ProductCard></ProductCard>
    </>
  );
}

export default App;
