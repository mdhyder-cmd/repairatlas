import { z } from "zod";

export const DEVICE_CATEGORIES = [
  "phone",
  "tablet",
  "laptop",
  "desktop_pc",
  "tv_monitor",
  "crt_tv",
  "audio",
  "game_console",
  "camera",
  "charger_power_adapter",
  "battery_pack",
  "e_bike_scooter",
  "small_kitchen_appliance",
  "microwave_oven",
  "washing_machine",
  "refrigerator",
  "air_conditioner",
  "large_appliance",
  "gas_appliance",
  "heater",
  "fan",
  "lighting",
  "power_tool",
  "other",
] as const;

export const HAZARDS = [
  "swollen_battery",
  "damaged_lithium_battery",
  "mains_voltage_inside",
  "high_voltage_capacitor",
  "microwave_magnetron",
  "crt_high_voltage",
  "gas_line",
  "refrigerant",
  "smoke_or_burning",
  "exposed_wiring",
  "water_and_electricity",
  "sharp_glass",
  "heavy_object",
] as const;

/** Same scale iFixit uses for its guides. */
export const DIFFICULTIES = ["very_easy", "easy", "moderate", "difficult", "very_difficult"] as const;

/** Price of the replacement part compared with buying a new device. */
export const PART_COSTS = ["none", "small", "medium", "large"] as const;

export type DeviceCategory = (typeof DEVICE_CATEGORIES)[number];
export type Hazard = (typeof HAZARDS)[number];
export type Difficulty = (typeof DIFFICULTIES)[number];
export type PartCost = (typeof PART_COSTS)[number];

/**
 * Shape we ask Gemini for. It is deliberately loose (no numeric bounds) because
 * bounds make constrained decoding slower; `cleanDiagnosis` enforces them.
 */
export const AiDiagnosisSchema = z.object({
  device: z.object({
    name: z.string().describe("Specific device name, e.g. 'Philips HD9220 air fryer' or 'Android phone'."),
    category: z.enum(DEVICE_CATEGORIES),
    confidence: z.number().describe("0 to 1: how sure you are about the device."),
  }),
  summary: z.string().describe("One plain sentence on what is most likely wrong."),
  hazards: z.array(z.enum(HAZARDS)).describe("Every hazard visible in the photo or implied by the description."),
  causes: z
    .array(
      z.object({
        id: z.string().describe("Short slug, e.g. 'blown-fuse'."),
        title: z.string().describe("Cause in 2 to 6 words."),
        why: z.string().describe("One sentence linking the symptoms to this cause."),
        likelihood: z.number().describe("0 to 1."),
        ifixitQuery: z.string().describe("2 to 5 words to search iFixit guides, e.g. 'iPhone 13 battery replacement'."),
        quickCheck: z.string().describe("One safe check a beginner can do without opening the device."),
        difficulty: z.enum(DIFFICULTIES).describe("How hard the fix is for a beginner with basic tools."),
        partCost: z
          .enum(PART_COSTS)
          .describe(
            "Replacement part price compared with a new device: none (no part needed), small (under about 15%), medium (15 to 50%), large (over 50%).",
          ),
        minutes: z.number().describe("Rough minutes a beginner needs for the fix."),
      }),
    )
    .describe("2 to 4 likely causes, most likely first."),
  questions: z
    .array(
      z.object({
        id: z.string(),
        text: z.string().describe("A yes/no question a non-expert can answer by looking or listening."),
        yesFavors: z.array(z.string()).describe("Cause ids made more likely by 'yes'."),
        noFavors: z.array(z.string()).describe("Cause ids made more likely by 'no'."),
      }),
    )
    .describe("2 to 3 questions that best tell the causes apart."),
  parts: z
    .array(
      z.object({
        causeId: z.string(),
        label: z.string().describe("Part name, e.g. 'Charging port'."),
        box: z.array(z.number()).describe("[ymin, xmin, ymax, xmax] normalised to 0-1000. Only for parts visible in the photo."),
      }),
    )
    .describe("Visible parts related to the causes. Empty if there is no photo or none are visible."),
});

export type AiDiagnosis = z.infer<typeof AiDiagnosisSchema>;

export type Cause = AiDiagnosis["causes"][number];
export type Question = AiDiagnosis["questions"][number];
export type Part = Omit<AiDiagnosis["parts"][number], "box"> & {
  box: [number, number, number, number];
};

export type Diagnosis = Omit<AiDiagnosis, "parts"> & { parts: Part[] };

export const SUPPORTED_UPLOAD_MIME = ["image/jpeg", "image/png", "image/webp"] as const;

export const DiagnoseRequestSchema = z
  .object({
    image: z
      .object({
        data: z.string().min(1).max(3_000_000),
        mimeType: z.enum(SUPPORTED_UPLOAD_MIME),
      })
      .optional(),
    description: z.string().trim().max(1000).default(""),
  })
  .refine((v) => v.image !== undefined || v.description.length >= 5, {
    message: "Add a photo or describe the problem in a few words.",
  });

export type DiagnoseRequest = z.infer<typeof DiagnoseRequestSchema>;

export type SafetyLevel = "ok" | "caution" | "stop";

export type SafetyFinding = {
  ruleId: string;
  level: SafetyLevel;
  reason: string;
  advice: string;
};

export type SafetyVerdict = {
  level: SafetyLevel;
  findings: SafetyFinding[];
};

export type DiagnoseResponse = {
  diagnosis: Diagnosis;
  safety: SafetyVerdict;
  model: string;
};

export type Answer = "yes" | "no" | "unsure";
