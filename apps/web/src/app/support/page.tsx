import type { Metadata } from "next";
import Link from "next/link";
import { StorefrontHeader } from "@/components/storefront/header";
import { StorefrontFooter } from "@/components/storefront/newsletter-and-footer";

export const metadata: Metadata = {
  title: "Support, Repairs & Upgrades — Klarone Kolkata",
  description:
    "Doorstep laptop pickup, white-glove setup, authentic repairs, RAM/SSD upgrades, and concierge support in Kolkata by Klarone (Krishna Infotech Solution).",
  openGraph: {
    title: "Support, Repairs & Upgrades | Klarone Kolkata",
    description:
      "Fast local laptop repair, upgrades, warranty assistance, and doorstep pickup across Kolkata.",
  },
};

const SUPPORT_SERVICES = [
  {
    title: "White-Glove Setup & Migration",
    badge: "Same-Day Kolkata",
    description:
      "Unboxing, OS updates, BIOS & driver optimization, data transfer from your old machine, and essential productivity software setup before you start work.",
    cta: "Book Setup on WhatsApp",
    href: "https://wa.me/919060557296?text=Hi%20Klarone%2C%20I%20would%20like%20to%20book%20White-Glove%20Laptop%20Setup%20in%20Kolkata.",
  },
  {
    title: "Doorstep Pickup & Diagnostics",
    badge: "Tracked Service",
    description:
      "Insured pickup across Salt Lake, New Town, Park Street, Ballygunge, Behala, and Greater Kolkata with transparent upfront quotes before any repair begins.",
    cta: "Schedule Pickup",
    href: "https://wa.me/919060557296?text=Hi%20Klarone%2C%20I%20need%20doorstep%20laptop%20pickup%20and%20diagnostics%20in%20Kolkata.",
  },
  {
    title: "RAM, NVMe SSD & Thermal Upgrades",
    badge: "Genuine Parts",
    description:
      "Extend your laptop's lifespan with verified DDR4/DDR5 RAM, PCIe Gen4 NVMe storage, thermal repasting, and cooling fan maintenance without voiding integrity.",
    cta: "Request Upgrade Quote",
    href: "https://wa.me/919060557296?text=Hi%20Klarone%2C%20I%20want%20an%20upgrade%20quote%20for%20RAM%20or%20SSD.",
  },
  {
    title: "Warranty & Concierge Desk",
    badge: "Lifetime Care",
    description:
      "Direct assistance with manufacturer warranty claims, serial/IMEI verification, invoice copies, and priority replacement guidance for Klarone customers.",
    cta: "Talk to Concierge",
    href: "https://wa.me/919060557296?text=Hi%20Klarone%2C%20I%20need%20warranty%20or%20order%20support.",
  },
];

export default function SupportPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <StorefrontHeader />

      <main className="pt-24 pb-20 sm:pt-32 sm:pb-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-8 lg:px-12">
          {/* Hero */}
          <div className="rounded-[32px] bg-[#0b241b] px-6 py-12 text-white sm:px-12 sm:py-16">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-700/80 bg-emerald-950/60 px-3.5 py-1 text-xs font-medium text-[#d6f088]">
              Kolkata Ownership Concierge
            </span>
            <h1 className="mt-5 max-w-2xl font-serif text-4xl font-normal tracking-tight text-white sm:text-5xl lg:text-6xl">
              Support that stays with your laptop for life.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-emerald-100/85 sm:text-base">
              Whether you need doorstep pickup in Kolkata, a RAM or SSD upgrade, warranty guidance, or help choosing your next machine, our Park Street engineering desk is one message away.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="https://wa.me/919060557296?text=Hi%20Klarone%20Support%2C%20I%20need%20help%20with%20my%20laptop."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center rounded-full bg-[#d6f088] px-6 text-sm font-semibold text-slate-950 transition hover:bg-[#c8e573]"
              >
                WhatsApp Support (+91 90605 57296)
              </a>
              <a
                href="tel:+919060557296"
                className="inline-flex h-11 items-center justify-center rounded-full border border-white/25 bg-white/10 px-6 text-sm font-medium text-white transition hover:bg-white/20"
              >
                Call Studio Desk
              </a>
              <Link
                href="/select"
                className="inline-flex h-11 items-center justify-center rounded-full border border-white/20 px-6 text-sm font-medium text-emerald-100 transition hover:bg-white/10 hover:text-white"
              >
                Ask AI Advisor →
              </Link>
            </div>
          </div>

          {/* Services Grid */}
          <section className="mt-14">
            <h2 className="font-serif text-3xl font-normal tracking-tight text-slate-950 sm:text-4xl">
              How we can help
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              {SUPPORT_SERVICES.map((service) => (
                <div
                  key={service.title}
                  className="flex flex-col justify-between rounded-3xl border border-stone-200/80 bg-[#f0f2ee] p-6 sm:p-8"
                >
                  <div>
                    <span className="inline-block rounded-full bg-white px-3 py-1 text-xs font-semibold text-emerald-900">
                      {service.badge}
                    </span>
                    <h3 className="mt-4 font-serif text-2xl font-normal text-slate-950">
                      {service.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-stone-700">
                      {service.description}
                    </p>
                  </div>
                  <div className="mt-6">
                    <a
                      href={service.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-slate-950 underline underline-offset-4 hover:text-emerald-900"
                    >
                      {service.cta} →
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Direct Contact & Studio Info */}
          <section className="mt-14 grid grid-cols-1 gap-6 rounded-3xl border border-stone-200 bg-white p-6 sm:grid-cols-3 sm:p-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-600">
                Experience Studio
              </p>
              <p className="mt-2 text-base font-semibold text-slate-950">
                Klarone · Krishna Infotech Solution
              </p>
              <p className="mt-1 text-sm text-stone-600">
                Park Street, Central Kolkata, West Bengal 700016
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-600">
                Direct Support
              </p>
              <p className="mt-2 text-base font-semibold text-slate-950">
                <a href="tel:+919060557296" className="hover:underline">
                  +91 90605 57296
                </a>
              </p>
              <p className="mt-1 text-sm text-stone-600">
                <a href="mailto:support@klarone.in" className="underline underline-offset-2 hover:text-slate-950">
                  support@klarone.in
                </a>
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-600">
                Operating Hours
              </p>
              <p className="mt-2 text-base font-semibold text-slate-950">
                Mon – Sat: 10:00 AM – 8:00 PM IST
              </p>
              <p className="mt-1 text-sm text-stone-600">
                WhatsApp concierge replies within 15 minutes during business hours.
              </p>
            </div>
          </section>
        </div>
      </main>

      <StorefrontFooter />
    </div>
  );
}
