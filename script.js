// ---------------- ELEMENTS ----------------
const start = document.getElementById("btn-start")
const restart = document.getElementById("btn-restart")
const question = document.getElementById("question")
const startPage = document.getElementById("start-page")
const quizPage = document.getElementById("quiz-page")
const restartPage = document.getElementById("end-page")
const progressBar = document.querySelector(".progress-bar")
const remarks = document.getElementById("remarks")
const footerColor = document.getElementById("foot")
const maxQuestion = document.getElementById("max-question")
const questionNo = document.getElementById("question-no")
const resultScore = document.getElementById("result-score")
const maxScore = document.getElementById("result-maxscore")
const waitMsg = document.getElementById("wait")
const answerBox = document.querySelector(".answer-box")

// ---------------- VARIABLES ----------------
let currentQuestionIndex = 0
let score = 0
let quizData = []

// ---------------- EVENT LISTENERS ----------------
start.addEventListener("click", startQuiz)
restart.addEventListener("click", restartQuiz)

// Disable start button for 3 seconds initially
start.disabled = true
start.style.opacity = 0.5
setTimeout(() => {
    start.disabled = false
    start.style.opacity = 1
    waitMsg.style.display = 'none'
}, 1750)

// Footer rainbow effect
setInterval(() => {
    let r = Math.floor(Math.random() * 255)
    let g = Math.floor(Math.random() * 255)
    let b = Math.floor(Math.random() * 255)
    footerColor.style.color = `rgb(${r},${g},${b})`
}, 200)

// Fetch initial quiz
fetchQuiz()

// ---------------- FUNCTIONS ----------------

// Fetch quiz questions
function fetchQuiz() {
    fetch('https://opentdb.com/api.php?amount=10&type=multiple')
        .then(res => res.json())
        .then(data => {
            quizData = data.results
            console.log(quizData)
            maxQuestion.innerText = quizData.length
        })
}

// Start Quiz
function startQuiz() {
    startPage.classList.remove("active")
    quizPage.classList.add("active")
    currentQuestionIndex = 0
    score = 0
    document.getElementById("quiz-score").innerText = score
    remarks.innerText = "" // reset remarks
    progressBar.style.width = "0%"
    updateQuestion()
}
function decodeHTML(html) {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
}

// Show current question
function updateQuestion() {
    const currentQuestion = quizData[currentQuestionIndex]
    if (!currentQuestion) return

    question.innerText = decodeHTML(currentQuestion.question);
    questionNo.innerText = currentQuestionIndex + 1
    document.getElementById("category").innerText = currentQuestion.category
    document.getElementById("difficulty").innerText = currentQuestion.difficulty

    // Shuffle options
    let options = [...currentQuestion.incorrect_answers, currentQuestion.correct_answer]
    let shuffledOptions = options.sort(() => Math.random() - 0.5)
    answerBox.innerHTML = ""

    shuffledOptions.forEach(option => {
        const btn = document.createElement("div")
        btn.classList.add("ans-btn")
        btn.innerText = decodeHTML(option);
        answerBox.appendChild(btn)
        btn.addEventListener("click", () => checkAnswer(option, btn))
    })

    updateProgress()
}

// Check selected answer
function checkAnswer(selectedOption, button) {
    const currentQuestion = quizData[currentQuestionIndex]

    // Disable all buttons
    const allButtons = document.querySelectorAll(".ans-btn")
    allButtons.forEach(btn => btn.style.pointerEvents = "none")

    if (selectedOption === currentQuestion.correct_answer) {
        button.classList.add("correct-btn")
        score++
        document.getElementById("quiz-score").innerText = score
    } else {
        button.classList.add("incorrect-btn")
        allButtons.forEach(btn => {
            if (btn.innerText === currentQuestion.correct_answer) {
                btn.classList.add("correct-btn")
            }
        })
    }

    // Move to next question after 1.5 sec
    setTimeout(() => {
        currentQuestionIndex++
        if (currentQuestionIndex < quizData.length) {
            updateQuestion()
        } else {
            showEndPage()
        }
    }, 1000)
}

// Update progress bar
function updateProgress() {
    let progressPercent = ((currentQuestionIndex + 1) / quizData.length) * 100
    progressBar.style.width = progressPercent + "%"
}

// Show end page with custom remarks
function showEndPage() {
    quizPage.classList.remove("active")
    restartPage.classList.add("active")

    resultScore.innerText = score
    maxScore.innerText = quizData.length

    let percentage = (score / quizData.length) * 100
    if (percentage < 40) {
        remarks.innerText = "Your general knowledge needs improvement 😅"
    } else if (percentage < 80) {
        remarks.innerText = "Good job! Keep practicing ✨"
    } else {
        remarks.innerText = "Brilliant! You are a quiz master 🎉"
    }
}

// Restart quiz
function restartQuiz() {
    currentQuestionIndex = 0
    score = 0
    document.getElementById("quiz-score").innerText = score
    remarks.innerText = ""
    progressBar.style.width = "0%"

    restartPage.classList.remove("active")
    startPage.classList.add("active")

    start.disabled = true
    start.style.opacity = 0.5
    waitMsg.style.display = 'block'

    setTimeout(() => {
        fetchQuiz()
        start.disabled = false
        start.style.opacity = 1
        waitMsg.style.display = 'none'
    }, 1750)
}
