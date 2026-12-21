import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import navbarData from "../../content/site/navigation.json";
import themeData from "../../content/site/theme.json";
import settingsData from "../../content/site/settings.json";
import "./Navbar.css";

interface NavItem {
  label: string;
  page: string;
  url: string;
  tooltip?: string;
  style?: "link" | "cta";
}

const getHref = (item: NavItem) => {
  if (item.url) return item.url;
  if (item.page === "home") return "/";
  if (item.page === "booking") return "/book";
  return `/${item.page}`;
};

const FADE_DISTANCE = 260;

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const { pathname } = useLocation();

  const navTheme = (themeData.navbar ?? {}) as {
    height?: string;
    maxWidth?: string;
    linkPaddingX?: string;
    linkPaddingY?: string;
    scrollBehavior?: "fade-solid" | "always-solid" | "glass";
  };

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (navTheme.scrollBehavior === "always-solid") {
      setScrollProgress(1);
      return;
    }

    const handleScroll = () => {
      const raw = Math.min(1, Math.max(0, window.scrollY / FADE_DISTANCE));
      const eased = 1 - Math.pow(1 - raw, 3);
      setScrollProgress(eased);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname, navTheme.scrollBehavior]);

  const { brand, links } = navbarData as {
    brand: { monogram: string; title: string; subtitle: string };
    links: NavItem[];
  };
  const { logo, siteName } = settingsData as {
    logo?: string;
    siteName?: string;
  };

  const effectiveProgress = menuOpen ? 1 : scrollProgress;

  const cssVars = {
    "--scf-nav-height": navTheme.height ?? "76px",
    "--scf-nav-max-width": navTheme.maxWidth ?? "1280px",
    "--scf-link-px": navTheme.linkPaddingX ?? "1.05rem",
    "--scf-link-py": navTheme.linkPaddingY ?? "0.65rem",
    "--scf-nav-progress": effectiveProgress.toFixed(3),
    backdropFilter:
      navTheme.scrollBehavior === "glass" && effectiveProgress > 0.05
        ? `blur(${Math.round(effectiveProgress * 12)}px)`
        : undefined,
  } as React.CSSProperties;

  return (
    <header
      className={`scf-header ${effectiveProgress > 0.05 ? "is-scrolled" : ""}`}
      style={cssVars}
    >
      <div className="scf-nav-inner">
        <NavLink
          to="/"
          className="scf-brand"
          aria-label={`${brand.title} ${brand.subtitle} Home`}
        >
          {logo ? (
            <img
              src={logo}
              alt={siteName || brand.title}
              className="scf-brand-logo"
            />
          ) : (
            <span className="scf-monogram">{brand.monogram}</span>
          )}
          <span className="scf-brand-divider" aria-hidden="true" />
          <span className="scf-brand-text">
            <span className="scf-brand-title">{brand.title}</span>
            <span className="scf-brand-sub">{brand.subtitle}</span>
          </span>
        </NavLink>

        <button
          type="button"
          className={`scf-menu-toggle ${menuOpen ? "is-open" : ""}`}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="scf-main-nav"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span className="scf-hamburger-line" />
          <span className="scf-hamburger-line" />
          <span className="scf-hamburger-line" />
        </button>

        <nav
          id="scf-main-nav"
          className={`scf-nav ${menuOpen ? "is-open" : ""}`}
          aria-label="Main navigation"
        >
          <ul className="scf-nav-list">
            {links.map((item) => {
              const isCta = item.style === "cta";
              const href = getHref(item);
              const isExternal = /^https?:\/\//.test(href);
              const tooltip = item.tooltip?.trim() || undefined;

              if (isExternal) {
                return (
                  <li key={item.label} className={isCta ? "scf-cta-item" : ""}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      title={tooltip}
                      className={isCta ? "scf-cta-btn" : "scf-link"}
                      onClick={() => setMenuOpen(false)}
                    >
                      <span className={isCta ? "scf-cta-label" : "scf-link-label"}>
                        {item.label}
                      </span>
                    </a>
                  </li>
                );
              }

              return (
                <li
                  key={item.page || item.label}
                  className={isCta ? "scf-cta-item" : ""}
                >
                  <NavLink
                    to={href}
                    end={item.page === "home"}
                    title={tooltip}
                    className={({ isActive }) =>
                      isCta
                        ? `scf-cta-btn ${isActive ? "is-active" : ""}`
                        : `scf-link ${isActive ? "is-active" : ""}`
                    }
                    onClick={() => setMenuOpen(false)}
                  >
                    <span className={isCta ? "scf-cta-label" : "scf-link-label"}>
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