"use client";

import { useState, FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { CONTACT_FORM } from "@/lib/content";

// Web3Forms delivers submissions to sean@perrymanconsulting.com.
// The access key is public by design: it only identifies the destination inbox.
const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
const WEB3FORMS_ACCESS_KEY = "04d6d75b-8f5c-4560-8971-eeb48e774f16";

type FormState = "idle" | "submitting" | "success" | "error";

export function ContactForm() {
  const [formState, setFormState] = useState<FormState>("idle");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormState("submitting");

    const form = e.currentTarget;
    const formData = new FormData(form);

    // Honeypot: real visitors never fill this hidden field.
    if (formData.get("botcheck")) {
      setFormState("success");
      form.reset();
      return;
    }

    const subjectValue = String(formData.get("subject") ?? "");
    const subjectLabel =
      CONTACT_FORM.subjects.find((s) => s.value === subjectValue)?.label ??
      subjectValue;

    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: `New website inquiry: ${subjectLabel}`,
          from_name: "seanaperryman.com",
          name: formData.get("name"),
          email: formData.get("email"),
          inquiry_type: subjectLabel,
          message: formData.get("message"),
        }),
      });

      const result = await response.json().catch(() => null);

      if (response.ok && result?.success) {
        setFormState("success");
        form.reset();
      } else {
        setFormState("error");
      }
    } catch {
      setFormState("error");
    }
  }

  if (formState === "success") {
    return (
      <div className="rounded-lg border border-accent/20 bg-accent/5 p-8 text-center">
        <h3 className="font-heading text-[length:var(--text-h3)] text-text-primary">
          {CONTACT_FORM.messages.success.title}
        </h3>
        <p className="mt-2 text-text-primary/70">
          {CONTACT_FORM.messages.success.body}
        </p>
      </div>
    );
  }

  return (
    <form
      name="contact"
      onSubmit={handleSubmit}
      className="space-y-4 sm:space-y-5 md:space-y-6"
    >
      <input
        type="checkbox"
        name="botcheck"
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />

      {formState === "error" && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          {CONTACT_FORM.messages.error}
        </div>
      )}

      <div>
        <label
          htmlFor="name"
          className="block text-sm font-medium text-text-primary"
        >
          {CONTACT_FORM.fields.name.label}
        </label>
        <input
          type="text"
          id="name"
          name="name"
          required
          inputMode="text"
          autoComplete="name"
          className="mt-1 block w-full rounded-lg border border-border bg-white px-4 py-3 text-text-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          placeholder={CONTACT_FORM.fields.name.placeholder}
        />
      </div>

      <div>
        <label
          htmlFor="email"
          className="block text-sm font-medium text-text-primary"
        >
          {CONTACT_FORM.fields.email.label}
        </label>
        <input
          type="email"
          id="email"
          name="email"
          required
          inputMode="email"
          autoComplete="email"
          className="mt-1 block w-full rounded-lg border border-border bg-white px-4 py-3 text-text-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          placeholder={CONTACT_FORM.fields.email.placeholder}
        />
      </div>

      <div>
        <label
          htmlFor="subject"
          className="block text-sm font-medium text-text-primary"
        >
          {CONTACT_FORM.fields.subject.label}
        </label>
        <select
          id="subject"
          name="subject"
          required
          className="mt-1 block w-full rounded-lg border border-border bg-white px-4 py-3 text-text-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
        >
          <option value="">{CONTACT_FORM.fields.subject.placeholder}</option>
          {CONTACT_FORM.subjects.map((subject) => (
            <option key={subject.value} value={subject.value}>
              {subject.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="message"
          className="block text-sm font-medium text-text-primary"
        >
          {CONTACT_FORM.fields.message.label}
        </label>
        <textarea
          id="message"
          name="message"
          rows={3}
          required
          autoComplete="off"
          className="mt-1 block min-h-[100px] w-full rounded-lg border border-border bg-white px-4 py-3 text-text-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 md:min-h-[140px]"
          placeholder={CONTACT_FORM.fields.message.placeholder}
        />
      </div>

      <Button
        type="submit"
        className="w-full"
        disabled={formState === "submitting"}
      >
        {formState === "submitting" ? CONTACT_FORM.messages.submitting : CONTACT_FORM.messages.submit}
      </Button>
    </form>
  );
}
