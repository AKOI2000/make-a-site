"use client";

import Link from "next/link";
import "./footer.scss";
import Image from "next/image";
import { FaXTwitter } from "react-icons/fa6";
import { FaCoffee } from "react-icons/fa";
import { useRef, useEffect } from "react";
import fitty from "fitty";
import FooterWhoText from "./FooterWhoText";

export default function Footer({ tone = "paper" }) {
  const brandRef = useRef(null);
  const date = new Date();
  const currentYear = date.getFullYear();

  useEffect(() => {
    const brandFit = fitty(brandRef.current, {
      minSize: 55,
      maxSize: 2000,
      multiLine: false,
    });

    if (document.fonts) {
      document.fonts.ready.then(() => {
        brandFit.fit();
      });
    }

    return () => {
      brandFit.unsubscribe();
    };
  }, []);

  return (
    <footer className={`landing__footer${tone === "plum" ? " landing__footer--plum" : ""}`}>
      <div className="landing__footer-inner">
        <div className="landing__footer-who">
          <div className="landing__footer-who-img-box">
            <Image
              src={"/alausa.jpg"}
              alt="Alausa Olayinka Ismail"
              height={80}
              width={80}
            />
            <Image
              src={"/george.jpg"}
              alt="George David"
              height={80}
              width={80}
            />
          </div>
          <FooterWhoText />
        </div>

        <div className="landing__footer-footer">
          <div className="landing__footer-footer-btn-box">
            <a
              href="https://x.com/codeAlausa"
              target="_blank"
              rel="noopener noreferrer"
              className="primary"
            >
              Say hi to Alausa on{" "}
              <span aria-hidden="true">
                <FaXTwitter />
              </span>
            </a>
            <a
              href="https://x.com/King_George_I"
              target="_blank"
              rel="noopener noreferrer"
              className="primary"
            >
              Say hi to George on{" "}
              <span aria-hidden="true">
                <FaXTwitter />
              </span>
            </a>
            <a
              href="https://selar.com/showlove/alausa"
              target="_blank"
              rel="noopener noreferrer"
              className="secondary"
            >
              Buy us a coffee{" "}
              <span aria-hidden="true">
                <FaCoffee />
              </span>
            </a>
          </div>

          <div className="landing__footer-footer-copy">
            <div className="landing__footer-footer-links">
              <Link href={"/faq"}>FAQ</Link>
              <Link href={"/privacy"}>Privacy Policy</Link>
            </div>
            <p>&copy; {currentYear} Make-a-site.</p>
          </div>
        </div>

        <div className="landing__footer-brand" aria-hidden="true">
          <p ref={brandRef} className="landing__footer-brand-word">
            Make-A-Site
          </p>
        </div>
      </div>
    </footer>
  );
}
