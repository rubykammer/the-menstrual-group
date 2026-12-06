import { describe, expect, it } from "vitest";
import { quizResult, quizzes } from "@/lib/quizzes";
import { readingFor, scoreAnswers } from "@/lib/quiz-results";

const quiz = quizzes[0];
const correct = quiz.questions.map((q) => q.answer);

describe("quiz content", () => {
  it.each(quizzes)("$slug has valid answers and further reading", (q) => {
    expect(q.questions.length).toBeGreaterThan(0);
    q.questions.forEach((question, index) => {
      expect(question.answer).toBeGreaterThanOrEqual(0);
      expect(question.answer).toBeLessThan(question.options.length);
      expect(readingFor(q, index)).not.toBeNull();
    });
  });
});

describe("scoreAnswers", () => {
  it("scores full marks", () => {
    expect(scoreAnswers(quiz, correct)).toEqual({
      score: correct.length,
      total: correct.length,
      answers: correct,
    });
  });

  it("counts only the right answers", () => {
    const answers = [...correct];
    answers[0] = (answers[0] + 1) % quiz.questions[0].options.length;
    expect(scoreAnswers(quiz, answers)?.score).toBe(correct.length - 1);
  });

  it("rejects answers that don't fit the quiz", () => {
    expect(scoreAnswers(quiz, "nope")).toBeNull();
    expect(scoreAnswers(quiz, correct.slice(1))).toBeNull();
    expect(scoreAnswers(quiz, [...correct, 0])).toBeNull();
    expect(scoreAnswers(quiz, correct.map(() => -1))).toBeNull();
    expect(scoreAnswers(quiz, correct.map(() => 0.5))).toBeNull();
    expect(scoreAnswers(quiz, correct.map(() => 99))).toBeNull();
  });
});

describe("quizResult", () => {
  it("picks a message by score", () => {
    expect(quizResult(5, 5).heading).toBe("You're a natural.");
    expect(quizResult(3, 5).heading).toBe("You're nearly there.");
    expect(quizResult(2, 5).heading).toBe("A great place to start.");
  });
});
