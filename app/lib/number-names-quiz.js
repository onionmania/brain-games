import { powerName, selectExponent } from "./number-names.js";
export const QUIZ_COUNTS = [5, 10, 20];
export const MIN_QUIZ_EXP = 6;
export const MAX_QUIZ_EXP = 120;
export function applyQuizAnswer(state, choice, mode) {
  if (state.selected !== null || state.wrongChoices.has(choice) || !state.question.choices.includes(choice)) return state;
  const correct = choice === state.question.answer;
  return {
    ...state,
    scores: state.scores.map((score, i) => i === state.currentPlayer ? correct ? score + 1 : Math.max(0, score - 1) : score),
    selected: correct || mode === "reveal" ? choice : null,
    wrongChoices: !correct && mode === "continue" ? new Set(state.wrongChoices).add(choice) : state.wrongChoices,
    currentPlayer: !correct && mode === "continue" ? (state.currentPlayer + 1) % state.scores.length : state.currentPlayer
  };
}
function shuffle(items, random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export function createNumberNameQuestion(value, random = Math.random) {
  const exp = selectExponent(value);
  const answer = powerName(exp).full;
  const nearby = Array.from({ length: 19 }, (_, i) => exp + i - 9).filter((e) => e >= (exp >= MIN_QUIZ_EXP ? MIN_QUIZ_EXP : 0) && e <= MAX_QUIZ_EXP && Number.isSafeInteger(e) && e !== exp);
  const distractorExps = shuffle(nearby, random).filter((e) => powerName(e).full !== answer).slice(0, 4);
  const choiceExps = shuffle([exp, ...distractorExps], random);
  return { exp, answer, choices: choiceExps.map((e) => powerName(e).full), choiceExps };
}
export function randomQuizExp(random = Math.random) {
  return MIN_QUIZ_EXP + Math.floor(random() * (MAX_QUIZ_EXP - MIN_QUIZ_EXP + 1));
}
export function createNumberNameQuiz(count, random = Math.random) {
  const exponents = shuffle(
    Array.from({ length: MAX_QUIZ_EXP - MIN_QUIZ_EXP + 1 }, (_, i) => i + MIN_QUIZ_EXP),
    random
  );
  return exponents.slice(0, count).map((exp) => createNumberNameQuestion(exp, random));
}
