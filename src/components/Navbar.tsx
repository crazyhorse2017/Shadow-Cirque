import { NavLink } from "react-router-dom";
import navbarData from "../../content/site/navigation.json";
import themeData from "../../content/site/theme.json";
import "./Navbar.css";

interface NavItem {
  label: string;
  page: string;
  url: string;
  style?: "link" | "cta";
}

const getHref = (item: NavItem) => {
  if (item.url) return item.url;
  if (item.page === "home") return "/";
  if (item.page === "booking") return "/book";
  return `/${item.page}`;
};

export default function Navbar() {
  const { brand, links } = navbarData as {
    brand: { monogram: string; title: string; subtitle: string };
    links: NavItem[];
  };

  // Pull editable navbar spacing from theme.json as CSS custom properties
  const navTheme = themeData.navbar ?? {};
  const cssVars = {
    "--scf-nav-height": navTheme.height ?? "76px",
    "--scf-nav-max-width": navTheme.maxWidth ?? "1280px",
    "--scf-link-px": navTheme.linkPaddingX ?? "1.05rem",
    "--scf-link-py": navTheme.linkPaddingY ?? "0.65rem",
  } as React.CSSProperties;

  return (
    <header className="scf-header" style={cssVars}>
      <div className="scf-nav-inner">
        <NavLink to="/" className="scf-brand" aria-label={`${brand.title} ${brand.subtitle} Home`}>
          <span className="scf-monogram">{brand.monogram}</span>
          <span className="scf-brand-divider" aria-hidden="true" />
          <span className="scf-brand-text">
            <span className="scf-brand-title">{brand.title}</span>
            <span className="scf-brand-sub">{brand.subtitle}</span>
          </span>
        </NavLink>

        <nav className="scf-nav" aria-label="Main navigation">
          <ul className="scf-nav-list">
            {links.map((item) => {
              const isCta = item.style === "cta";
              const href = getHref(item);
              const isExternal = /^https?:\/\//.test(href);
              const navKey = (item.page || item.label).toLowerCase();

              if (isExternal) {
                return (
                  <li key={item.label} className={isCta ? "scf-booking-item" : ""}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      data-nav={navKey}
                      className={isCta ? "scf-booking-btn" : "scf-link"}
                    >
                      <span className={isCta ? "scf-booking-label" : "scf-link-label"}>
                        {item.label}
                      </span>
                    </a>
                  </li>
                );
              }

              return (
                <li key={item.page || item.label} className={isCta ? "scf-booking-item" : ""}>
                  <NavLink
                    to={href}
                    end={item.page === "home"}
                    data-nav={navKey}
                    className={({ isActive }) =>
                      isCta
                        ? `scf-booking-btn ${isActive ? "is-active" : ""}`
                        : `scf-link ${isActive ? "is-active" : ""}`
                    }
                  >
                    <span className={isCta ? "scf-booking-label" : "scf-link-label"}>
                      {item.label}
                    </span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
