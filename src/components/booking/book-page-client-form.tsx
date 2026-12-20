"use client";

import { useSearchParams } from "next/navigation";
import { EnquiryForm } from "@/components/booking/enquiry-form";
import { tripTypeValues } from "@/lib/validations";

export function BookPageClientForm({
  phone,
  vehicleOptions,
}: {
  phone: string;
  vehicleOptions: string[];
}) {
  const searchParams = useSearchParams();
  const rawDestination = searchParams.get("destination") || "";
  const rawVehicle = searchParams.get("vehicle") || vehicleOptions[0] || "Toyota Innova Crysta";
  const rawTripType = searchParams.get("tripType") || "Outstation Round Trip";

  const validTripType = tripTypeValues.includes(
    rawTripType as (typeof tripTypeValues)[number]
  )
    ? (rawTripType as (typeof tripTypeValues)[number])
    : "Outstation Round Trip";

  const mergedOptions = vehicleOptions.includes(rawVehicle)
    ? vehicleOptions
    : [rawVehicle, ...vehicleOptions];

  return (
    <EnquiryForm
      variant="full"
      phone={phone}
      vehicleOptions={mergedOptions}
      defaultDestination={rawDestination}
      defaultVehicle={rawVehicle}
      defaultTripType={validTripType}
      source="book-page"
    />
  );
}
