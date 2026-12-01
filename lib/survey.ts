// Shared definition of the Care Technology Survey.
// Used by the survey form, the /api/survey route and the Sanity schema, so the
// options, stored values and validation rules stay in one place.
// Keep this file free of "@/" imports: the Sanity schema imports it relatively.

export const SURVEY_URL = "https://www.careomat.co.uk/survey";
export const MAX_SERVICES = 3;
export const SHORT_TEXT_LIMIT = 200;
export const LONG_TEXT_LIMIT = 2000;

export type SurveyOption = { value: string; label: string };

// Question 1
export const careTypeOptions = [
  { value: "domiciliary", label: "Domiciliary care" },
  { value: "residential", label: "Residential care" },
  { value: "supportedLiving", label: "Supported living" },
  { value: "other", label: "Other" },
] as const satisfies readonly SurveyOption[];

// Question 2 (optional quick picks, alongside free text)
export const currentSystemOptions = [
  { value: "paper", label: "Paper records" },
  { value: "spreadsheets", label: "Spreadsheets or shared documents" },
  { value: "carePlanning", label: "Digital care planning software" },
  { value: "rostering", label: "Rostering and scheduling software" },
  { value: "callMonitoring", label: "Electronic call monitoring" },
  { value: "emar", label: "Electronic medication records (eMAR)" },
  { value: "hrPayroll", label: "HR or payroll software" },
  { value: "messaging", label: "Messaging apps such as WhatsApp" },
] as const satisfies readonly SurveyOption[];

// Question 4
export const improvementOptions = [
  { value: "fasterCareNotes", label: "Faster care notes" },
  { value: "fewerDuplicates", label: "Fewer duplicate entries" },
  { value: "easierTimesheets", label: "Easier timesheets" },
  { value: "betterCommunication", label: "Better communication between carers and managers" },
  { value: "other", label: "Something else" },
] as const satisfies readonly SurveyOption[];

// Question 5
export const serviceOptions = [
  { value: "carePlans", label: "Digital care plans and reviews" },
  { value: "dailyNotes", label: "Quick daily care notes linked to care plans" },
  { value: "scheduling", label: "Staff scheduling and timesheets" },
  { value: "mileage", label: "Mileage tracking and expense claims" },
  { value: "medication", label: "Medication records and reminders" },
  { value: "communication", label: "Staff communication and handovers" },
  { value: "incidents", label: "Incident and safeguarding reporting" },
  { value: "integration", label: "Integration with existing software" },
  { value: "other", label: "Other" },
] as const satisfies readonly SurveyOption[];

// Question 6
export const adoptionOptions = [
  { value: "yes", label: "Yes" },
  { value: "possibly", label: "Possibly, depending on the features and cost" },
  { value: "no", label: "No" },
] as const satisfies readonly SurveyOption[];

// Question 7
export const followUpOptions = [
  { value: "yes", label: "Yes" },
  { value: "possibly", label: "Possibly" },
  { value: "no", label: "No" },
] as const satisfies readonly SurveyOption[];

/** Answers as held by the form (and posted to /api/survey). */
export type SurveyAnswers = {
  careType: string;
  careTypeOther: string;
  currentSystems: string[];
  currentSystemsDetail: string;
  biggestChallenge: string;
  improvement: string;
  improvementDetail: string;
  valuedServices: string[];
  valuedServicesOther: string;
  adoption: string;
  followUp: string;
  contactName: string;
  contactOrganisation: string;
  contactEmail: string;
  contactConsent: boolean;
};

/** Cleaned answers, as stored on the Sanity `surveyResponse` document. */
export type SurveyRecord = {
  careType: string;
  careTypeOther?: string;
  currentSystems: string[];
  currentSystemsDetail?: string;
  biggestChallenge: string;
  improvement: string;
  improvementDetail?: string;
  valuedServices: string[];
  valuedServicesOther?: string;
  adoption: string;
  followUp: string;
  contactName?: string;
  contactOrganisation?: string;
  contactEmail?: string;
  contactConsent?: boolean;
  source?: string;
};

export type SurveyErrorKey =
  | "careType"
  | "careTypeOther"
  | "biggestChallenge"
  | "improvement"
  | "improvementDetail"
  | "valuedServices"
  | "valuedServicesOther"
  | "adoption"
  | "followUp"
  | "contactEmail"
  | "contactConsent";

export type SurveyErrors = Partial<Record<SurveyErrorKey, string>>;

export type SurveyValidation =
  | { ok: true; data: SurveyRecord; errors: SurveyErrors }
  | { ok: false; errors: SurveyErrors };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(value: unknown, limit: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const cleaned = value.trim().slice(0, limit);
  return cleaned || undefined;
}

