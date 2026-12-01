"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { ShareSurvey } from "@/components/share-survey";
import {
  LONG_TEXT_LIMIT,
  MAX_SERVICES,
  SHORT_TEXT_LIMIT,
  adoptionOptions,
  careTypeOptions,
  currentSystemOptions,
  followUpOptions,
  improvementOptions,
  serviceOptions,
  validateSurvey,
  type SurveyAnswers,
  type SurveyErrors,
  type SurveyOption,
} from "@/lib/survey";

type FormStatus = "idle" | "loading" | "success" | "error";

const emptyAnswers: SurveyAnswers = {
  careType: "",
  careTypeOther: "",
  currentSystems: [],
  currentSystemsDetail: "",
  biggestChallenge: "",
  improvement: "",
  improvementDetail: "",
  valuedServices: [],
  valuedServicesOther: "",
  adoption: "",
  followUp: "",
  contactName: "",
  contactOrganisation: "",
  contactEmail: "",
  contactConsent: false,
};

const fieldClass =
  "mt-2 w-full rounded-md border bg-background px-3 py-3 text-sm font-normal focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors";

export function SurveyForm() {
  const [answers, setAnswers] = useState<SurveyAnswers>(emptyAnswers);
  const [website, setWebsite] = useState(""); // honeypot
  const [attempted, setAttempted] = useState(false);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const successRef = useRef<HTMLDivElement>(null);

  // Errors only show after the first submit attempt, then update as answers change.
  const errors: SurveyErrors = attempted ? validateSurvey(answers).errors : {};
  const errorCount = Object.keys(errors).length;
  const isLoading = status === "loading";
  const wantsContact = answers.followUp === "yes" || answers.followUp === "possibly";

  useEffect(() => {
    if (status !== "success") return;
    successRef.current?.focus({ preventScroll: true });
    successRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [status]);

  function set<K extends keyof SurveyAnswers>(key: K, value: SurveyAnswers[K]) {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }

  function toggle(key: "currentSystems" | "valuedServices", value: string) {
    setAnswers((prev) => {
      const current = prev[key];
      return {
        ...prev,
        [key]: current.includes(value)
          ? current.filter((v) => v !== value)
          : [...current, value],
      };
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    const result = validateSurvey(answers);
    setAttempted(true);

    if (!result.ok) {
      const firstKey = Object.keys(result.errors)[0];
      requestAnimationFrame(() => {
        const target = form.querySelector<HTMLElement>(`#${firstKey}, [name="${firstKey}"]`);
        target?.focus({ preventScroll: true });
        target?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
      return;
    }

    setStatus("loading");
    setServerError(null);

    const params = new URLSearchParams(window.location.search);
    const source = params.get("utm_source") || params.get("ref") || undefined;

    try {
      const res = await fetch("/api/survey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...answers, source, website }),
      });

      if (res.ok) {
        setStatus("success");
      } else {
        const data = await res.json().catch(() => ({}));
        setServerError(data.error || "Something went wrong. Please try again.");
        setStatus("error");
      }
    } catch {
      setServerError("Could not reach the server. Please check your connection and try again.");
      setStatus("error");
    }
  }

  // ── Thank-you state ────────────────────────────────────────────────────────
  if (status === "success") {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="flex flex-col items-start gap-5 rounded-lg border bg-muted p-8 focus:outline-none"
      >
        <CheckCircle2 className="h-8 w-8 text-primary" aria-hidden="true" />
        <h2 className="text-2xl font-semibold tracking-tight">
          Thank you for your time and valuable feedback.
        </h2>
        <p className="max-w-lg leading-7 text-muted-foreground">
          Your insights will help Careomat develop a digital solution that addresses real
          challenges in care delivery and administration.
        </p>
        {wantsContact && answers.contactEmail.trim() && (
          <p className="max-w-lg leading-7 text-muted-foreground">
            We will be in touch at{" "}
            <span className="font-medium text-foreground">{answers.contactEmail.trim()}</span>.
          </p>
        )}
        <div className="flex w-full flex-col gap-3 border-t pt-5">
          <p className="text-sm font-semibold">Know another care provider? Share the survey.</p>
          <ShareSurvey />
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="relative min-w-0">
      <fieldset disabled={isLoading} className="flex min-w-0 flex-col gap-10">
        {/* 1. Type of care */}
        <Question number={1} title="What type of care does your organisation provide?" error={errors.careType}>
          <div className="grid gap-3 sm:grid-cols-2">
            {careTypeOptions.map((option) => (
              <ChoiceCard
                key={option.value}
                type="radio"
                name="careType"
                option={option}
                checked={answers.careType === option.value}
                onChange={() => set("careType", option.value)}
              />
            ))}
          </div>
          {answers.careType === "other" && (
            <TextField
              id="careTypeOther"
              label="Please specify"
              value={answers.careTypeOther}
              onChange={(v) => set("careTypeOther", v)}
              error={errors.careTypeOther}
            />
          )}
        </Question>

        {/* 2. Current systems */}
        <Question
          number={2}
          optional
          title="What digital systems does your organisation currently use?"
          hint="You may name the platforms you use or simply describe the types of systems. Tap any that apply and add names below if you like."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {currentSystemOptions.map((option) => (
              <ChoiceCard
                key={option.value}
                type="checkbox"
                name="currentSystems"
                option={option}
                checked={answers.currentSystems.includes(option.value)}
                onChange={() => toggle("currentSystems", option.value)}
              />
            ))}
          </div>
          <TextField
            id="currentSystemsDetail"
            label="Platform names or other systems"
            multiline
            rows={3}
            value={answers.currentSystemsDetail}
            onChange={(v) => set("currentSystemsDetail", v)}
            placeholder="For example, the care planning, rostering or payroll platforms you use."
          />
        </Question>

        {/* 3. Biggest challenge */}
        <Question
          number={3}
          title="What is your organisation's biggest challenge with its current systems or administrative processes?"
          hint="Please describe one task that takes too much time, creates unnecessary paperwork or causes frustration for your staff."
          error={errors.biggestChallenge}
        >
          <textarea
            id="biggestChallenge"
            name="biggestChallenge"
            rows={5}
            maxLength={LONG_TEXT_LIMIT}
            value={answers.biggestChallenge}
            onChange={(e) => set("biggestChallenge", e.target.value)}
            aria-labelledby="q3-title"
            aria-describedby={errors.biggestChallenge ? "q3-hint q3-error" : "q3-hint"}
            aria-invalid={!!errors.biggestChallenge}
            className={cn(fieldClass, "mt-0")}
          />
        </Question>

        {/* 4. One improvement */}
        <Question
          number={4}
          title="If you could improve one thing about your current systems, what would it be?"
          hint="Choose the closest option, or pick “Something else” to describe your own."
          error={errors.improvement}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {improvementOptions.map((option) => (
              <ChoiceCard
                key={option.value}
                type="radio"
                name="improvement"
                option={option}
                checked={answers.improvement === option.value}
                onChange={() => set("improvement", option.value)}
              />
            ))}
          </div>
          <TextField
            id="improvementDetail"
            label={
              answers.improvement === "other"
                ? "What would you improve?"
                : "Anything to add? (optional)"
            }
            multiline
            rows={3}
            value={answers.improvementDetail}
            onChange={(v) => set("improvementDetail", v)}
            error={errors.improvementDetail}
          />
        </Question>

        {/* 5. Most valued services */}
        <Question
          number={5}
          title="Which services would you most value in one easy-to-use digital solution?"
          hint={
            <>
              Please select up to three.{" "}
              <span aria-live="polite" className="font-medium text-foreground">
                {answers.valuedServices.length} of {MAX_SERVICES} selected
              </span>
            </>
          }
          error={errors.valuedServices}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {serviceOptions.map((option) => {
              const checked = answers.valuedServices.includes(option.value);
              return (
                <ChoiceCard
                  key={option.value}
                  type="checkbox"
                  name="valuedServices"
                  option={option}
                  checked={checked}
                  disabled={!checked && answers.valuedServices.length >= MAX_SERVICES}
                  onChange={() => toggle("valuedServices", option.value)}
                />
              );
            })}
          </div>
          {answers.valuedServices.includes("other") && (
            <TextField
              id="valuedServicesOther"
              label="Please specify"
              value={answers.valuedServicesOther}
              onChange={(v) => set("valuedServicesOther", v)}
              error={errors.valuedServicesOther}
            />
          )}
        </Question>

        {/* 6. Adoption */}
        <Question
          number={6}
          title="Would you consider adopting a new digital solution if it significantly reduced administrative work for your organisation?"
          error={errors.adoption}
        >
          <div className="grid gap-3">
            {adoptionOptions.map((option) => (
              <ChoiceCard
                key={option.value}
                type="radio"
                name="adoption"
                option={option}
                checked={answers.adoption === option.value}
                onChange={() => set("adoption", option.value)}
              />
            ))}
          </div>
        </Question>

        {/* 7. Follow-up */}
        <Question
          number={7}
          title="Would you be interested in discussing your organisation's needs further or helping test an early version of Careomat?"
          error={errors.followUp}
        >
          <div className="grid gap-3 sm:grid-cols-3">
            {followUpOptions.map((option) => (
              <ChoiceCard
                key={option.value}
                type="radio"
                name="followUp"
                option={option}
                checked={answers.followUp === option.value}
                onChange={() => set("followUp", option.value)}
              />
            ))}
          </div>

          {wantsContact && (
            <div className="flex flex-col gap-5 rounded-lg border bg-muted/50 p-5">
              <p className="text-sm leading-6 text-muted-foreground">
                Leave your details and we will get in touch. These are optional; you can also
                submit anonymously.
              </p>
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField
                  id="contactName"
                  label="Name"
                  autoComplete="name"
                  value={answers.contactName}
                  onChange={(v) => set("contactName", v)}
                />
                <TextField
                  id="contactOrganisation"
                  label="Organisation"
                  autoComplete="organization"
                  value={answers.contactOrganisation}
                  onChange={(v) => set("contactOrganisation", v)}
                />
              </div>
              <TextField
                id="contactEmail"
                label="Work email"
                type="email"
                autoComplete="email"
                value={answers.contactEmail}
                onChange={(v) => set("contactEmail", v)}
                error={errors.contactEmail}
              />
              <div>
                <label className="flex items-start gap-3 text-sm leading-6 text-muted-foreground">
                  <input
                    id="contactConsent"
                    name="contactConsent"
                    type="checkbox"
                    checked={answers.contactConsent}
                    onChange={(e) => set("contactConsent", e.target.checked)}
                    aria-invalid={!!errors.contactConsent}
                    aria-describedby={errors.contactConsent ? "contactConsent-error" : undefined}
                    className="mt-1 size-4 shrink-0 accent-primary"
                  />
                  <span>
                    Careomat may use these details to contact me about this research and early
                    testing. No marketing lists or third-party sharing.
                  </span>
                </label>
                <FieldError id="contactConsent-error" message={errors.contactConsent} />
              </div>
            </div>
          )}
        </Question>

        {/* Honeypot: hidden from people, tempting to bots. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Website
            <input
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </label>
        </div>

        <div className="flex flex-col gap-4 border-t pt-8">
          {errorCount > 0 && (
            <p role="alert" className="flex items-start gap-2 text-sm text-destructive">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {errorCount === 1
                ? "Please check the highlighted answer above."
                : `Please check the ${errorCount} highlighted answers above.`}
            </p>
          )}
          {status === "error" && serverError && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{serverError}</span>
            </div>
          )}
          <button
            id="survey-submit-btn"
            type="submit"
            className="inline-flex w-fit items-center gap-2 rounded-md bg-primary px-5 py-3 font-semibold text-primary-foreground transition-opacity hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Submitting…
              </>
            ) : (
              <>
                Submit survey
                <Send className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
          <p className="text-xs leading-5 text-muted-foreground">
            Responses are anonymous unless you choose to leave contact details in question 7.
          </p>
        </div>
      </fieldset>
    </form>
  );
}

// ── Building blocks ──────────────────────────────────────────────────────────

function Question({
  number,
  title,
  hint,
  optional,
  error,
  children,
}: {
  number: number;
  title: string;
  hint?: ReactNode;
  optional?: boolean;
  error?: string;
  children: ReactNode;
}) {
  const titleId = `q${number}-title`;
  const hintId = `q${number}-hint`;
  const errorId = `q${number}-error`;

  return (
    <div id={`question-${number}`} className="scroll-mt-8 border-t pt-8 first:border-t-0 first:pt-0">
      <fieldset
        aria-describedby={[hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined}
        className="min-w-0"
      >
        <legend id={titleId} className="flex gap-3 text-lg font-semibold leading-7 tracking-tight">
          <span className="text-primary tabular-nums" aria-hidden="true">
            {number}.
          </span>
          <span>
            {title}
            {optional && (
              <span className="ml-2 align-middle text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Optional
              </span>
            )}
          </span>
        </legend>
        {/* Legends sit outside a fieldset's flex box, so lay out the body separately. */}
        <div className="mt-3 flex flex-col gap-5">
          {hint && (
            <p id={hintId} className="text-sm leading-6 text-muted-foreground">
              {hint}
            </p>
          )}
          {children}
          <FieldError id={errorId} message={error} />
        </div>
      </fieldset>
    </div>
  );
}

function ChoiceCard({
  type,
  name,
  option,
  checked,
  disabled,
  onChange,
}: {
  type: "radio" | "checkbox";
  name: string;
  option: SurveyOption;
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
}) {
  return (
    <label
      className={cn(
        "flex min-h-12 items-center gap-3 rounded-md border bg-background px-4 py-3 text-sm font-medium leading-5 transition-colors has-checked:border-primary has-checked:bg-primary/5 has-checked:text-foreground",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:border-primary/60"
      )}
    >
      <input
        id={`${name}-${option.value}`}
        type={type}
        name={name}
        value={option.value}
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        className="size-4 shrink-0 accent-primary"
      />
      <span>{option.label}</span>
    </label>
  );
}

function TextField({
  id,
  label,
  value,
  onChange,
  error,
  multiline,
  rows,
  type = "text",
  autoComplete,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  multiline?: boolean;
  rows?: number;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
}) {
  const errorId = `${id}-error`;
  const shared = {
    id,
    name: id,
    value,
    placeholder,
    "aria-invalid": !!error,
    "aria-describedby": error ? errorId : undefined,
    className: fieldClass,
  };

  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      {multiline ? (
        <textarea
          {...shared}
          rows={rows}
          maxLength={LONG_TEXT_LIMIT}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          {...shared}
          type={type}
          autoComplete={autoComplete}
          maxLength={SHORT_TEXT_LIMIT}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      <FieldError id={errorId} message={error} />
    </div>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 flex items-start gap-2 text-sm text-destructive">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}
