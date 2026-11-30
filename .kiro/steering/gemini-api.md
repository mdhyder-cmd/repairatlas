---
inclusion: fileMatch
fileMatchPattern: 'src/lib/{gemini,diagnose}*'
---

# Gemini API guidelines

- Check current docs before changing Gemini code: https://aistudio.google.com/llms.txt (add `.md` to any docs URL for Markdown).
- Use `@google/genai` and `client.interactions.create({ model, system_instruction, input, response_format, store: false })`. Read the reply from `interaction.output_text`.
- Structured output: `response_format: { type: 'text', mime_type: 'application/json', schema }` with a schema made by `z.toJSONSchema()`. Always validate the reply with Zod afterwards.
- Images go in `input` as `{ type: 'image', data: <base64>, mime_type: 'image/jpeg' }`.
- Bounding boxes are `[ymin, xmin, ymax, xmax]` normalised to 0–1000.
- Models: primary `gemini-4-hydrogen` (free tier), fallback `gemini-3.5-flash-lite`. Both are overridable with `GEMINI_MODEL` and `GEMINI_FALLBACK_MODEL`.
- Free-tier limits are per project, not per key. Do not rotate keys or accounts to get around them.
