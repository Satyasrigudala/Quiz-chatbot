const messages = document.getElementById("messages");

let currentQuestion = null;
let score = 0;
let questionCount = 0;
let totalQuestions = 10;

// 🧠 Bot message
function botMessage(text) {
  messages.innerHTML += `<div class="bot">${text}</div>`;
  messages.scrollTop = messages.scrollHeight;
}

// 🧠 User message
function userMessage(text) {
  messages.innerHTML += `<div class="user">${text}</div>`;
  messages.scrollTop = messages.scrollHeight;
}

// 🧠 Decode HTML
function decodeHTML(html) {
  var txt = document.createElement("textarea");
  txt.innerHTML = html;
  return txt.value;
}

// 💡 Explanation generator
function getExplanation(answer) {
  if (answer.includes("html")) {
    return "HTML (HyperText Markup Language) is used to structure web pages using elements like headings, paragraphs, and links.";
  }
  if (answer.includes("css")) {
    return "CSS (Cascading Style Sheets) is used to style web pages by controlling layout, colors, and fonts.";
  }
  if (answer.includes("cpu")) {
    return "CPU (Central Processing Unit) is the brain of the computer that executes instructions and processes data.";
  }
  if (answer.includes("ram")) {
    return "RAM (Random Access Memory) is temporary memory used to store data while programs are running.";
  }
  if (answer.includes("python")) {
    return "Python is a high-level programming language known for its simplicity and readability.";
  }

  return "This is the correct answer based on computer science concepts.";
}

// 🚀 Fetch question
async function getQuestion() {

  // 🎯 Stop after limit
  if (questionCount >= totalQuestions) {
    botMessage("🎉 Quiz finished!");
    botMessage("🏆 Final Score: " + score + "/" + totalQuestions);
    botMessage("👉 Type 'restart' to play again 🔁");
    currentQuestion = null;
    return;
  }

  questionCount++;

  const res = await fetch("https://opentdb.com/api.php?amount=1&category=18&type=multiple");
  const data = await res.json();

  const q = data.results[0];

  const options = [...q.incorrect_answers, q.correct_answer];
  options.sort(() => Math.random() - 0.5);

  currentQuestion = {
    question: decodeHTML(q.question),
    answer: q.correct_answer.toLowerCase(),
    options: options.map(opt => decodeHTML(opt))
  };

  // correct index
  currentQuestion.correctIndex = currentQuestion.options.findIndex(
    opt => opt.toLowerCase() === currentQuestion.answer
  );

  // explanation
  currentQuestion.explanation = getExplanation(currentQuestion.answer);

  showQuestion();
}

// 📢 Show question
function showQuestion() {
  botMessage(`Q${questionCount}: ${currentQuestion.question}`);

  currentQuestion.options.forEach((opt, i) => {
    botMessage(`${i + 1}. ${opt}`);
  });

  botMessage("👉 Type option number (1-4) or answer");
}

// 💬 Handle input
function send() {
  const input = document.getElementById("input");
  const text = input.value.trim().toLowerCase();

  if (text === "") return;

  userMessage(input.value);

  // 🔁 Restart
  if (text === "restart") {
    score = 0;
    questionCount = 0;
    botMessage("🔁 Quiz restarted!");
    getQuestion();
    input.value = "";
    return;
  }

  if (currentQuestion) {

    // 🔢 Number input
    if (!isNaN(text)) {
      const selected = parseInt(text) - 1;

      if (selected === currentQuestion.correctIndex) {
        botMessage("Correct ✅");
        score++;
      } else {
        botMessage("Wrong ❌");
      }
    }

    // ✍️ Text input
    else if (text.includes(currentQuestion.answer)) {
      botMessage("Correct ✅");
      score++;
    } else {
      botMessage("Wrong ❌");
    }

    // 💡 Explanation ONLY (no "correct answer" text)
    botMessage("💡 Explanation: " + currentQuestion.explanation);

    botMessage(`📊 Score: ${score}`);
    botMessage("➡️ Next question...");

    getQuestion();
  }

  input.value = "";
}

// ⌨️ Enter key support
document.getElementById("input").addEventListener("keypress", function(e) {
  if (e.key === "Enter") {
    send();
  }
});

// 🚀 Start chatbot
botMessage("💻 Welcome to CS Quiz Chatbot 🤖");
botMessage("🎯 You will get 10 questions");
botMessage("👉 Type option number (1-4) or full answer");
getQuestion();