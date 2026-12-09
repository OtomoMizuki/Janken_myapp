document.querySelector("#start-button")?.addEventListener("click", () => {
    window.location.assign("/name.html");
});

let browserBackPrevented = false;

function preventBrowserBack() {
    if (browserBackPrevented) {
        return;
    }

    browserBackPrevented = true;
    window.history.pushState({ terminalPage: true }, "", window.location.href);
    window.addEventListener("popstate", () => {
        window.history.pushState({ terminalPage: true }, "", window.location.href);
    });
}

document.querySelector("#name-form")?.addEventListener("submit", (event) => {
    event.preventDefault();

    const form = event.currentTarget;
    if (!(form instanceof HTMLFormElement)) {
        return;
    }

    const nameInput = form.elements.namedItem("name");
    if (!(nameInput instanceof HTMLInputElement)) {
        return;
    }

    nameInput.setCustomValidity(nameInput.value.trim() ? "" : "名前を入力してください。");
    if (!form.reportValidity()) {
        return;
    }

    window.location.assign(`/welcome.html?name=${encodeURIComponent(nameInput.value.trim())}`);
});

const handNames = {
    rock: "グー",
    scissors: "チョキ",
    paper: "パー"
};
const choiceCountdown = document.querySelector("#choice-countdown");
const handButtons = document.querySelectorAll(".hand-buttons [data-hand]");
const roundResult = document.querySelector("#round-result");
const handResult = document.querySelector("#hand-result");
const roundOutcome = document.querySelector("#round-outcome");
const roundStatus = document.querySelector("#round-status");
const nextRoundCountdown = document.querySelector("#next-round-countdown");
const rankingButton = document.querySelector("#ranking-button");
const rankingError = document.querySelector("#ranking-error");
let winStreak = 0;
let choiceTimer = null;

function clearChoiceTimer() {
    if (choiceTimer !== null) {
        window.clearInterval(choiceTimer);
        choiceTimer = null;
    }
    if (choiceCountdown) {
        choiceCountdown.hidden = true;
    }
}

function finishForTimeout() {
    clearChoiceTimer();
    handButtons.forEach((handButton) => {
        handButton.disabled = true;
    });
    if (!roundResult || !handResult || !roundOutcome || !roundStatus || !rankingButton) {
        return;
    }

    handResult.textContent = "あなた：時間切れ　NPC：—";
    roundOutcome.textContent = "負け";
    roundStatus.textContent = "制限時間内に手を選べなかったため負けです。";
    roundResult.hidden = false;
    preventBrowserBack();
    rankingButton.hidden = false;
}

function startChoiceTimer() {
    if (!choiceCountdown) {
        return;
    }

    let remainingSeconds = 3;
    choiceCountdown.textContent = `手を選ぶまで ${remainingSeconds}秒`;
    choiceCountdown.hidden = false;
    choiceTimer = window.setInterval(() => {
        remainingSeconds -= 1;
        if (remainingSeconds === 0) {
            finishForTimeout();
            return;
        }
        choiceCountdown.textContent = `手を選ぶまで ${remainingSeconds}秒`;
    }, 1000);
}

handButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const playerHand = button.dataset.hand;
        if (!choiceTimer || !playerHand || !Object.hasOwn(handNames, playerHand) || !roundResult
            || !handResult || !roundOutcome || !roundStatus || !nextRoundCountdown || !rankingButton) {
            return;
        }

        clearChoiceTimer();
        const npcHands = Object.keys(handNames);
        const npcHand = npcHands[Math.floor(Math.random() * npcHands.length)];
        const playerWins = (playerHand === "rock" && npcHand === "scissors")
            || (playerHand === "scissors" && npcHand === "paper")
            || (playerHand === "paper" && npcHand === "rock");
        const result = playerHand === npcHand ? "引き分け" : playerWins ? "勝ち" : "負け";

        handResult.textContent = `あなた：${handNames[playerHand]}　NPC：${handNames[npcHand]}`;
        roundOutcome.textContent = result;
        roundResult.hidden = false;
        preventBrowserBack();
        if (result === "勝ち") {
            winStreak += 1;
        }
        handButtons.forEach((handButton) => {
            handButton.disabled = true;
        });

        if (result === "負け") {
            roundStatus.textContent = "負けたためゲーム終了です。";
            rankingButton.hidden = false;
            return;
        }

        let remainingSeconds = 3;
        nextRoundCountdown.textContent = `次の勝負まで ${remainingSeconds}`;
        nextRoundCountdown.hidden = false;
        const timer = window.setInterval(() => {
            remainingSeconds -= 1;
            if (remainingSeconds === 0) {
                window.clearInterval(timer);
                nextRoundCountdown.hidden = true;
                roundStatus.textContent = "次の手を選んでください。";
                handButtons.forEach((handButton) => {
                    handButton.disabled = false;
                });
                startChoiceTimer();
                return;
            }
            nextRoundCountdown.textContent = `次の勝負まで ${remainingSeconds}`;
        }, 1000);
    });
});

