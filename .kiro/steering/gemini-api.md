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
- The stable v1 API wants `input` as steps: `[{ type: 'user_input', content: [textPart, imagePart] }]`. Plain content arrays only work on v1beta and fail with a 400 on v1.
- Models: primary `gemini-3.5-flash-lite` (about 3 s per diagnosis, thinking `minimal`), fallback `gemini-3.1-flash-lite`. `gemini-4-hydrogen` was tested and rejected as the default: often overloaded (503), 20 requests/day on the free tier, and it does not support `minimal` thinking. Override with `GEMINI_MODEL`, `GEMINI_FALLBACK_MODEL` and `GEMINI_THINKING_LEVEL`.
- Pass `{ timeout_ms: 25000, retries: { strategy: 'none' } }` as request options. The SDK's default retries turned one overloaded call into a 2.5-minute wait.
- Free-tier limits are per project, not per key. Do not rotate keys or accounts to get around them.
