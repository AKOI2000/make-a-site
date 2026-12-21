"use client";

import Link from "next/link";
import { useState } from "react";
import { FiArrowDown, FiArrowRight } from "react-icons/fi";
import { FAQ_ITEMS } from "./faq-data";
import "./faq.scss";

export default function Faq() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="faq-page" aria-labelledby="faq-page-heading">
      <div className="faq-page__inner">
        <div className="faq-page__head">
          <h1 id="faq-page-heading" className="faq-page__title">
            FAQ
          </h1>
          <Link href="/templates" className="faq-page__demo-link">
            <span>Explore live demos</span>
            <FiArrowRight aria-hidden="true" />
          </Link>
        </div>

        <div className="faq-list" role="list">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openIndex === index;
            const panelId = `faq-panel-${index}`;
            const num = String(index + 1).padStart(2, "0");

            return (
              <div
                key={item.question}
                role="listitem"
                className="faq-row"
                data-open={isOpen}
              >
                <button
                  type="button"
                  className="faq-row__trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? -1 : index)}
                >
                  <span className="faq-row__num">{num}</span>
                  <span className="faq-row__question">{item.question}</span>
                  <span className="faq-row__icon" aria-hidden="true">
                    <FiArrowDown />
                  </span>
                </button>

                <div
                  id={panelId}
                  className="faq-row__collapse"
                  data-open={isOpen}
                >
                  <div className="faq-row__collapse-inner">
                    <div className="faq-row__answer-grid">
                      <span aria-hidden="true" />
                      <p className="faq-row__answer">{item.answer}</p>
                      <span aria-hidden="true" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
