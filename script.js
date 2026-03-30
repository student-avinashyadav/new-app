document.getElementById("wordInput").addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
        searchWord();
    }
});

let history = [];

async function searchWord() {
    const word = document.getElementById("wordInput").value;
    const resultDiv = document.getElementById("result");
    const loading = document.getElementById("loading");

    if (!word) {
        resultDiv.innerHTML = "<p>Please enter a word.</p>";
        return;
    }

    loading.style.display = "block";
    resultDiv.innerHTML = "";

    try {
        const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
        const data = await response.json();

        loading.style.display = "none";

        if (data.title) {
            resultDiv.innerHTML = "<p>Word not found!</p>";
            return;
        }

        const phonetic = data[0].phonetic || "";
        const audio = data[0].phonetics[0]?.audio;

        let meaningsHTML = "";
        data[0].meanings.forEach(m => {
            meaningsHTML += `<p>• ${m.definitions[0].definition}</p>`;
        });

        resultDiv.innerHTML = `
            <h2>${word}</h2>
            <p><strong>Phonetic:</strong> ${phonetic}</p>
            ${audio ? `<button onclick="playAudio('${audio}')">🔊 Play Sound</button>` : ""}
            <h3>Meanings:</h3>
            ${meaningsHTML}
        `;

        addToHistory(word);

    } catch (error) {
        loading.style.display = "none";
        resultDiv.innerHTML = "<p>Error fetching data.</p>";
    }
}

function playAudio(url) {
    const audio = new Audio(url);
    audio.play();
}

function addToHistory(word) {
    if (!history.includes(word)) {
        history.unshift(word);
        if (history.length > 5) history.pop();
    }

    const list = document.getElementById("historyList");
    list.innerHTML = "";

    history.forEach(w => {
        list.innerHTML += `<li onclick="searchFromHistory('${w}')">${w}</li>`;
    });
}

function searchFromHistory(word) {
    document.getElementById("wordInput").value = word;
    searchWord();
}