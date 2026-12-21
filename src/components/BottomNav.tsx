"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ShoppingBag, Sun, User } from "lucide-react";
import "./BottomNav.css";

export default function BottomNav() {
  const pathname = usePathname();

  const navItems = [
    { name: "Home", href: "/", icon: Home, match: (p: string) => p === "/" },
    { name: "Store", href: "/shop", icon: ShoppingBag, match: (p: string) => p === "/shop" || p.startsWith("/products") || p === "/cart" || p === "/checkout" },
    { name: "Astrology", href: "/astrology", icon: Sun, match: (p: string) => p.startsWith("/astrology") || p === "/consultation" || p === "/services" },
    { name: "Profile", href: "/dashboard", icon: User, match: (p: string) => p === "/dashboard" || p === "/login" },
  ];

  return (
    <div className="bottom-nav-container">
      <nav className="bottom-nav" aria-label="Mobile bottom navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.match(pathname);
          return (
            <Link 
              key={item.name} 
              href={item.href}
              className={`bottom-nav-item ${isActive ? "active" : ""}`}
            >
              <Icon size={24} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
