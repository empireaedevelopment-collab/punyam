"use client";
import { useState } from "react";
import { useCart, parseCartPrice, roundCurrency } from "../context/CartContext";
import { useRouter } from "next/navigation";

interface AddToCartButtonProps {
  product: any;
  showPrice?: boolean;
  priceFontSize?: string;
  priceMarginBottom?: string;
  dividerMargin?: string;
  descriptionBeforeControls?: string;
}

export default function AddToCartButton({
  product,
  showPrice = false,
  priceFontSize = "2rem",
  priceMarginBottom = "2rem",
  dividerMargin = "2rem 0",
  descriptionBeforeControls,
}: AddToCartButtonProps) {
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();
  const router = useRouter();

  // Safely parse selling price (supports "₹1,499", "1499", numbers, sale_price, regular_price)
  const numericPrice = parseCartPrice(
    product?.price || product?.sale_price || product?.regular_price || 0
  );
  const totalPrice = roundCurrency(numericPrice * quantity);

  const [isAdded, setIsAdded] = useState(false);

  const handleAddToCart = () => {
    addToCart({
      id: product.id.toString(),
      name: product.title.rendered,
      price: numericPrice,
      image: product.image,
      quantity
    });
    
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const handleBuyNow = () => {
    addToCart({
      id: product.id.toString(),
      name: product.title.rendered,
      price: numericPrice,
      image: product.image,
      quantity
    });
    router.push('/checkout');
  };

  return (
    <>
      {showPrice && (
        <>
          <p style={{ fontSize: priceFontSize, color: "var(--primary-color)", fontWeight: "600", marginBottom: priceMarginBottom }}>
            ₹{totalPrice.toLocaleString()}
          </p>
          <div style={{ width: "100%", height: "1px", backgroundColor: "var(--border-color)", margin: dividerMargin }}></div>
          {descriptionBeforeControls && (
            <p style={{ color: "var(--text-muted)", lineHeight: "1.8", marginBottom: "32px", fontSize: "15px" }}>
              {descriptionBeforeControls}
            </p>
          )}
        </>
      )}

      <div style={{ display: "flex", gap: "16px", alignItems: "center", marginBottom: "40px", flexWrap: "wrap" }}>
        <div style={{ display: "flex", border: "1px solid var(--border-color)", borderRadius: "4px", overflow: "hidden", height: "48px" }}>
          <button
            type="button"
            onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
            style={{ width: "40px", backgroundColor: "#f9f9f9", borderRight: "1px solid var(--border-color)", cursor: "pointer", border: "none", fontSize: "18px" }}
          >-</button>
          <div style={{ width: "50px", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold" }}>{quantity}</div>
          <button
            type="button"
            onClick={() => setQuantity((prev) => prev + 1)}
            style={{ width: "40px", backgroundColor: "#f9f9f9", borderLeft: "1px solid var(--border-color)", cursor: "pointer", border: "none", fontSize: "18px" }}
          >+</button>
        </div>
        
        <button type="button" onClick={handleAddToCart} className="btn btn-outline" style={{ height: "48px", padding: "0 32px", fontSize: "14px", cursor: "pointer", border: "2px solid var(--primary-color)", color: "var(--primary-color)", backgroundColor: "transparent", fontWeight: "bold", borderRadius: "4px", textTransform: "uppercase" }}>
          {isAdded ? "ADDED ✓" : "ADD TO CART"}
        </button>

        <button type="button" onClick={handleBuyNow} className="btn btn-primary" style={{ height: "48px", padding: "0 32px", fontSize: "14px", cursor: "pointer", border: "none", backgroundColor: "var(--primary-color)", color: "white", fontWeight: "bold", borderRadius: "4px", textTransform: "uppercase" }}>
          BUY NOW
        </button>
      </div>
    </>
  );
}
