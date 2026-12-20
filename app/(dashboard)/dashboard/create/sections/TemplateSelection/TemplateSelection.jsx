"use client";

import Image from "next/image";
import "./TemplateSelection.scss";

import { templates } from "@/lib/templates/registry";

// Native radio buttons: arrow keys move between templates, and screen
// readers announce "1 of N, selected".
export default function TemplateSelection({
  selectedTemplate,
  onSelect,
  hideLegend = false,
}) {
  return (
    <fieldset className="template-selection">
      {!hideLegend && (
        <legend className="template-selection__legend">Template</legend>
      )}

      <div className="template-selection__list">
        {templates.map((template) => (
          <label className="template-option" key={template.id}>
            <input
              type="radio"
              name="templateChoice"
              value={template.id}
              checked={selectedTemplate === template.id}
              onChange={() => onSelect(template.id)}
              className="template-option__input"
            />

            <span className="template-option__thumb">
              <Image src={template.previewImage} alt="" fill sizes="9.6rem" />
            </span>

            <span className="template-option__text">
              <span className="template-option__name">{template.name}</span>
              <span className="template-option__description">
                {template.description}
              </span>
            </span>

            <span className="template-option__radio" aria-hidden="true" />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
