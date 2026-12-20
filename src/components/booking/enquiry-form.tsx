"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format, parseISO } from "date-fns";
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  enquirySubmissionSchema,
  tripTypeValues,
  type EnquirySubmissionInput,
} from "@/lib/validations";
import { buildTelHref, cn } from "@/lib/utils";

interface EnquiryFormProps {
  variant?: "quick" | "full";
  phone: string;
  vehicleOptions?: string[];
  defaultDestination?: string;
  defaultVehicle?: string;
  defaultTripType?: (typeof tripTypeValues)[number];
  source?: string;
  className?: string;
}

interface SubmissionSuccess {
  referenceCode: string;
  whatsappUrl: string;
  mode?: string;
}

export function EnquiryForm({
  variant = "full",
  phone,
  vehicleOptions = ["Toyota Innova Crysta", "Any Suitable Vehicle", "Group Tempo Traveller / Bus (On Request)"],
  defaultDestination = "",
  defaultVehicle = "Toyota Innova Crysta",
  defaultTripType = "Outstation Round Trip",
  source = "book-page",
  className,
}: EnquiryFormProps) {
  const [submitting, setSubmitting] = React.useState(false);
  const [success, setSuccess] = React.useState<SubmissionSuccess | null>(null);
  const [travelOpen, setTravelOpen] = React.useState(false);
  const [returnOpen, setReturnOpen] = React.useState(false);

  const form = useForm<EnquirySubmissionInput>({
    resolver: zodResolver(enquirySubmissionSchema),
    defaultValues: {
      name: "",
      mobile: "",
      pickup: "Bengaluru",
      destination: defaultDestination,
      travelDate: "",
      returnDate: "",
      passengers: 4,
      vehiclePreference: defaultVehicle,
      tripType: defaultTripType,
      message: "",
      source,
      website: "",
    },
  });

  React.useEffect(() => {
    if (!form.getValues("travelDate")) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      form.setValue("travelDate", format(tomorrow, "yyyy-MM-dd"));
    }
  }, [form]);

  const watched = useWatch({ control: form.control });
  const travelDateStr = watched.travelDate || "";
  const returnDateStr = watched.returnDate || "";
  const passengers = Number(watched.passengers ?? 4);
  const tripTypeVal = watched.tripType ?? defaultTripType;
  const vehiclePrefVal = watched.vehiclePreference ?? defaultVehicle;

  const parsedTravelDate = React.useMemo(() => {
    if (!travelDateStr) return undefined;
    try {
      return parseISO(travelDateStr);
    } catch {
      return undefined;
    }
  }, [travelDateStr]);

  const parsedReturnDate = React.useMemo(() => {
    if (!returnDateStr) return undefined;
    try {
      return parseISO(returnDateStr);
    } catch {
      return undefined;
    }
  }, [returnDateStr]);

  async function onSubmit(values: EnquirySubmissionInput) {
    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Please verify your details and try again.");
        return;
      }
      setSuccess({
        referenceCode: json.referenceCode,
        whatsappUrl: json.whatsappUrl,
        mode: json.mode,
      });
      toast.success("Enquiry received! You can also continue directly on WhatsApp.");
    } catch {
      toast.error("Network error. Please call or WhatsApp us directly.");
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div
        className={cn(
          "rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 sm:p-7 space-y-4 text-foreground",
          className
        )}
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-7 w-7 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Enquiry Logged · {success.referenceCode}
            </p>
            <h3 className="text-xl font-bold text-foreground mt-1">
              Thank you! Your quote request is ready.
            </h3>
            <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
              Kiran or our team will review your route and respond shortly with vehicle
              availability and clear fare details. Want an even faster reply? Tap below
              to send these exact trip details on WhatsApp.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <Button asChild variant="whatsapp" size="lg" className="flex-1">
            <a
              href={success.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="h-4 w-4" />
              Continue on WhatsApp
            </a>
          </Button>
          <Button asChild variant="outline" size="lg">
            <a href={buildTelHref(phone)}>
              <Phone className="h-4 w-4" />
              Call {phone}
            </a>
          </Button>
        </div>

        <button
          type="button"
          onClick={() => {
            setSuccess(null);
            form.reset();
          }}
          className="text-xs font-semibold text-primary hover:underline cursor-pointer"
        >
          Submit another trip enquiry
        </button>
      </div>
    );
  }

  const isQuick = variant === "quick";
  const errors = form.formState.errors;

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
      className={cn("space-y-4", className)}
    >
      {/* Honeypot field hidden from human users */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`website-${source}`}>Website</label>
        <input
          id={`website-${source}`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...form.register("website")}
        />
      </div>

      <div className={cn("grid gap-3.5", isQuick ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-2")}>
        <div className="space-y-1.5">
          <label
            htmlFor={`name-${source}`}
            className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
          >
            Your Name *
          </label>
          <Input
            id={`name-${source}`}
            placeholder="e.g., Ramesh Kumar"
            autoComplete="name"
            {...form.register("name")}
          />
          {errors.name ? (
            <p className="text-xs text-destructive font-medium">{errors.name.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`mobile-${source}`}
            className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
          >
            Mobile / WhatsApp *
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">
              +91
            </span>
            <Input
              id={`mobile-${source}`}
              type="tel"
              inputMode="numeric"
              placeholder="10-digit mobile"
              autoComplete="tel-national"
              className="pl-12"
              {...form.register("mobile")}
            />
          </div>
          {errors.mobile ? (
            <p className="text-xs text-destructive font-medium">{errors.mobile.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`pickup-${source}`}
            className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
          >
            Pickup Location *
          </label>
          <Input
            id={`pickup-${source}`}
            placeholder="e.g., Dasanapura / Bengaluru"
            {...form.register("pickup")}
          />
          {errors.pickup ? (
            <p className="text-xs text-destructive font-medium">{errors.pickup.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`destination-${source}`}
            className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
          >
            Destination / Tour *
          </label>
          <Input
            id={`destination-${source}`}
            placeholder="e.g., Coorg, Belur, Tirupati"
            {...form.register("destination")}
          />
          {errors.destination ? (
            <p className="text-xs text-destructive font-medium">
              {errors.destination.message}
            </p>
          ) : null}
        </div>

        {/* Travel Date Picker (Origin UI / shadcn Calendar) */}
        <div className="space-y-1.5">
          <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Travel Date *
          </span>
          <Popover open={travelOpen} onOpenChange={setTravelOpen}>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                className="w-full justify-start text-left font-normal h-11 px-3.5"
              >
                <CalendarIcon className="h-4 w-4 text-primary shrink-0" />
                <span>
                  {parsedTravelDate
                    ? format(parsedTravelDate, "dd MMM yyyy")
                    : "Pick travel date"}
                </span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="p-0" align="start">
              <Calendar
                mode="single"
                selected={parsedTravelDate}
                disabled={{ before: new Date(new Date().setHours(0, 0, 0, 0)) }}
                onSelect={(date) => {
                  if (date) {
                    form.setValue("travelDate", format(date, "yyyy-MM-dd"), {
                      shouldValidate: true,
                    });
                    setTravelOpen(false);
                  }
                }}
              />
            </PopoverContent>
          </Popover>
          {errors.travelDate ? (
            <p className="text-xs text-destructive font-medium">
              {errors.travelDate.message}
            </p>
          ) : null}
        </div>

        {/* Passengers Stepper (Origin UI style) */}
        <div className="space-y-1.5">
          <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Passengers *
          </span>
          <div className="flex h-11 items-center justify-between rounded-xl border border-input bg-card px-2">
            <button
              type="button"
              aria-label="Decrease passengers"
              onClick={() =>
                form.setValue("passengers", Math.max(1, passengers - 1), {
                  shouldValidate: true,
                })
              }
              className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-secondary text-foreground cursor-pointer"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="text-sm font-bold tabular-nums">
              {passengers} {passengers === 1 ? "Guest" : "Guests"}
            </span>
            <button
              type="button"
              aria-label="Increase passengers"
              onClick={() =>
                form.setValue("passengers", Math.min(60, passengers + 1), {
                  shouldValidate: true,
                })
              }
              className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-secondary text-foreground cursor-pointer"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        {!isQuick ? (
          <>
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Return Date (Optional)
              </span>
              <Popover open={returnOpen} onOpenChange={setReturnOpen}>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full justify-start text-left font-normal h-11 px-3.5"
                  >
                    <CalendarIcon className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className={!parsedReturnDate ? "text-muted-foreground" : ""}>
                      {parsedReturnDate
                        ? format(parsedReturnDate, "dd MMM yyyy")
                        : "Select return date"}
                    </span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={parsedReturnDate}
                    disabled={{
                      before:
                        parsedTravelDate ??
                        new Date(new Date().setHours(0, 0, 0, 0)),
                    }}
                    onSelect={(date) => {
                      form.setValue(
                        "returnDate",
                        date ? format(date, "yyyy-MM-dd") : "",
                        { shouldValidate: true }
                      );
                      setReturnOpen(false);
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Trip Type
              </span>
              <Select
                value={tripTypeVal}
                onValueChange={(val) =>
                  form.setValue(
                    "tripType",
                    val as (typeof tripTypeValues)[number]
                  )
                }
              >
                <SelectTrigger aria-label="Select trip type">
                  <SelectValue placeholder="Choose trip type" />
                </SelectTrigger>
                <SelectContent>
                  {tripTypeValues.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </>
        ) : null}

        <div className={cn("space-y-1.5", isQuick ? "sm:col-span-2" : "sm:col-span-2")}>
          <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Preferred Vehicle
          </span>
          <Select
            value={vehiclePrefVal}
            onValueChange={(val) => form.setValue("vehiclePreference", val)}
          >
            <SelectTrigger aria-label="Select preferred vehicle">
              <SelectValue placeholder="Select preferred vehicle" />
            </SelectTrigger>
            <SelectContent>
              {vehicleOptions.map((opt) => (
                <SelectItem key={opt} value={opt}>
                  {opt}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {!isQuick ? (
          <div className="space-y-1.5 sm:col-span-2">
            <label
              htmlFor={`message-${source}`}
              className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
            >
              Itinerary Notes / Special Requests (Optional)
            </label>
            <Textarea
              id={`message-${source}`}
              placeholder="e.g., Early 5:30 AM pickup near Tumkur Road, visiting Belur & Halebidu with senior citizens."
              {...form.register("message")}
            />
          </div>
        ) : null}
      </div>

      <Button
        type="submit"
        variant="accent"
        size="lg"
        disabled={submitting}
        className="relative overflow-hidden w-full text-base font-bold"
      >
        <span
          aria-hidden="true"
          className="shimmer-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Sending Quote Request...</span>
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            <span>Get a Free Quote</span>
          </>
        )}
      </Button>

      <p className="text-[11px] text-center text-muted-foreground">
        No online payment required. Direct confirmation &amp; clear fare shared by{" "}
        <span className="font-semibold text-foreground">Vedhamya Tours N Travels</span>.
      </p>
    </form>
  );
}