function choice(value: unknown, options: readonly SurveyOption[]): string | undefined {
  return typeof value === "string" && options.some((o) => o.value === value)
    ? value
    : undefined;
}

/** Keeps only known values, de-duplicated and in the order the options are listed. */
function choices(value: unknown, options: readonly SurveyOption[]): string[] {
  if (!Array.isArray(value)) return [];
  return options.filter((o) => value.includes(o.value)).map((o) => o.value);
}

export function labelFor(options: readonly SurveyOption[], value: string | undefined) {
  return options.find((o) => o.value === value)?.label;
}

/**
 * Validates and cleans a survey submission. Errors are added in question order,
 * so the first key is the first problem on the page.
 */
export function validateSurvey(input: unknown): SurveyValidation {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const errors: SurveyErrors = {};

  // 1. Type of care
  const careType = choice(raw.careType, careTypeOptions);
  const careTypeOther = careType === "other" ? text(raw.careTypeOther, SHORT_TEXT_LIMIT) : undefined;
  if (!careType) errors.careType = "Please choose the type of care you provide.";
  else if (careType === "other" && !careTypeOther)
    errors.careTypeOther = "Please tell us the type of care you provide.";

  // 2. Current systems (optional)
  const currentSystems = choices(raw.currentSystems, currentSystemOptions);
  const currentSystemsDetail = text(raw.currentSystemsDetail, LONG_TEXT_LIMIT);

  // 3. Biggest challenge
  const biggestChallenge = text(raw.biggestChallenge, LONG_TEXT_LIMIT);
  if (!biggestChallenge)
    errors.biggestChallenge = "Please describe one task that takes too much time or causes frustration.";

  // 4. One improvement
  const improvement = choice(raw.improvement, improvementOptions);
  const improvementDetail = text(raw.improvementDetail, LONG_TEXT_LIMIT);
  if (!improvement) errors.improvement = "Please choose the one thing you would improve.";
  else if (improvement === "other" && !improvementDetail)
    errors.improvementDetail = "Please tell us what you would improve.";

  // 5. Most valued services (up to three)
  const valuedServices = choices(raw.valuedServices, serviceOptions);
  const valuedServicesOther = valuedServices.includes("other")
    ? text(raw.valuedServicesOther, SHORT_TEXT_LIMIT)
    : undefined;
  if (valuedServices.length === 0) errors.valuedServices = "Please choose at least one service.";
  else if (valuedServices.length > MAX_SERVICES)
    errors.valuedServices = `Please choose no more than ${MAX_SERVICES} services.`;
  else if (valuedServices.includes("other") && !valuedServicesOther)
    errors.valuedServicesOther = "Please tell us which other service you would value.";

  // 6. Adoption
  const adoption = choice(raw.adoption, adoptionOptions);
  if (!adoption) errors.adoption = "Please choose an answer.";

  // 7. Follow-up, with optional contact details
  const followUp = choice(raw.followUp, followUpOptions);
  if (!followUp) errors.followUp = "Please choose an answer.";

  const wantsContact = followUp === "yes" || followUp === "possibly";
  const contactName = wantsContact ? text(raw.contactName, SHORT_TEXT_LIMIT) : undefined;
  const contactOrganisation = wantsContact ? text(raw.contactOrganisation, SHORT_TEXT_LIMIT) : undefined;
  const contactEmail = wantsContact ? text(raw.contactEmail, SHORT_TEXT_LIMIT)?.toLowerCase() : undefined;
  const contactConsent = wantsContact && raw.contactConsent === true;
  if (contactEmail && !EMAIL_PATTERN.test(contactEmail))
    errors.contactEmail = "Enter a valid email address, or leave it blank.";
  if ((contactName || contactOrganisation || contactEmail) && !contactConsent)
    errors.contactConsent = "Please confirm we may use these details to contact you.";

  if (Object.keys(errors).length > 0 || !careType || !biggestChallenge || !improvement || !adoption || !followUp) {
    return { ok: false, errors };
  }

  const sharesContact = Boolean(contactName || contactOrganisation || contactEmail);

  return {
    ok: true,
    errors,
    data: {
      careType,
      careTypeOther,
      currentSystems,
      currentSystemsDetail,
      biggestChallenge,
      improvement,
      improvementDetail,
      valuedServices,
      valuedServicesOther,
      adoption,
      followUp,
      contactName,
      contactOrganisation,
      contactEmail,
      contactConsent: sharesContact ? true : undefined,
      source: text(raw.source, 100),
    },
  };
}
