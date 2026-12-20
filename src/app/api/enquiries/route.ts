import { NextRequest, NextResponse } from "next/server";
import { enquirySubmissionSchema } from "@/lib/validations";
import { getAdminFirestoreAsync } from "@/lib/firebase/admin";
import { checkRateLimit } from "@/lib/rate-limit";
import { buildEnquiryWhatsAppMessage, buildWhatsAppHref } from "@/lib/utils";
import { getSiteSettings } from "@/lib/data/repository";

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]!.trim();
  }
  return req.headers.get("x-real-ip") || "unknown";
}

function generateReferenceCode(): string {
  const suffix = Math.floor(1000 + Math.random() * 9000);
  const ts = Date.now().toString(36).slice(-3).toUpperCase();
  return `VTT-${ts}${suffix}`;
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`enquiry:${ip}`, 8, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error:
            "Too many requests in a short time. Please call or WhatsApp us directly for immediate help.",
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = enquirySubmissionSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          error: firstIssue?.message || "Please check the form fields.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Honeypot triggered — pretend success without persisting bot spam
    if (data.website && data.website.trim().length > 0) {
      return NextResponse.json({
        ok: true,
        referenceCode: "VTT-SUBMITTED",
      });
    }

    const settings = await getSiteSettings();
    const referenceCode = generateReferenceCode();
    const nowIso = new Date().toISOString();

    const db = await getAdminFirestoreAsync().catch(() => null);
    if (db) {
      const { FieldValue } = await import("firebase-admin/firestore");
      const customerId = `cust_${data.mobile}`;
      const customerRef = db.collection("customers").doc(customerId);
      const enquiryRef = db.collection("enquiries").doc();

      await db.runTransaction(async (tx) => {
        const custSnap = await tx.get(customerRef);
        if (!custSnap.exists) {
          tx.set(customerRef, {
            name: data.name,
            mobile: data.mobile,
            lastPickup: data.pickup,
            lastDestination: data.destination,
            enquiryCount: 1,
            lastEnquiryAt: nowIso,
            notes: "",
            createdAt: nowIso,
            updatedAt: nowIso,
          });
        } else {
          tx.update(customerRef, {
            name: data.name,
            lastPickup: data.pickup,
            lastDestination: data.destination,
            enquiryCount: FieldValue.increment(1),
            lastEnquiryAt: nowIso,
            updatedAt: nowIso,
          });
        }

        tx.set(enquiryRef, {
          referenceCode,
          customerId,
          name: data.name,
          mobile: data.mobile,
          pickup: data.pickup,
          destination: data.destination,
          travelDate: data.travelDate,
          returnDate: data.returnDate || "",
          passengers: data.passengers,
          vehiclePreference: data.vehiclePreference,
          tripType: data.tripType,
          message: data.message || "",
          status: "New",
          quotedAmount: "",
          assignedVehicleId: "",
          assignedVehicleName: "",
          assignedDriverId: "",
          assignedDriverName: "",
          assignedDriverPhone: "",
          notes: "",
          source: data.source || "book-page",
          createdAt: nowIso,
          updatedAt: nowIso,
        });
      });
    }

    const whatsappMessage = buildEnquiryWhatsAppMessage({
      name: data.name,
      pickup: data.pickup,
      destination: data.destination,
      travelDate: data.travelDate,
      returnDate: data.returnDate,
      passengers: data.passengers,
      vehiclePreference: data.vehiclePreference,
      tripType: data.tripType,
      referenceCode,
    });

    const whatsappUrl = buildWhatsAppHref(settings.whatsappNumber, whatsappMessage);

    return NextResponse.json({
      ok: true,
      mode: db ? "firestore" : "seed-preview",
      referenceCode,
      whatsappUrl,
    });
  } catch (err) {
    console.error("Enquiry submission error:", err);
    return NextResponse.json(
      { error: "Unable to submit enquiry right now. Please call or WhatsApp us." },
      { status: 500 }
    );
  }
}
