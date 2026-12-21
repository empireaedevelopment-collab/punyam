import Link from "next/link";
import { Phone, Mail, MapPin } from "lucide-react";
import { FaInstagram, FaYoutube, FaFacebook, FaWhatsapp, FaTelegram } from "react-icons/fa";
import styles from "./components.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.footerTop}>
          <div className={styles.footerBrand}>
            <Link href="/" className={styles.footerLogoLink}>
              <img src="/logoo-cropped.png" alt="Punyam Store" width={728} height={276} />
            </Link>
            <p>Your trusted companion on the path of spirituality, culture and wisdom.</p>
          </div>
          <div className={styles.footerLinks}>
            <h4>QUICK LINKS</h4>
            <ul>
              <li><Link href="/shop">Shop</Link></li>
              <li><Link href="/astrology">Astrology</Link></li>
              <li><Link href="/astrology/instant-report">Instant Report</Link></li>
              <li><Link href="/consultation">Consultation</Link></li>
              <li><Link href="/cart">Cart</Link></li>
              <li><Link href="/dashboard">My Dashboard</Link></li>
            </ul>
          </div>
          <div className={styles.footerLinks}>
            <h4>EXPLORE &amp; CARE</h4>
            <ul>
              <li><Link href="/about">About Us</Link></li>
              <li><Link href="/services">Services</Link></li>
              <li><Link href="/community">Community</Link></li>
              <li><Link href="/policies">Policies</Link></li>
              <li><Link href="/contact">Contact Us</Link></li>
            </ul>
          </div>
          <div className={styles.footerContact}>
            <h4>CONTACT US</h4>
            <p><Phone size={14} color="var(--primary-color)" aria-hidden="true" /> +91 999 999 9999</p>
            <p><Mail size={14} color="var(--primary-color)" aria-hidden="true" /> support@punyam.store</p>
            <p><MapPin size={14} color="var(--primary-color)" aria-hidden="true" /> Kerala, India</p>
            <div className={styles.footerSocial}>
              <Link href="/community" aria-label="Instagram"><FaInstagram size={16} aria-hidden="true" /></Link>
              <Link href="/community" aria-label="YouTube"><FaYoutube size={16} aria-hidden="true" /></Link>
              <Link href="/community" aria-label="Facebook"><FaFacebook size={16} aria-hidden="true" /></Link>
              <Link href="/community" aria-label="WhatsApp"><FaWhatsapp size={16} aria-hidden="true" /></Link>
              <Link href="/community" aria-label="Telegram"><FaTelegram size={16} aria-hidden="true" /></Link>
            </div>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <p>© 2026 empireae. All Rights Reserved.</p>
          <p>Crafted for a Spiritual World</p>
        </div>
      </div>
    </footer>
  );
}
