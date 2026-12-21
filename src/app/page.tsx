import Image from "next/image";
import Link from "next/link";
import styles from "./page.module.css";
import { Play, Star, Users, ArrowRight, ArrowUpRight, FileText, Video, Sun } from "lucide-react";
import { FaInstagram, FaYoutube, FaFacebook, FaWhatsapp, FaTelegram } from "react-icons/fa";
import { getProducts } from "../lib/woocommerce";
import HeroSlider from "../components/HeroSlider";

const HOMEPAGE_CATEGORIES = [
  { name: "Pooja Essentials", href: "/shop", image: "/product_2.png" },
  { name: "Rudraksha & Malas", href: "/shop", image: "/product_1.png" },
  { name: "Sacred Idols", href: "/shop", image: "/product_4.png" },
  { name: "Incense & Dhoop", href: "/shop", image: "/product_3.png" },
  { name: "Instant Astrology", href: "/astrology/instant-report", image: "/video_2.png" },
  { name: "Consultations", href: "/consultation", image: "/avatar_1.png" },
];

export default async function Home() {
  let featuredProducts: any[] = [];
  try {
    const products = await getProducts();
    if (Array.isArray(products)) {
      featuredProducts = products;
    }
  } catch (error) {
    console.error("Failed to load featured products:", error);
  }
  return (
    <div className={styles.main}>
      {/* HERO SECTION */}
      <HeroSlider />

      {/* CATEGORIES SECTION */}
      <section className={styles.categoriesSection} aria-label="Categories">
        <div className="container">
          <div className={styles.categoriesBox}>
            <div className={styles.categoriesHeader}>
              <div>
                <div className={styles.sectionSubtitle}>BROWSE CATEGORIES</div>
                <h2 className={styles.categoriesTitle}>Explore by Category</h2>
              </div>
              <Link href="/shop" className={styles.categoriesViewAll}>
                <span>VIEW ALL</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            <div className={styles.categoriesGrid}>
              {HOMEPAGE_CATEGORIES.map((category) => (
                <Link key={category.name} href={category.href} className={styles.categoryItem}>
                  <div className={styles.categoryCircle}>
                    <img src={category.image} alt={category.name} />
                  </div>
                  <span className={styles.categoryName}>{category.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* EXPLORE STORE SECTION */}
      <section id="featured-products" className={`section-padding`}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <div>
              <div className={styles.sectionSubtitle}>PUNYAM STORE</div>
              <h2 className={styles.sectionTitle}>Explore Store</h2>
            </div>
            <Link href="/shop" className="btn btn-outline">VIEW ALL PRODUCTS</Link>
          </div>

          <div className="product-slider">
            {featuredProducts.slice(0, 4).map((product: any) => {
              const productImage = product.images?.[0]?.src || "https://images.unsplash.com/photo-1605335949573-3e1150c95094?auto=format&fit=crop&q=80";
              return (
                <div key={product.id} className="hover-card" style={{ border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px", textAlign: "center", backgroundColor: "var(--white)", display: "flex", flexDirection: "column" }}>
                  <Link href={`/products/${product.id}`} style={{ display: "block", height: "200px", borderRadius: "8px", marginBottom: "16px", overflow: "hidden", backgroundColor: "#f9f9f9" }}>
                    <div style={{ height: "100%", width: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <img src={productImage} alt={product.name} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
                    </div>
                  </Link>
                  <Link href={`/products/${product.id}`} style={{ textDecoration: 'none' }}>
                    <h3 style={{ fontSize: "1.1rem", fontFamily: "var(--font-playfair)", marginBottom: "8px", minHeight: "40px", color: "var(--text-main)" }}>{product.name}</h3>
                  </Link>
                  <p style={{ color: "var(--primary-color)", fontWeight: "600", marginTop: "auto", marginBottom: "16px", fontSize: "1.1rem" }}>₹{parseFloat(product.price || "0").toLocaleString()}</p>
                  <Link href={`/products/${product.id}`} className="btn btn-outline" style={{ width: "100%", fontSize: "0.85rem", padding: "10px", display: "inline-block", textAlign: "center", borderRadius: "6px" }}>
                    VIEW DETAILS
                  </Link>
                </div>
              );
            })}
            
            {featuredProducts.length === 0 && (
              <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>
                Products are currently being updated. Please check back later.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* EXPLORE ASTROLOGY SECTION */}
      <section className={`section-padding ${styles.astrologyExploreSection}`} aria-label="Explore Astrology">
        <div className="container">
          <div className={styles.sectionHeader}>
            <div>
              <div className={styles.sectionSubtitle}>VEDIC ASTROLOGY</div>
              <h2 className={styles.sectionTitle}>Explore Astrology</h2>
            </div>
            <Link href="/astrology" className="btn btn-outline">EXPLORE ASTROLOGY</Link>
          </div>

          <div className={styles.astrologyExploreGrid}>
            <Link href="/astrology/instant-report" className={styles.astrologyExploreCard}>
              <div className={styles.astrologyExploreIcon}>
                <FileText size={22} aria-hidden="true" />
              </div>
              <h3 className={styles.astrologyExploreTitle}>Instant Astrology Report</h3>
              <p className={styles.astrologyExploreDesc}>
                Generate a detailed 10-chapter Vedic horoscope PDF instantly with Lagna, Navamsa, Dasha, and remedies.
              </p>
              <span className={styles.astrologyExploreLink}>
                <span>GET INSTANT REPORT</span>
                <ArrowRight size={15} aria-hidden="true" />
              </span>
            </Link>

            <Link href="/consultation" className={styles.astrologyExploreCard}>
              <div className={styles.astrologyExploreIcon}>
                <Video size={22} aria-hidden="true" />
              </div>
              <h3 className={styles.astrologyExploreTitle}>1-on-1 Video Consultation</h3>
              <p className={styles.astrologyExploreDesc}>
                Speak live with verified Vedic astrologers in Malayalam, English, Hindi, or Tamil for personalized guidance.
              </p>
              <span className={styles.astrologyExploreLink}>
                <span>BOOK CONSULTATION</span>
                <ArrowRight size={15} aria-hidden="true" />
              </span>
            </Link>

            <Link href="/astrology" className={styles.astrologyExploreCard}>
              <div className={styles.astrologyExploreIcon}>
                <Sun size={22} aria-hidden="true" />
              </div>
              <h3 className={styles.astrologyExploreTitle}>Birth Chart &amp; Kundali</h3>
              <p className={styles.astrologyExploreDesc}>
                Calculate your Janma Kundali, planetary positions, Nakshatra insights, and auspicious daily timings.
              </p>
              <span className={styles.astrologyExploreLink}>
                <span>OPEN ASTROLOGY</span>
                <ArrowRight size={15} aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* EXPLORE COMMUNITY BANNER */}
      <section className={styles.communityBannerSection} aria-label="Explore Community">
        <div className="container">
          <div className={styles.communityBanner}>
            <div className={styles.communityBannerContent}>
              <div className={styles.communityBannerBadge}>
                <Users size={15} aria-hidden="true" />
                <span>PUNYAM COMMUNITY</span>
              </div>
              <h2 className={styles.communityBannerTitle}>Explore Community</h2>
              <p className={styles.communityBannerDesc}>
                Connect with fellow seekers, join spiritual discussions, volunteer, and support our sacred mission together.
              </p>
            </div>
            <div className={styles.communityBannerAction}>
              <Link href="/community" className={`btn btn-primary ${styles.communityBannerBtn}`}>
                <span>EXPLORE COMMUNITY</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* LATEST VIDEOS SECTION */}
      <section className={`section-padding ${styles.videosSection}`}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <div>
              <div className={styles.sectionSubtitle}>LATEST FROM PUNYAM</div>
              <h2 className={styles.sectionTitle}>Our Latest Videos</h2>
            </div>
            <button className="btn btn-outline">VIEW ALL VIDEOS</button>
          </div>
          
          <div className="grid-4">
            <div className={styles.videoCard}>
              <div className={styles.videoThumb}>
                <img src="/video_1.png" alt="The Power of Daily Prayers" />
                <div className={styles.videoDuration}>6:45</div>
                <div className={styles.playIcon}><Play size={24} /></div>
              </div>
              <h3 className={styles.videoTitle}>The Power of Daily Prayers</h3>
              <p className={styles.videoMeta}>2.4K views • 2 days ago</p>
            </div>
            <div className={styles.videoCard}>
              <div className={styles.videoThumb}>
                <img src="/video_2.png" alt="Understanding Your Horoscope" />
                <div className={styles.videoDuration}>8:30</div>
                <div className={styles.playIcon}><Play size={24} /></div>
              </div>
              <h3 className={styles.videoTitle}>Understanding Your Horoscope</h3>
              <p className={styles.videoMeta}>3.1K views • 5 days ago</p>
            </div>
            <div className={styles.videoCard}>
              <div className={styles.videoThumb}>
                <img src="/video_3.png" alt="Sacred Yatra to Kedarnath" />
                <div className={styles.videoDuration}>7:12</div>
                <div className={styles.playIcon}><Play size={24} /></div>
              </div>
              <h3 className={styles.videoTitle}>Sacred Yatra to Kedarnath</h3>
              <p className={styles.videoMeta}>4.2K views • 1 week ago</p>
            </div>
            <div className={styles.videoCard}>
              <div className={styles.videoThumb}>
                <img src="/video_4.png" alt="Importance of Our Culture" />
                <div className={styles.videoDuration}>5:50</div>
                <div className={styles.playIcon}><Play size={24} /></div>
              </div>
              <h3 className={styles.videoTitle}>Importance of Our Culture</h3>
              <p className={styles.videoMeta}>1.8K views • 1 week ago</p>
            </div>
          </div>
        </div>
      </section>

      {/* CONNECT SECTION */}
      <section className={`section-padding ${styles.connectSection}`} aria-label="Stay Connected">
        <div className={`container ${styles.connectContainer}`}>
          <div className={styles.connectInfo}>
            <div className={styles.sectionSubtitle}>STAY CONNECTED</div>
            <h2 className={styles.sectionTitle}>Connect With Us</h2>
            <p>
              Follow Punyam across our official channels for daily panchang updates, temple yatra highlights, and community announcements.
            </p>
            <Link href="/community" className={`btn btn-primary ${styles.followBtn}`}>
              <span>JOIN COMMUNITY</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className={styles.connectGrid}>
            <Link href="/community" className={styles.socialCard} aria-label="Instagram @punyam.store">
              <div className={styles.socialIconWrap}>
                <FaInstagram className={styles.socialIcon} size={24} aria-hidden="true" />
              </div>
              <h4>Instagram</h4>
              <p>@punyam.store</p>
              <span className={styles.socialAction}>
                <span>Follow</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </span>
            </Link>
            <Link href="/community" className={styles.socialCard} aria-label="YouTube Punyam Official">
              <div className={styles.socialIconWrap}>
                <FaYoutube className={styles.socialIcon} size={24} aria-hidden="true" />
              </div>
              <h4>YouTube</h4>
              <p>Punyam Official</p>
              <span className={styles.socialAction}>
                <span>Subscribe</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </span>
            </Link>
            <Link href="/community" className={styles.socialCard} aria-label="Facebook @punyam.store">
              <div className={styles.socialIconWrap}>
                <FaFacebook className={styles.socialIcon} size={24} aria-hidden="true" />
              </div>
              <h4>Facebook</h4>
              <p>@punyam.store</p>
              <span className={styles.socialAction}>
                <span>Follow</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </span>
            </Link>
            <Link href="/community" className={styles.socialCard} aria-label="WhatsApp Join Channel">
              <div className={styles.socialIconWrap}>
                <FaWhatsapp className={styles.socialIcon} size={24} aria-hidden="true" />
              </div>
              <h4>WhatsApp</h4>
              <p>Official Channel</p>
              <span className={styles.socialAction}>
                <span>Join Channel</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </span>
            </Link>
            <Link href="/community" className={styles.socialCard} aria-label="Telegram Punyam Community">
              <div className={styles.socialIconWrap}>
                <FaTelegram className={styles.socialIcon} size={24} aria-hidden="true" />
              </div>
              <h4>Telegram</h4>
              <p>Punyam Community</p>
              <span className={styles.socialAction}>
                <span>Join Group</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS SECTION */}
      <section className={`section-padding ${styles.testimonialsSection}`}>
        <div className="container">
          <div className="text-center">
            <div className={styles.sectionSubtitle} style={{ justifyContent: 'center' }}>
              <span className={styles.line}></span> TESTIMONIALS <span className={styles.line}></span>
            </div>
            <h2 className={styles.sectionTitle}>What People Say</h2>
          </div>

          <div className="grid-4" style={{ marginTop: '40px' }}>
            <div className={styles.testimonialCard}>
              <div className={styles.quoteIcon}>"</div>
              <p className={styles.testimonialText}>
                Punyam Store has everything I need for my daily pooja. Products are authentic and delivered with great care.
              </p>
              <div className={styles.testimonialAuthor}>
                <img src="/avatar_1.png" alt="Anitha R." />
                <div>
                  <h4>Anitha R.</h4>
                  <div className={styles.stars} aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={12} fill="var(--primary-color)" color="var(--primary-color)" />
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className={styles.testimonialCard}>
              <div className={styles.quoteIcon}>"</div>
              <p className={styles.testimonialText}>
                The astrology consultation was very insightful and accurate. Highly recommend the expert guidance!
              </p>
              <div className={styles.testimonialAuthor}>
                <img src="/avatar_2.png" alt="Ramesh K." />
                <div>
                  <h4>Ramesh K.</h4>
                  <div className={styles.stars} aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={12} fill="var(--primary-color)" color="var(--primary-color)" />
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className={styles.testimonialCard}>
              <div className={styles.quoteIcon}>"</div>
              <p className={styles.testimonialText}>
                Our Kedarnath yatra was beautifully organized. Truly a blessed experience.
              </p>
              <div className={styles.testimonialAuthor}>
                <img src="/avatar_1.png" alt="Vijay S." />
                <div>
                  <h4>Vijay S.</h4>
                  <div className={styles.stars} aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={12} fill="var(--primary-color)" color="var(--primary-color)" />
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className={styles.testimonialCard}>
              <div className={styles.quoteIcon}>"</div>
              <p className={styles.testimonialText}>
                Love the ebooks! They are well written and very easy to understand.
              </p>
              <div className={styles.testimonialAuthor}>
                <img src="/avatar_2.png" alt="Meera Iyer" />
                <div>
                  <h4>Meera Iyer</h4>
                  <div className={styles.stars} aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={12} fill="var(--primary-color)" color="var(--primary-color)" />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>


    </div>
  );
}
