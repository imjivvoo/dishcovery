import { useState } from "react";
import { NavLink } from "react-router-dom";
import { Menu, X, ChefHat } from "lucide-react";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="site-header">
      <div className="container nav-inner">
        <NavLink to="/" className="brand" onClick={close}>
          <ChefHat size={22} aria-hidden="true" /> Recipe Book
        </NavLink>
        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="main-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav
          id="main-nav"
          className={`nav ${open ? "nav--open" : ""}`}
          aria-label="Main navigation"
        >
          <NavLink to="/" end onClick={close}>
            Home
          </NavLink>
          <NavLink to="/recipes/new" onClick={close}>
            Add Recipe
          </NavLink>
          <NavLink to="/favorites" onClick={close}>
            Favorites
          </NavLink>
          <NavLink to="/about" onClick={close}>
            About
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