if (handButtons.length > 0) {
    startChoiceTimer();
}

rankingButton?.addEventListener("click", async (event) => {
    const button = event.currentTarget;
    const playerName = new URLSearchParams(window.location.search).get("name");
    if (!(button instanceof HTMLButtonElement) || !rankingError) {
        return;
    }
    if (!playerName) {
        rankingError.textContent = "名前を確認できません。最初からやり直してください。";
        rankingError.hidden = false;
        return;
    }

    button.disabled = true;
    rankingError.hidden = true;
    try {
        const response = await fetch("/api/rankings", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ playerName, winStreak })
        });
        if (!response.ok) {
            throw new Error(`ランキングの保存に失敗しました (HTTP ${response.status})`);
        }
        window.location.assign(`/ranking.html?name=${encodeURIComponent(playerName)}`);
    } catch (error) {
        console.error("ランキングを保存できませんでした。", error);
        rankingError.textContent = "ランキングを保存できませんでした。接続を確認して再度お試しください。";
        rankingError.hidden = false;
        button.disabled = false;
    }
});

const rankingBody = document.querySelector("#ranking-body");
if (rankingBody) {
    preventBrowserBack();
    const rankingTable = document.querySelector("#ranking-table");
    const rankingStatus = document.querySelector("#ranking-status");
    (async () => {
        try {
            const response = await fetch("/api/rankings");
            if (!response.ok) {
                throw new Error(`ランキングの取得に失敗しました (HTTP ${response.status})`);
            }
            const rankings = await response.json();
            if (!Array.isArray(rankings)) {
                throw new Error("ランキングの応答形式が正しくありません。");
            }

            rankings.forEach((ranking) => {
                const row = document.createElement("tr");
                [ranking.rank, ranking.playerName, ranking.winStreak].forEach((value) => {
                    const cell = document.createElement("td");
                    cell.textContent = String(value);
                    row.append(cell);
                });
                rankingBody.append(row);
            });

            rankingTable.hidden = false;
            rankingStatus.textContent = rankings.length === 0 ? "ランキングはまだありません。" : "";
        } catch (error) {
            console.error("ランキングを読み込めませんでした。", error);
            rankingStatus.textContent = "ランキングを読み込めませんでした。接続を確認して再読み込みしてください。";
        }
    })();
}

document.querySelector("#replay-button")?.addEventListener("click", () => {
    window.location.assign("/name.html");
});

document.querySelector("#end-button")?.addEventListener("click", () => {
    const playerName = new URLSearchParams(window.location.search).get("name");
    const actionError = document.querySelector("#ranking-action-error");
    if (!playerName) {
        if (actionError) {
            actionError.textContent = "名前を確認できません。最初からやり直してください。";
            actionError.hidden = false;
        }
        return;
    }

    window.location.assign(`/thanks.html?name=${encodeURIComponent(playerName)}`);
});

const thankYouName = document.querySelector("#thank-you-name");
if (thankYouName) {
    const playerName = new URLSearchParams(window.location.search).get("name");
    if (!playerName) {
        window.location.replace("/name.html");
    } else {
        thankYouName.textContent = playerName;
        preventBrowserBack();
    }
}
