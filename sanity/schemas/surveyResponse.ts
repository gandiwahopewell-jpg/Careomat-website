import { defineArrayMember, defineField, defineType } from "sanity";
import {
  adoptionOptions,
  careTypeOptions,
  currentSystemOptions,
  followUpOptions,
  improvementOptions,
  labelFor,
  serviceOptions,
  type SurveyOption,
} from "../../lib/survey";

const toList = (options: readonly SurveyOption[]) =>
  options.map((o) => ({ title: o.label, value: o.value }));

export const surveyResponseSchema = defineType({
  name: "surveyResponse",
  title: "Survey Response",
  type: "document",
  // Responses come via /api/survey (the /survey page), not created in the Studio.
  fieldsets: [
    {
      name: "contact",
      title: "Follow-up contact details",
      description: "Only collected when the respondent answered Yes or Possibly to question 7.",
    },
  ],
  fields: [
    defineField({
      name: "careType",
      title: "1. What type of care does your organisation provide?",
      type: "string",
      options: { list: toList(careTypeOptions) },
      readOnly: true,
    }),
    defineField({
      name: "careTypeOther",
      title: "1. Other type of care",
      type: "string",
      readOnly: true,
      hidden: ({ document }) => document?.careType !== "other",
    }),
    defineField({
      name: "currentSystems",
      title: "2. What digital systems does your organisation currently use?",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      options: { list: toList(currentSystemOptions) },
      readOnly: true,
    }),
    defineField({
      name: "currentSystemsDetail",
      title: "2. Platforms named or other systems",
      type: "text",
      rows: 3,
      readOnly: true,
    }),
    defineField({
      name: "biggestChallenge",
      title: "3. Biggest challenge with current systems or administration",
      type: "text",
      rows: 5,
      readOnly: true,
    }),
    defineField({
      name: "improvement",
      title: "4. If you could improve one thing, what would it be?",
      type: "string",
      options: { list: toList(improvementOptions) },
      readOnly: true,
    }),
    defineField({
      name: "improvementDetail",
      title: "4. Improvement detail",
      type: "text",
      rows: 3,
      readOnly: true,
    }),
    defineField({
      name: "valuedServices",
      title: "5. Services most valued in one solution (up to three)",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      options: { list: toList(serviceOptions) },
      readOnly: true,
    }),
    defineField({
      name: "valuedServicesOther",
      title: "5. Other service",
      type: "string",
      readOnly: true,
      hidden: ({ document }) =>
        !(Array.isArray(document?.valuedServices) && document.valuedServices.includes("other")),
    }),
    defineField({
      name: "adoption",
      title: "6. Would you consider adopting a new digital solution?",
      type: "string",
      options: { list: toList(adoptionOptions) },
      readOnly: true,
    }),
    defineField({
      name: "followUp",
      title: "7. Interested in discussing further or testing an early version?",
      type: "string",
      options: { list: toList(followUpOptions) },
      readOnly: true,
    }),
    defineField({
      name: "contactName",
      title: "Name",
      type: "string",
      fieldset: "contact",
      readOnly: true,
    }),
    defineField({
      name: "contactOrganisation",
      title: "Organisation",
      type: "string",
      fieldset: "contact",
      readOnly: true,
    }),
    defineField({
      name: "contactEmail",
      title: "Email",
      type: "string",
      fieldset: "contact",
      readOnly: true,
    }),
    defineField({
      name: "contactConsent",
      title: "Consent to be contacted",
      type: "boolean",
      fieldset: "contact",
      readOnly: true,
    }),
    defineField({
      name: "source",
      title: "Source",
      description: "Where the respondent came from (utm_source or ref in the survey link).",
      type: "string",
      readOnly: true,
    }),
    defineField({
      name: "submittedAt",
      title: "Submitted at",
      type: "datetime",
      readOnly: true,
    }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      options: {
        list: [
          { title: "New", value: "new" },
          { title: "Reviewed", value: "reviewed" },
          { title: "Followed up", value: "followedUp" },
          { title: "Archived", value: "archived" },
        ],
        layout: "radio",
      },
      initialValue: "new",
    }),
  ],
  orderings: [
    {
      title: "Newest first",
      name: "submittedAtDesc",
      by: [{ field: "submittedAt", direction: "desc" }],
    },
  ],
  preview: {
    select: {
      careType: "careType",
      careTypeOther: "careTypeOther",
      followUp: "followUp",
      organisation: "contactOrganisation",
      status: "status",
      submittedAt: "submittedAt",
    },
    prepare({ careType, careTypeOther, followUp, organisation, status, submittedAt }) {
      const date = submittedAt
        ? new Intl.DateTimeFormat("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }).format(new Date(submittedAt))
        : "Unknown date";

      const statusEmoji: Record<string, string> = {
        new: "🆕",
        reviewed: "👀",
        followedUp: "✅",
        archived: "📁",
      };

      const care =
        careType === "other" && careTypeOther
          ? careTypeOther
          : labelFor(careTypeOptions, careType) ?? "Unknown care type";

      return {
        title: organisation ? `${organisation} — ${care}` : care,
        subtitle: `${statusEmoji[status] ?? ""} ${date} · Follow-up: ${
          labelFor(followUpOptions, followUp) ?? "—"
        }`,
      };
    },
  },
});
