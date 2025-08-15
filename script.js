const COLORS = ['R', 'B', 'G', 'Y', 'P', 'O'];
let secretCode = generateCode();
let sabotageUsed = false;
let playerWins = localStorage.getItem('playerWins') || 0;
let aiWins = localStorage.getItem('aiWins') || 0;

document.getElementById('playerWins').textContent = playerWins;
document.getElementById('aiWins').textContent = aiWins;

function generateCode() {
  return Array.from({ length: 4 }, () => COLORS[Math.floor(Math.random() * COLORS.length)]);
}

function playSound(id) {
  document.getElementById(id).play();
}

function setupBoard() {
  const row = document.getElementById('player-guess');
  row.innerHTML = '';
  for (let i = 0; i < 4; i++) {
    const slot = document.createElement('div');
    slot.className = 'peg';
    slot.addEventListener('dragover', e => e.preventDefault());
    slot.addEventListener('drop', e => {
      const color = e.dataTransfer.getData('color');
      slot.dataset.color = color;
      slot.style.background = pegColor(color);
      playSound('clickSound');
    });
    row.appendChild(slot);
  }

  const palette = document.getElementById('palette');
  palette.innerHTML = '';
  COLORS.forEach(c => {
    const peg = document.createElement('div');
    peg.className = 'peg';
    peg.dataset.color = c;
    peg.style.background = pegColor(c);
    peg.draggable = true;
    peg.addEventListener('dragstart', e => {
      e.dataTransfer.setData('color', c);
    });
    palette.appendChild(peg);
  });
}

function pegColor(c) {
  return {
    R: 'red', B: 'blue', G: 'green',
    Y: 'yellow', P: 'purple', O: 'orange'
  }[c];
}

function submitGuess() {
  const guess = Array.from(document.querySelectorAll('#player-guess .peg'))
    .map(p => p.dataset.color);
  if (guess.includes(undefined)) {
    alert("Complete your guess!");
    return;
  }

  let finalGuess = [...guess];
  if (sabotageUsed) {
    const [i, j] = [Math.floor(Math.random() * 4), Math.floor(Math.random() * 4)];
    [finalGuess[i], finalGuess[j]] = [finalGuess[j], finalGuess[i]];
    playSound('boomSound');
    alert(`💣 Sabotage! Swapped positions ${i + 1} and ${j + 1}`);
    sabotageUsed = false;
  }

  const feedback = getFeedback(secretCode, finalGuess);
  document.getElementById('player-feedback').textContent =
    `✅ ${feedback.correct} correct, 🔄 ${feedback.misplaced} misplaced`;

  if (feedback.correct === 4) {
    playSound('winSound');
    playerWins++;
    localStorage.setItem('playerWins', playerWins);
    showWinScreen("You Win! 🎉");
  } else {
    aiTurn(finalGuess);
  }
}

function getFeedback(secret, guess) {
  let correct = secret.filter((c, i) => c === guess[i]).length;
  let colorCounts = COLORS.map(c => Math.min(secret.filter(x => x === c).length, guess.filter(x => x === c).length));
  let misplaced = colorCounts.reduce((a, b) => a + b, 0) - correct;
  return { correct, misplaced };
}

function sabotage() {
  if (sabotageUsed) {
    alert("You've already sabotaged!");
  } else {
    sabotageUsed = true;
    alert("Sabotage armed for next turn!");
  }
}

function
