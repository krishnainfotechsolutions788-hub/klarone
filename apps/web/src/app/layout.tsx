import Script from "next/script";
import type { Metadata, Viewport } from "next";
import { NonBlockingFonts } from "@/components/common/non-blocking-fonts";
import { RouteProgressBar } from "@/components/common/route-progress-bar";
import "./globals.css";
import { CartProvider } from "../components/cart/cart-provider";
import { CustomerAuthProvider } from "@/components/auth/customer-auth-provider";

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    maximumScale: 5,
};

export const metadata: Metadata = {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://klarone.in"),
    title: {
        default: "Klarone — Laptop Ownership Ecosystem | Kolkata",
        template: "%s | Klarone",
    },
    description:
        "Klarone is a laptop ownership ecosystem in Kolkata. Tell Klarone what you need: choose the right laptop with AI guidance, purchase authentic units with local support, setup, upgrades, and lifetime care.",
    keywords: [
        "Klarone",
        "Klarone Select",
        "laptop Kolkata",
        "laptop recommendation",
        "buy laptop Kolkata",
        "laptop repair Kolkata",
        "laptop upgrade Kolkata",
        "Krishna Infotech Solution",
    ],
    authors: [{ name: "Klarone / Krishna Infotech Solution" }],
    openGraph: {
        title: "Klarone — Laptop Ownership Ecosystem | Kolkata",
        description:
            "Tell Klarone what you need. Klarone helps you choose what actually fits, buy authentic hardware, and get lifetime local support and upgrades in Kolkata.",
        siteName: "Klarone",
        locale: "en_IN",
        type: "website",
    },
    icons: {
        icon: [
            { url: "/logo/icon2.png", type: "image/png" },
        ],
        apple: [
            { url: "/logo/icon2.png", type: "image/png" },
        ],
        shortcut: "/logo/icon2.png",
    },
};

// Root LocalBusiness & Organization Schema for Google Knowledge Graph & Local SEO
const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "Klarone",
    alternateName: "Krishna Infotech Solution",
    description:
        "Laptop Ownership Ecosystem in Kolkata offering AI-guided laptop advisory, authentic brand sales, white-glove setup, repairs, and lifetime hardware upgrades.",
    url: "https://klarone.in",
    telephone: "+91 90605 57296",
    priceRange: "₹₹₹",
    address: {
        "@type": "PostalAddress",
        addressLocality: "Kolkata",
        addressRegion: "West Bengal",
        addressCountry: "IN",
    },
    geo: {
        "@type": "GeoCoordinates",
        latitude: "22.5726",
        longitude: "88.3639",
    },
    areaServed: [
        {
            "@type": "City",
            name: "Kolkata",
        },
        {
            "@type": "AdministrativeArea",
            name: "West Bengal",
        },
    ],
    openingHoursSpecification: [
        {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: [
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
            ],
            opens: "10:00",
            closes: "20:00",
        },
    ],
};

const GA_MEASUREMENT_ID = "G-F8B7BDHFCS";

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="en"
            suppressHydrationWarning
        >
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify(organizationJsonLd),
                    }}
                />
            </head>
            <body className="antialiased">
                <NonBlockingFonts />
                {/* Instant Feedback Top Progress Bar (Brand Accent: #d6f088 / #10b981) */}
                <RouteProgressBar />
                <CustomerAuthProvider>
                    <CartProvider>{children}</CartProvider>
                </CustomerAuthProvider>

                {/* Google Analytics 4 (GA4) Tag */}
                <Script
                    strategy="afterInteractive"
                    src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
                />
                <Script
                    id="google-analytics-init"
                    strategy="afterInteractive"
                    dangerouslySetInnerHTML={{
                        __html: `
                            window.dataLayer = window.dataLayer || [];
                            function gtag(){dataLayer.push(arguments);}
                            gtag('js', new Date());
                            gtag('config', '${GA_MEASUREMENT_ID}', {
                                page_path: window.location.pathname,
                            });
                        `,
                    }}
                />
            </body>
        </html>
    );
}
