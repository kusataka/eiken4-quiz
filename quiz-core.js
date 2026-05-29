(function (root) {
  function shuffle(items, random) {
    const copy = items.slice();
    const rand = random || Math.random;
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function buildChoices(question, allQuestions, random) {
    const customDistractors = question.distractors || (root.QUIZ_DISTRACTORS && root.QUIZ_DISTRACTORS[question.id]) || [];
    if (customDistractors.length >= 3) {
      return shuffle([question.answer, ...customDistractors.slice(0, 3)], random);
    }

    const sameUnit = allQuestions
      .filter((item) => item.id !== question.id && item.unit === question.unit)
      .map((item) => item.answer);
    const other = allQuestions
      .filter((item) => item.id !== question.id && item.unit !== question.unit)
      .map((item) => item.answer);
    const pool = Array.from(new Set([...sameUnit, ...other])).filter(Boolean);
    const wrongChoices = shuffle(pool, random).filter((answer) => answer !== question.answer).slice(0, 3);
    return shuffle([question.answer, ...wrongChoices], random);
  }

  function isCorrectAnswer(question, selectedAnswer) {
    return question.answer === selectedAnswer;
  }

  const api = { buildChoices, isCorrectAnswer, shuffle };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.QuizCore = api;
})(typeof window !== "undefined" ? window : globalThis);
