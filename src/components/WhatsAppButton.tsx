import { FaWhatsapp } from "react-icons/fa";
import styles from "./WhatsAppButton.module.css";

// Replace placeholder via NEXT_PUBLIC_WHATSAPP_NUMBER (digits with country code, e.g. 919876543210)
const WHATSAPP_NUMBER = (
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919999999999"
).replace(/\D/g, "");

const WHATSAPP_MESSAGE = encodeURIComponent(
  "Hello Punyam Store, I would like to know more."
);

export default function WhatsAppButton() {
  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MESSAGE}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      title="Chat on WhatsApp"
      className={styles.whatsappFloat}
      data-html2canvas-ignore="true"
    >
      <FaWhatsapp size={28} aria-hidden="true" />
    </a>
  );
}
