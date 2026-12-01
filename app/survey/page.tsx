import type { Metadata } from "next";
import { Clock } from "lucide-react";
import { JsonLd, PageIntro } from "@/components/content";
import { ShareSurvey } from "@/components/share-survey";
import { SurveyForm } from "@/components/survey-form";
import { SURVEY_URL } from "@/lib/survey";

const title = "Care Technology Survey";
const description =
  "Help Careomat make care work simpler. A 3-minute survey for care providers on paperwork, administration and the digital tools that would help most.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/survey" },
  openGraph: {
    type: "website",
    locale: "en_GB",
    siteName: "Careomat",
    url: "/survey",
    title: `${title} | Careomat`,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | Careomat`,
    description,
  },
};

export default function SurveyPage() {
  const data = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `Careomat ${title}`,
    url: SURVEY_URL,
    description,
    publisher: { "@type": "Organization", name: "Careomat Ltd" },
  };

  return (
    <>
      <JsonLd data={data} />
      <PageIntro
        eyebrow="Careomat Ltd | Care Technology Survey"
        title="Help us make care work simpler."
        description="Careomat Ltd is exploring ways to help care providers reduce paperwork, simplify administration and give carers more time to focus on the people they support."
      />
      <section>
        <div className="page-shell grid gap-14 py-16 lg:grid-cols-[.38fr_.62fr]">
          <aside className="flex flex-col gap-8 lg:sticky lg:top-8 lg:self-start">
            <div className="flex flex-col gap-4 leading-7 text-muted-foreground">
              <p>
                We are researching how a practical, easy-to-use digital solution could improve
                everyday care operations, whether by working alongside existing software or
                bringing essential services together in one place.
              </p>
              <p>
                Your feedback will help us identify the challenges that matter most to care
                providers and shape a solution around their real needs.
              </p>
            </div>
            <div className="border-l-2 border-accent pl-5">
              <p className="mb-2 flex items-center gap-2 text-sm font-semibold">
                <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
                About 3 minutes
              </p>
              <p className="text-sm leading-6 text-muted-foreground">
                Seven questions, mostly tap to answer. No sign-up needed.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <p className="text-sm font-semibold">Know another care provider?</p>
              <ShareSurvey />
            </div>
          </aside>
          <SurveyForm />
        </div>
      </section>
    </>
  );
}
