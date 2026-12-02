# Requirements: RepairAtlas

## Introduction
RepairAtlas helps people diagnose and fix broken electronics and household appliances. A user photographs the device and describes the problem. Gemini identifies the device and likely causes, a deterministic danger check decides whether a home repair is safe, short yes/no questions narrow the cause, and real iFixit guides give the repair steps.

## Requirement 1: Photo and problem intake
**User story:** As a person with a broken device, I want to take or upload a photo and describe the problem, so that the app knows what it is looking at.

1. WHEN the user picks a JPEG, PNG, WebP or HEIC photo up to 15 MB THEN the system SHALL resize it in the browser to at most 1024 px on the long side and show a preview.
2. IF the file is not a supported image or is larger than 15 MB THEN the system SHALL reject it and say why.
3. WHEN the user is on a phone THEN the system SHALL offer the rear camera directly.
4. The system SHALL require a photo, a description of at least 5 characters, or both, before diagnosis.
5. The description SHALL be limited to 1000 characters.

## Requirement 2: AI diagnosis
**User story:** As a user, I want the app to tell me what my device is and what is probably wrong, so that I know where to start.

1. WHEN the user submits THEN the system SHALL send the photo and description to Gemini in one request and return the device name, category, a one-line summary, 2–4 likely causes with likelihoods, 2–3 yes/no questions, hazard flags and part locations.
2. The system SHALL validate the AI reply against a schema, clamp numbers into range, and drop references to unknown causes.
3. IF the AI reply is invalid or the AI service fails THEN the system SHALL show a clear error and let the user retry.
4. IF the primary model is rate-limited, overloaded or takes longer than 25 seconds THEN the system SHALL retry once with the fallback model, and the whole request SHALL finish within 60 seconds.
5. The Gemini API key SHALL stay on the server and never appear in responses or logs.
6. The diagnose endpoint SHALL limit each IP address to 8 requests per 5 minutes.

## Requirement 3: Danger check
**User story:** As a user, I want to be stopped before I attempt a dangerous repair, so that I do not get hurt.

1. The system SHALL compute the danger level (OK, CAUTION, STOP) with deterministic rules over the device category, the device name, the user's description and the AI hazard flags.
2. AI hazard flags SHALL only raise the level, never lower it.
3. WHEN the device is a microwave oven, CRT TV or monitor, or gas appliance THEN the level SHALL be STOP.
4. WHEN the description or flags mention a swollen or damaged battery, smoke, burning, sparks, fire, melting, electric shock, exposed wires, a gas leak or refrigerant THEN the level SHALL be STOP.
5. WHEN the device runs on mains power or contains a lithium battery THEN the level SHALL be at least CAUTION with power-off advice.
6. WHEN the level is STOP THEN the system SHALL show the reasons and what to do now, and SHALL NOT show repair steps or AI repair tips.

## Requirement 4: Doctor questions
**User story:** As a user, I want to answer a few quick questions, so that the most likely cause rises to the top.

1. The system SHALL show each question with Yes, No and Not sure answers.
2. WHEN the user answers THEN the system SHALL re-rank causes locally without another AI call.
3. A "Yes" SHALL raise the causes the question favours for yes and lower those it favours for no; "No" SHALL do the reverse; "Not sure" SHALL change nothing.
4. Likelihoods SHALL always add up to 100% and be shown as whole percentages.

## Requirement 5: iFixit repair guides
**User story:** As a user, I want real, tested repair steps, so that I can trust what I am doing.

1. WHEN the user opens a cause THEN the system SHALL search iFixit with that cause's search phrase and show up to 5 matching guides.
2. WHEN the user opens a guide THEN the system SHALL show its steps as a checklist with images, difficulty and time.
3. Every iFixit step SHALL be labelled "From iFixit", and the guide SHALL credit its author, link to the original and state the CC BY-NC-SA licence.
4. Every AI-written step SHALL be labelled "AI tip".
5. The system SHALL convert iFixit HTML to plain text and SHALL NOT inject HTML into the page.
6. IF iFixit has no matching guide or is unreachable THEN the system SHALL say so and still show the AI quick check.
7. The system SHALL cache iFixit responses on the server.

## Requirement 6: Point at the part
**User story:** As a beginner, I want the app to show me where the suspect part is on my own photo, so that I know what to look at.

1. WHEN the AI returns part locations THEN the system SHALL draw labelled boxes on the user's photo for one cause at a time: the cause the user chose to show, else the cause being repaired, else the most likely cause that has boxes.
2. Each cause SHALL have at most 2 boxes, and boxes SHALL be clamped to the photo.
3. Causes with boxes SHALL offer a "Show on photo" control.
4. The boxes SHALL stay aligned with the photo when the layout changes size.
5. WHEN the danger level is STOP THEN the system SHALL NOT draw boxes.

## Requirement 7: Fix-or-recycle verdict and revival counter
**User story:** As a user, I want to know whether a repair is worth my time and money, so that I don't waste either.

1. The AI SHALL estimate, per cause, the difficulty (iFixit's five-step scale), the part cost compared with a new device (none, small, medium, large) and the minutes needed.
2. The system SHALL compute the verdict with fixed rules: large part cost means "Probably not worth fixing"; very difficult, or difficult with a medium-cost part, means "Get a repair shop quote"; difficult with a cheap part, or moderate with a medium-cost part, means "Worth a try"; everything else means "Worth fixing".
3. WHEN an iFixit guide is open THEN its difficulty and time SHALL replace the AI estimates, and each value SHALL say whether it came from iFixit or the AI.
4. WHEN the verdict is "Probably not worth fixing" THEN the system SHALL show safe recycling advice and links to find a repair shop or e-waste recycling.
5. WHEN the user reports that the device works again THEN the system SHALL show an "It's alive!" message and add one to a counter stored only in that browser.

## Requirement 8: Sample patients
**User story:** As a judge or visitor without a broken device, I want to try the lab in one click, so that I can see the whole flow even when the AI is busy.

1. The intake screen SHALL offer sample patients with a photo and a description.
2. Opening a sample SHALL NOT call the AI. It SHALL use a saved result from a real AI diagnosis and say so on screen.
3. The danger check SHALL run live on the saved result, using the current rules.
4. At least one sample SHALL produce STOP, so the danger check can be demonstrated.
