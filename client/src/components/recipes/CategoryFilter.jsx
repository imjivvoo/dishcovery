import { CATEGORIES } from "../../utils/constants";

export default function CategoryFilter({ value, onChange }) {
  return (
    <div className="chips" role="group" aria-label="Filter by category">
      {["All", ...CATEGORIES].map((c) => (
        <button
          key={c}
          type="button"
          className={`chip ${value === c ? "chip--active" : ""}`}
          aria-pressed={value === c}
          onClick={() => onChange(c)}
        >
          {c}
        </button>
      ))}
    </div>
  );
}
