import { useState } from "react";
import Checkout from "./Checkout";

function ProductCard() {

    const [product] = useState({
        id: "101",
        name: "Lenovo IdeaPad",
        price: 700
    });

    return (

        <div>

            <h1>{product.name}</h1>

            <h2>${product.price}</h2>

            <Checkout product={product} />

        </div>

    );

}

export default ProductCard;