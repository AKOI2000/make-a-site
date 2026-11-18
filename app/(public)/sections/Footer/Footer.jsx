import Link from "next/link";
import "./footer.scss";
import Image from "next/image";
import { FaXTwitter } from "react-icons/fa6";
import { FaCoffee } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="landing__footer">
      <div className="footer">
        <div className="footer-cta">
          <div className="footer-cta-who">
            <Image
              src="/alausa.jpg"
              alt="ALAUSA OLAYINKA ISMAIL"
              width={200}
              height={200}
            />
            <div className="footer-cta-who-info">
              <h4>Made by Alausa</h4>
              <p>
                Hi, I&apos;m a developer and I built Make-a-site. Tell me what
                you love, what&apos;s broken, or what you&apos;d like next.
              </p>
            </div>
          </div>

          <div className="footer-cta-where">
            <a
              href="https://x.com/codeAlausa"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-primary"
            >
              {" "}
              Say hi on X
              <span>
                <FaXTwitter />
              </span>
            </a>
            <a
              href="https://selar.com/showlove/alausa"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-secondary"
            >
              Buy me a coffee
              <span>
                <FaCoffee />
              </span>
            </a>
          </div>
        </div>

        <div className="footer-footer">
          <div className="footer-footer-legal">
            <Link href="/privacy">Privacy Policy</Link>
          </div>
          <div className="footer-footer-copyright">
            &copy; {new Date().getFullYear()} Make-A-Site. <span>All rights reserved.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
