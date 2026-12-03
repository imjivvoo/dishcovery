import { Search } from "lucide-react";

export default function SearchBar({ value, onChange }) {
  return (
    <div className="search">
      <label htmlFor="search" className="sr-only">
        Search recipes
      </label>
      <Search size={18} aria-hidden="true" />
      <input
        id="search"
        type="search"
        placeholder="Search by name or ingredient..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
