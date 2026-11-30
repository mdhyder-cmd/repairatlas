import type { Answer, Question } from "@/lib/schema";

const OPTIONS: { value: Answer; label: string }[] = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "unsure", label: "Not sure" },
];

export function DoctorQuestions({
  questions,
  answers,
  onAnswer,
}: {
  questions: Question[];
  answers: Record<string, Answer | undefined>;
  onAnswer: (questionId: string, answer: Answer) => void;
}) {
  if (questions.length === 0) return null;

  return (
    <ol className="space-y-5">
      {questions.map((q, i) => (
        <li key={q.id}>
          <fieldset>
            <legend className="text-lg font-bold leading-snug">
              <span className="mr-2 text-bone-faint tabular-nums">{i + 1}.</span>
              {q.text}
            </legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {OPTIONS.map((o) => {
                const checked = answers[q.id] === o.value;
                return (
                  <label
                    key={o.value}
                    className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border px-5 font-bold transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-volt ${
                      checked
                        ? "border-volt bg-volt text-volt-ink"
                        : "border-seam text-bone-dim hover:border-bone-faint hover:text-bone"
                    }`}
                  >
                    <input
                      type="radio"
                      name={q.id}
                      value={o.value}
                      checked={checked}
                      onChange={() => onAnswer(q.id, o.value)}
                      className="sr-only"
                    />
                    {o.label}
                  </label>
                );
              })}
            </div>
          </fieldset>
        </li>
      ))}
    </ol>
  );
}
