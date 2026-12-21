"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useSyncExternalStore } from "react";
import { User, Menu, X, Truck, ChevronDown } from "lucide-react";
import CartIcon from "./CartIcon";
import { useCart } from "../context/CartContext";
import styles from "./components.module.css";

function getAuthSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("user_id");
  const hasToken = Boolean(token && token !== "undefined" && token !== "null");
  const hasUserId = Boolean(userId && userId !== "undefined" && userId !== "null");
  return hasToken || hasUserId;
}

function getServerAuthSnapshot(): boolean {
  return false;
}

function subscribeAuth(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", onStoreChange);
  window.addEventListener("auth-change", onStoreChange);
  window.addEventListener("focus", onStoreChange);
  document.addEventListener("visibilitychange", onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("auth-change", onStoreChange);
    window.removeEventListener("focus", onStoreChange);
    document.removeEventListener("visibilitychange", onStoreChange);
  };
}

export default function Header() {
  const pathname = usePathname();
  const { clearActiveCartOnLogout } = useCart();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAstrologyOpen, setIsAstrologyOpen] = useState(false);
  const isLoggedIn = useSyncExternalStore(
    subscribeAuth,
    getAuthSnapshot,
    getServerAuthSnapshot
  );

  const closeMenu = () => {
    setIsMenuOpen(false);
    setIsAstrologyOpen(false);
  };

  // Re-sync auth UI on client-side route transitions
  useEffect(() => {
    window.dispatchEvent(new Event("auth-change"));
  }, [pathname]);

  // Close menu on resize to desktop or Escape key
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setIsMenuOpen(false);
        setIsAstrologyOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMenuOpen(false);
        setIsAstrologyOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <>
      <div
        className={styles.marqueeBar}
        role="region"
        aria-label="Store announcements"
        data-html2canvas-ignore="true"
      >
        <div className={styles.marqueeTrack}>
          <div className={styles.marqueeGroup}>
            <span className={styles.marqueeItem}><Truck size={13} strokeWidth={2.2} aria-hidden="true" /> Free Shipping Over ₹499</span>
            <span aria-hidden="true">•</span>
            <span className={styles.marqueeItem}>Authentic Spiritual Products</span>
            <span aria-hidden="true">•</span>
            <span className={styles.marqueeItem}><Truck size={13} strokeWidth={2.2} aria-hidden="true" /> Free Shipping Over ₹499</span>
            <span aria-hidden="true">•</span>
            <span className={styles.marqueeItem}>Verified Vedic Astrologers</span>
            <span aria-hidden="true">•</span>
          </div>
          <div className={styles.marqueeGroup} aria-hidden="true">
            <span className={styles.marqueeItem}><Truck size={13} strokeWidth={2.2} /> Free Shipping Over ₹499</span>
            <span>•</span>
            <span className={styles.marqueeItem}>Authentic Spiritual Products</span>
            <span>•</span>
            <span className={styles.marqueeItem}><Truck size={13} strokeWidth={2.2} /> Free Shipping Over ₹499</span>
            <span>•</span>
            <span className={styles.marqueeItem}>Verified Vedic Astrologers</span>
            <span>•</span>
          </div>
        </div>
      </div>

      <header className={styles.header}>
      <div className={`container ${styles.headerContainer}`}>
        <div className={styles.logo}>
          <Link href="/">
            <img src="/logoo-cropped.png" alt="Punyam Store" width={728} height={276} />
          </Link>
        </div>

        <nav
          id="primary-navigation"
          className={`${styles.nav} ${isMenuOpen ? styles.navOpen : ''}`}
          aria-label="Main navigation"
        >
          <ul>
            <li>
              <Link
                href="/"
                className={pathname === "/" ? styles.navActive : undefined}
                onClick={closeMenu}
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                href="/about"
                className={pathname === "/about" ? styles.navActive : undefined}
                onClick={closeMenu}
              >
                About
              </Link>
            </li>
            <li>
              <Link
                href="/services"
                className={pathname === "/services" ? styles.navActive : undefined}
                onClick={closeMenu}
              >
                Services
              </Link>
            </li>
            <li>
              <Link
                href="/products"
                className={pathname.startsWith("/products") || pathname === "/shop" ? styles.navActive : undefined}
                onClick={closeMenu}
              >
                Products
              </Link>
            </li>

            <li className={`${styles.dropdown} ${isAstrologyOpen ? styles.dropdownOpen : ''}`}>
              <button
                type="button"
                className={`${styles.dropdownToggle} ${
                  pathname.startsWith("/astrology") || pathname === "/consultation"
                    ? styles.navActive
                    : ""
                }`}
                aria-expanded={isAstrologyOpen}
                onClick={() => setIsAstrologyOpen((prev) => !prev)}
              >
                <span>Astrology</span>
                <ChevronDown
                  size={15}
                  className={styles.dropdownChevron}
                  aria-hidden="true"
                />
              </button>
              <ul className={styles.dropdownMenu}>
                <li>
                  <Link
                    href="/astrology/instant-report"
                    className={pathname === "/astrology/instant-report" ? styles.navSubActive : undefined}
                    onClick={closeMenu}
                  >
                    Instant Astro Report
                  </Link>
                </li>
                <li>
                  <Link
                    href="/consultation"
                    className={pathname === "/consultation" ? styles.navSubActive : undefined}
                    onClick={closeMenu}
                  >
                    Book Consultation
                  </Link>
                </li>
                <li>
                  <Link
                    href="/astrology"
                    className={pathname === "/astrology" ? styles.navSubActive : undefined}
                    onClick={closeMenu}
                  >
                    Birth Chart &amp; Kundali
                  </Link>
                </li>
                {isLoggedIn && (
                  <li>
                    <Link
                      href="/dashboard"
                      className={pathname === "/dashboard" ? styles.navSubActive : undefined}
                      onClick={closeMenu}
                    >
                      My Dashboard
                    </Link>
                  </li>
                )}
              </ul>
            </li>

            <li>
              <Link
                href="/community"
                className={pathname === "/community" ? styles.navActive : undefined}
                onClick={closeMenu}
              >
                Community
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className={pathname === "/contact" ? styles.navActive : undefined}
                onClick={closeMenu}
              >
                Contact
              </Link>
            </li>
          </ul>
        </nav>

        <div className={styles.actions}>
          <div className={styles.headerIcons}>
            <Link href={isLoggedIn ? "/dashboard" : "/login"} className={styles.desktopOnly} aria-label="Account" style={{ color: 'inherit' }}><User size={20} /></Link>
            <CartIcon />
          </div>
          {isLoggedIn ? (
            <button 
              className={`btn btn-primary ${styles.authBtn}`}
              onClick={() => {
                clearActiveCartOnLogout();
                localStorage.removeItem('token');
                localStorage.removeItem('user_id');
                localStorage.removeItem('user_name');
                localStorage.removeItem('user_email');
                window.dispatchEvent(new Event('auth-change'));
                window.location.href = '/';
              }}
            >
              Logout
            </button>
          ) : (
            <Link href="/login" className={`btn btn-primary ${styles.authBtn}`}>
              <span className={styles.labelLong}>Login / Register</span>
              <span className={styles.labelShort}>Login</span>
            </Link>
          )}
          <button 
            type="button"
            className={`${styles.menuToggle} ${isMenuOpen ? styles.menuToggleOpen : ''}`} 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? "Close Menu" : "Open Menu"}
            aria-expanded={isMenuOpen}
            aria-controls="primary-navigation"
          >
            {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {isMenuOpen && (
        <div
          className={styles.mobileBackdrop}
          onClick={closeMenu}
          aria-hidden="true"
        />
      )}
    </header>
    </>
  );
}
