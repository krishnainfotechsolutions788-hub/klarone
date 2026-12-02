"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { useCart } from "../cart/cart-provider";
import type { CatalogueProduct } from "../../types/catalogue";

interface StorefrontProductSectionProps {
  initialProducts?: CatalogueProduct[];
}

export function StorefrontProductSection({ initialProducts = [] }: StorefrontProductSectionProps) {
  const [addingId, setAddingId] = useState<string | null>(null);
  const [cartError, setCartError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(0);
  const { addItem } = useCart();

  useEffect(() => {
    const updateWidth = () => setViewportWidth(window.innerWidth);
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  // Take top 6 products
  const products = initialProducts.slice(0, 6);
  const totalCount = products.length;
  // Viewport displays 4 cards on desktop, so max slide index for 6 cards is 2 (6 - 4)
  const maxIndex = Math.max(0, totalCount - 4);

  async function handleAddToCart(item: CatalogueProduct) {
    const id = String(item.id);
    const variantId = item.variants?.[0]?.id ? String(item.variants[0].id) : "";
    if (!variantId) return;

    setAddingId(id);
    setCartError(null);
    try {
      await addItem({
        product: item,
        variantId,
        quantity: 1,
      });
    } catch (err) {
      setCartError(
        err instanceof Error ? err.message : "Could not add laptop to cart. Please try again.",
      );
    } finally {
      setTimeout(() => setAddingId(null), 500);
    }
  }

  function handlePrev() {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }

  function handleNext() {
    setCurrentIndex((prev) => Math.min(maxIndex, prev + 1));
  }

  const desktopSlideX =
    viewportWidth >= 640
      ? `-${currentIndex * (viewportWidth < 1024 ? 47.5 : 24.3)}%`
      : undefined;

  return (
    <section
      id="featured-products"
      className="relative z-10 min-h-screen rounded-t-[32px] sm:rounded-t-[44px] bg-white pt-16 pb-20 sm:pt-24 sm:pb-28 shadow-[0_-25px_70px_rgba(0,0,0,0.18)] md:rounded-t-[56px] md:pt-32"
    >
      {/* Header Container: Inset aligned with the first product card */}
      <div className="mx-auto max-w-[1560px] px-4 sm:px-10 lg:px-14">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-serif text-3xl sm:text-5xl lg:text-[56px] font-normal tracking-tight text-slate-900">
            Month&apos;s top products
          </h2>
          <Link
            href="/laptops"
            prefetch={true}
            className="text-sm font-semibold text-emerald-900 underline underline-offset-4 hover:text-emerald-700"
          >
            View all laptops →
          </Link>
        </div>

        {cartError && (
          <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
            {cartError}
          </div>
        )}
      </div>

      {products.length === 0 ? (
        <div className="mx-auto mt-10 max-w-[1560px] px-4 sm:px-10 lg:px-14">
          <div className="flex flex-col items-center justify-center rounded-[28px] border border-stone-200 bg-[#f0f2ee] px-6 py-16 text-center">
            <h3 className="font-serif text-2xl font-normal text-slate-900 sm:text-3xl">
              Featured laptops are refreshing
            </h3>
            <p className="mt-2 max-w-md text-sm text-stone-600">
              Explore our complete verified laptop catalog or ask Klarone AI Advisor to match a machine to your exact workflow.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/laptops"
                className="inline-flex h-11 items-center justify-center rounded-full bg-slate-950 px-6 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                Browse All Laptops
              </Link>
              <Link
                href="/select"
                className="inline-flex h-11 items-center justify-center rounded-full border border-stone-300 bg-white px-6 text-xs font-semibold text-slate-900 transition hover:bg-stone-100"
              >
                Launch AI Advisor
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/*
            Full-bleed right overflow slider:
            - On mobile: native touch swipe/scroll (overflow-x-auto, scrollbar-none, snap-x)
            - On desktop: animated motion track controlled by next/prev buttons
          */}
          <div className="mt-8 sm:mt-14 w-full overflow-x-auto sm:overflow-hidden scrollbar-none overscroll-x-contain">
            <div className="mx-auto max-w-[1560px] pl-4 sm:pl-10 lg:pl-14 pr-4 sm:pr-0">
              <motion.div
                className="flex gap-4 sm:gap-6 pr-6 will-change-transform"
                animate={desktopSlideX ? { x: desktopSlideX } : undefined}
                transition={{
                  duration: 0.45,
                  ease: [0.25, 1, 0.5, 1],
                }}
              >
                {products.map((item, idx) => {
                  const id = String(item.id);
                  const category = item.category?.name || "Laptops";
                  const name = item.name;
                  const variant = item.variants?.[0] ?? null;
                  const price = Number(variant?.sellingPrice || 0);
                  const originalPrice = variant?.compareAtPrice
                    ? Number(variant.compareAtPrice)
                    : undefined;
                  const primaryMedia = item.media?.[0] ?? null;
                  const isSale = Boolean(originalPrice && originalPrice > price);
                  const isBestSeller = !isSale && (idx === 0 || idx === 2);
                  const slug = item.slug || id;
                  const productUrl = `/laptops/${slug}`;

                  return (
                    <div
                      key={id}
                      className="group relative flex flex-col justify-between shrink-0 flex-[0_0_84%] sm:flex-[0_0_45%] lg:flex-[0_0_22.8%] snap-start rounded-[24px] bg-[#f0f2ee] p-4 transition-transform duration-200"
                    >
                      {isBestSeller && (
                        <div className="absolute left-4 top-4 z-20 pointer-events-none">
                          <span className="inline-block rounded-full px-3.5 py-1.5 text-[12px] font-medium tracking-wide text-white shadow-2xs bg-[#4b6747]">
                            Best Sellers
                          </span>
                        </div>
                      )}

                      <Link
                        href={productUrl}
                        prefetch={true}
                        className="block w-full active:scale-[0.99] transition-transform"
                      >
                        <div className="relative flex aspect-[4/4.4] min-h-[250px] w-full items-center justify-center overflow-hidden rounded-[18px] bg-white/40">
                          {primaryMedia?.url ? (
                            <img
                              src={primaryMedia.url}
                              alt={primaryMedia.altText ?? name}
                              loading="lazy"
                              className="h-full w-full object-contain p-4 transition-transform duration-200 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-5xl text-stone-400 select-none">
                              💻
                            </div>
                          )}
                        </div>

                        <div className="mt-4 flex items-end justify-between px-1 pb-1">
                          <div className="flex flex-col">
                            <span className="text-xs font-normal text-stone-600">
                              {category}
                            </span>
                            <h3 className="mt-1 text-[16px] font-semibold tracking-tight text-slate-900 group-hover:text-emerald-950 transition-colors line-clamp-1">
                              {name}
                            </h3>
                            <div className="mt-1.5 flex items-baseline gap-2">
                              <span className="text-sm font-semibold text-slate-900">
                                {new Intl.NumberFormat("en-IN", {
                                  style: "currency",
                                  currency: variant?.currency || "INR",
                                  maximumFractionDigits: 0,
                                }).format(price)}
                              </span>
                              {originalPrice && originalPrice > price && (
                                <span className="text-xs text-stone-600 line-through">
                                  {new Intl.NumberFormat("en-IN", {
                                    style: "currency",
                                    currency: variant?.currency || "INR",
                                    maximumFractionDigits: 0,
                                  }).format(originalPrice)}
                                </span>
                              )}
                            </div>
                          </div>

                          <motion.button
                            whileTap={{ scale: 0.9 }}
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              void handleAddToCart(item);
                            }}
                            disabled={addingId === id}
                            aria-label={`Add ${name} to cart`}
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-950 text-white shadow-sm transition-all duration-200 hover:scale-105 hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
                          >
                            {addingId === id ? (
                              <span className="text-xs font-bold text-lime-300">✓</span>
                            ) : (
                              <svg
                                className="h-4 w-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth="2.2"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                                />
                              </svg>
                            )}
                          </motion.button>
                        </div>
                      </Link>
                    </div>
                  );
                })}
              </motion.div>
            </div>
          </div>

          {/* Carousel Bottom Row: Dynamic Progress Track & Circular Arrow Controls */}
          <div className="hidden sm:block mx-auto mt-8 sm:mt-12 max-w-[1560px] px-4 sm:px-10 lg:px-14">
            <div className="flex items-center justify-between pt-2">
              <div className="relative h-[3px] sm:h-[3.5px] w-[60%] sm:w-[45%] lg:w-[22.8%] overflow-hidden rounded-full bg-stone-200/90">
                <motion.div
                  className="h-full rounded-full bg-slate-950"
                  animate={{
                    width: `${((currentIndex + 1) / (maxIndex + 1)) * 100}%`,
                  }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                />
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <motion.button
                  whileTap={{ scale: 0.92 }}
                  type="button"
                  onClick={handlePrev}
                  disabled={currentIndex === 0}
                  aria-label="Previous products"
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-stone-300/80 bg-white text-stone-800 shadow-xs transition-all hover:border-slate-950 hover:text-slate-950 disabled:opacity-30 disabled:pointer-events-none"
                >
                  <svg
                    className="h-4.5 w-4.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                  </svg>
                </motion.button>

                <motion.button
                  whileTap={{ scale: 0.92 }}
                  type="button"
                  onClick={handleNext}
                  disabled={currentIndex >= maxIndex}
                  aria-label="Next products"
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-stone-300/80 bg-white text-stone-800 shadow-xs transition-all hover:border-slate-950 hover:text-slate-950 disabled:opacity-30 disabled:pointer-events-none"
                >
                  <svg
                    className="h-4.5 w-4.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </motion.button>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
