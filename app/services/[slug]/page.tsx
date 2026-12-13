import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SERVICES } from "@/lib/constants";
import { buildPageMetadata, SITE_CONFIG_SEO } from "@/lib/site-config";
import { ServiceSchema, BreadcrumbSchema } from "@/components/structured-data";
import { SpeakingContent } from "@/components/sections/SpeakingContent";
import { ConsultingContent } from "@/components/sections/ConsultingContent";
import { CoachingContent } from "@/components/sections/CoachingContent";

interface ServiceDetailPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return SERVICES.map((service) => ({
    slug: service.slug,
  }));
}

const SERVICE_METADATA: Record<string, { title: string; description: string }> = {
  "public-speaking": {
    title: "AI Policy & Governance Speaker",
    description:
      "Cutting through AI hype to deliver strategic insight—keynotes at major conferences and executive briefings that audiences describe as immediately actionable.",
  },
  "consulting": {
    title: "AI Governance & Policy Consulting",
    description:
      "Translating complex AI policy into business strategy. Governance frameworks, risk assessment, regulatory intelligence, and ethics that scale.",
  },
  "coaching": {
    title: "Executive Coaching for Leaders",
    description:
      "One-on-one executive coaching for leaders navigating AI strategy, governance decisions, and organizational transformation with confidence.",
  },
};

export async function generateMetadata({
  params,
}: ServiceDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = SERVICES.find((s) => s.slug === slug);
  const meta = SERVICE_METADATA[slug];

  if (!service || !meta) {
    return {
      title: "Service Not Found",
    };
  }

  return buildPageMetadata(meta.title, meta.description, `/services/${slug}`);
}

export default async function ServiceDetailPage({
  params,
}: ServiceDetailPageProps) {
  const { slug } = await params;
  const service = SERVICES.find((s) => s.slug === slug);

  if (!service) {
    notFound();
  }

  const meta = SERVICE_METADATA[slug];
  const serviceUrl = `${SITE_CONFIG_SEO.url}/services/${slug}`;

  const content = (() => {
    switch (slug) {
      case "public-speaking":
        return <SpeakingContent />;
      case "consulting":
        return <ConsultingContent />;
      case "coaching":
        return <CoachingContent />;
      default:
        notFound();
    }
  })();

  return (
    <>
      <ServiceSchema
        name={meta.title}
        description={meta.description}
        url={serviceUrl}
      />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: SITE_CONFIG_SEO.url },
          { name: "Services", url: `${SITE_CONFIG_SEO.url}/services` },
          { name: meta.title, url: serviceUrl },
        ]}
      />
      {content}
    </>
  );
}
