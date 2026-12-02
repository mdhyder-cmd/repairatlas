import type { Diagnosis } from "./schema";
import fan from "@/samples/fan.json";
import phoneScreen from "@/samples/phone-screen.json";
import swollenBattery from "@/samples/swollen-battery.json";
import toaster from "@/samples/toaster.json";

/**
 * Demo patients with saved results from a real Gemini diagnosis
 * (captured by scripts/capture-samples.mjs). They let anyone try the lab
 * instantly, even when the AI is busy. The danger check is NOT saved: it is
 * recomputed from the current rules every time a sample is opened.
 */
export type Sample = {
  id: string;
  label: string;
  photo: string;
  description: string;
  model: string;
  capturedAt: string;
  diagnosis: Diagnosis;
};

type Fixture = Omit<Sample, "label" | "photo" | "diagnosis"> & { diagnosis: unknown };

const make = (fixture: Fixture, label: string): Sample => ({
  ...fixture,
  label,
  photo: `/samples/${fixture.id}.jpg`,
  // Shape is checked in samples.test.ts against the AI schema.
  diagnosis: fixture.diagnosis as Diagnosis,
});

export const SAMPLES: readonly Sample[] = [
  make(toaster, "Cold toaster"),
  make(phoneScreen, "Cracked screen"),
  make(fan, "Wobbly fan"),
  make(swollenBattery, "Swollen battery"),
];
