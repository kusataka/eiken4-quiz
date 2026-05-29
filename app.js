(function () {
  const stateKey = "eiken4-quiz-progress-v1";
  const allLabel = "全部";
  const els = {
    unitSelect: document.getElementById("unitSelect"),
    levelSelect: document.getElementById("levelSelect"),
    modeAll: document.getElementById("modeAll"),
    modeMiss: document.getElementById("modeMiss"),
    doneCount: document.getElementById("doneCount"),
    totalCount: document.getElementById("totalCount"),
    unitBadge: document.getElementById("unitBadge"),
    levelBadge: document.getElementById("levelBadge"),
    question: document.getElementById("question"),
    choices: document.getElementById("choices"),
    resultPanel: document.getElementById("resultPanel"),
    result: document.getElementById("result"),
    answer: document.getElementById("answer"),
    note: document.getElementById("note"),
    nextButton: document.getElementById("nextButton"),
    shuffleButton: document.getElementById("shuffleButton"),
    resetButton: document.getElementById("resetButton")
  };

  let mode = "all";
  let order = [];
  let index = 0;
  let answered = false;
  let progress = loadProgress();

  function loadProgress() {
    try {
      return JSON.parse(localStorage.getItem(stateKey)) || {};
    } catch (_) {
      return {};
    }
  }

  function saveProgress() {
    localStorage.setItem(stateKey, JSON.stringify(progress));
  }

  function unique(values) {
    return [allLabel, ...Array.from(new Set(values))];
  }

  function fillSelect(select, values) {
    select.innerHTML = "";
    values.forEach((value) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      select.appendChild(option);
    });
  }

  function filteredQuestions() {
    const unit = els.unitSelect.value;
    const level = els.levelSelect.value;
    return window.QUIZ_QUESTIONS.filter((q) => {
      const byUnit = unit === allLabel || q.unit === unit;
      const byLevel = level === allLabel || q.level === level;
      const byMode = mode === "all" || progress[q.id]?.last === "wrong";
      return byUnit && byLevel && byMode;
    });
  }

  function rebuild() {
    const questions = filteredQuestions();
    order = window.QuizCore.shuffle(questions.map((q) => q.id));
    index = 0;
    render();
  }

  function currentQuestion() {
    const id = order[index];
    return window.QUIZ_QUESTIONS.find((q) => q.id === id) || null;
  }

  function renderChoices(q) {
    els.choices.innerHTML = "";
    window.QuizCore.buildChoices(q, window.QUIZ_QUESTIONS).forEach((choice, choiceIndex) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "choice";
      button.dataset.answer = choice;
      button.innerHTML = `<span>${choiceIndex + 1}</span><strong>${choice}</strong>`;
      button.addEventListener("click", () => answer(choice, button));
      els.choices.appendChild(button);
    });
  }

  function render() {
    const questions = filteredQuestions();
    els.totalCount.textContent = String(questions.length);
    els.doneCount.textContent = String(index + (questions.length ? 1 : 0));
    answered = false;
    els.nextButton.disabled = true;
    els.resultPanel.hidden = true;

    if (!questions.length) {
      els.unitBadge.textContent = "復習なし";
      els.levelBadge.textContent = "";
      els.question.textContent = "この条件の問題はありません";
      els.choices.innerHTML = "";
      els.answer.textContent = "";
      els.note.textContent = "";
      return;
    }

    const q = currentQuestion();
    els.unitBadge.textContent = q.unit;
    els.levelBadge.textContent = q.level;
    els.question.textContent = q.question;
    els.answer.textContent = "";
    els.note.textContent = "";
    renderChoices(q);
  }

  function answer(selectedAnswer, selectedButton) {
    if (answered) return;
    const q = currentQuestion();
    if (!q) return;

    answered = true;
    const correct = window.QuizCore.isCorrectAnswer(q, selectedAnswer);
    progress[q.id] = {
      last: correct ? "right" : "wrong",
      count: (progress[q.id]?.count || 0) + 1,
      at: new Date().toISOString()
    };
    saveProgress();

    Array.from(els.choices.children).forEach((button) => {
      button.disabled = true;
      if (button.dataset.answer === q.answer) button.classList.add("correct");
    });
    selectedButton.classList.add(correct ? "selected-correct" : "selected-wrong");

    els.result.textContent = correct ? "○ 正解" : "× もう一歩";
    els.result.className = correct ? "result ok" : "result ng";
    els.answer.textContent = `答え: ${q.answer}`;
    els.note.textContent = q.note;
    els.resultPanel.hidden = false;
    els.nextButton.disabled = false;
  }

  function next() {
    if (!order.length) return;
    if (mode === "miss" && currentQuestion() && progress[currentQuestion().id]?.last === "right") {
      order.splice(index, 1);
      if (!order.length) {
        rebuild();
        return;
      }
      index = Math.min(index, order.length - 1);
    } else {
      index = (index + 1) % order.length;
    }
    render();
  }

  fillSelect(els.unitSelect, unique(window.QUIZ_QUESTIONS.map((q) => q.unit)));
  fillSelect(els.levelSelect, unique(window.QUIZ_QUESTIONS.map((q) => q.level)));

  els.unitSelect.addEventListener("change", rebuild);
  els.levelSelect.addEventListener("change", rebuild);
  els.nextButton.addEventListener("click", next);
  els.shuffleButton.addEventListener("click", rebuild);
  els.resetButton.addEventListener("click", () => {
    if (confirm("記録をリセットしますか？")) {
      progress = {};
      saveProgress();
      rebuild();
    }
  });
  els.modeAll.addEventListener("click", () => {
    mode = "all";
    els.modeAll.classList.add("active");
    els.modeMiss.classList.remove("active");
    rebuild();
  });
  els.modeMiss.addEventListener("click", () => {
    mode = "miss";
    els.modeMiss.classList.add("active");
    els.modeAll.classList.remove("active");
    rebuild();
  });

  rebuild();
})();
