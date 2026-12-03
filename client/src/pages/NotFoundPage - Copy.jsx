import { Link } from "react-router-dom";
import EmptyState from "../components/ui/EmptyState";

export default function NotFoundPage() {
  return (
    <EmptyState title="404 - Page not found" text="This page does not exist.">
      <Link to="/" className="btn">
        Go home
      </Link>
    </EmptyState>
  );
}
