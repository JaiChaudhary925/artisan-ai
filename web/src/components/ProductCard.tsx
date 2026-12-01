import { Link } from "react-router-dom";
import type { Product } from "../types";
import StatusBadge from "./StatusBadge";

export default function ProductCard({ p }: { p: Product }) {
  return (
    <Link to={`/products/${p.productId}`} className="card product-card">
      <img className="thumb" src={p.imageUrl} alt={p.name} loading="lazy" />
      <div className="card-body">
        <StatusBadge status={p.status} />
        <h3>{p.name}</h3>
        <span className="category">{p.category}</span>
      </div>
    </Link>
  );
}
