"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useSyncExternalStore } from "react";
import { User, Menu, X, Truck } from "lucide-react";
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
  const isLoggedIn = useSyncExternalStore(
    subscribeAuth,
    getAuthSnapshot,
    getServerAuthSnapshot
  );

  // Re-sync auth UI on client-side route transitions (e.g. router.push("/") after login)
  useEffect(() => {
    window.dispatchEvent(new Event("auth-change"));
  }, [pathname]);

  // Close menu on resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) setIsMenuOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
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
            <img src="/logo.png" alt="Punyam Store" />
          </Link>
        </div>

        <nav className={`${styles.nav} ${isMenuOpen ? styles.navOpen : ''}`}>
          <ul>
            <li><Link href="/" onClick={() => setIsMenuOpen(false)}>Home</Link></li>
            <li><Link href="/about" onClick={() => setIsMenuOpen(false)}>About</Link></li>
            <li><Link href="/services" onClick={() => setIsMenuOpen(false)}>Services</Link></li>
            <li><Link href="/products" onClick={() => setIsMenuOpen(false)}>Products</Link></li>
            
            <li className={styles.dropdown}>
              <span className={styles.dropdownToggle}>Astrology ▾</span>
              <ul className={styles.dropdownMenu}>
                <li><Link href="/astrology/instant-report" onClick={() => setIsMenuOpen(false)}>Instant Astro Report</Link></li>
                <li><Link href="/consultation" onClick={() => setIsMenuOpen(false)}>Book Consultation</Link></li>
                {isLoggedIn && (
                  <li><Link href="/dashboard" onClick={() => setIsMenuOpen(false)}>My Dashboard</Link></li>
                )}
              </ul>
            </li>
            
            <li><Link href="/contact" onClick={() => setIsMenuOpen(false)}>Contact</Link></li>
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
            className={styles.menuToggle} 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle Menu"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
    </header>
    </>
  );
}
