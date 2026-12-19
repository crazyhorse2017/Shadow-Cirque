// ... existing code ...
import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import navbarData from "../../content/site/navigation.json";
import themeData from "../../content/site/theme.json";
import settingsData from "../../content/site/settings.json";
import "./Navbar.css";

interface NavItem {
// ... existing code ...
  const { brand, links } = navbarData as {
    brand: { monogram: string; title: string; subtitle: string };
    links: NavItem[];
  };
  const { logo, siteName } = settingsData as {
    logo?: string;
    siteName?: string;
  };

  const navTheme = themeData.navbar ?? {};
// ... existing code ...
      <div className="scf-nav-inner">
        <NavLink to="/" className="scf-brand" aria-label={`${brand.title} ${brand.subtitle} Home`}>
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
// ... existing code ...
