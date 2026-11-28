import { useParams } from "react-router-dom";
import CatalogView from "../components/product/CatalogView";

export default function Category() {
  const { slug } = useParams();
  return <CatalogView categorySlug={slug} key={slug} />;
}