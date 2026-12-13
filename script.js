
import { Chess } from "https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm";

const game = new Chess();

const board = document.getElementById("chessboard");
const status = document.getElementById("gameStatus");
const history = document.getElementById("moveHistory");

const computerButton = document.getElementById("computerMode");
const friendButton = document.getElementById("friendMode");

let mode = "computer";
let selectedSquare = null;
let legalMoves = [];
let computerThinking = false;

const symbols = {
  wk: "♔", wq: "♕", wr: "♖", wb: "♗", wn: "♘", wp: "♙",
  bk: "♚", bq: "♛", br: "♜", bb: "♝", bn: "♞", bp: "♟"
};

const files = ["a", "b", "c", "d", "e", "f", "g", "h"];

function renderBoard() {
  board.innerHTML = "";

  const position = game.board();

  position.forEach((row, rowIndex) => {
    row.forEach((piece, colIndex) => {
      const squareName = files[colIndex] + (8 - rowIndex);
      const square = document.createElement("button");

      square.className =
        "square " + ((rowIndex + colIndex) % 2 === 0 ? "light" : "dark");

      square.setAttribute("aria-label", squareName);

      if (piece) {
        const symbol = symbols[piece.color + piece.type];
        square.textContent = symbol;
        square.classList.add(
          piece.color === "w" ? "piece-white" : "piece-black"
        );
      }

      if (selectedSquare === squareName) {
        square.classList.add("selected");
      }

      const possibleMove = legalMoves.find(
        move => move.to === squareName
      );

      if (possibleMove) {
        square.classList.add("legal");

        if (possibleMove.captured) {
          square.classList.add("capture");
        }
      }

      square.addEventListener("click", () => handleSquareClick(squareName));

      board.appendChild(square);
    });
  });

  updateStatus();
  updateHistory();
}

function handleSquareClick(squareName) {
  if (game.isGameOver() || computerThinking) return;

  if (mode === "computer" && game.turn() === "b") return;

  const piece = game.get(squareName);

  if (selectedSquare) {
    const move = legalMoves.find(
      item => item.to === squareName
    );

    if (move) {
      makeMove(selectedSquare, squareName);
      return;
    }
  }

  if (piece && piece.color === game.turn()) {
    selectedSquare = squareName;
    legalMoves = game.moves({
      square: squareName,
      verbose: true
    });
  } else {
    selectedSquare = null;
    legalMoves = [];
  }

  renderBoard();
}

function makeMove(from, to) {
  try {
    game.move({
      from,
      to,
      promotion: "q"
    });

    selectedSquare = null;
    legalMoves = [];

    renderBoard();

    if (game.isGameOver()) return;

    if (mode === "computer" && game.turn() === "b") {
      computerThinking = true;
      status.textContent = "Computer is thinking...";

      setTimeout(makeComputerMove, 650);
    }
  } catch (error) {
    console.error("Move error:", error);
  }
}

function makeComputerMove() {
  if (game.isGameOver()) {
    computerThinking = false;
    return;
  }

  const moves = game.moves({ verbose: true });

  if (moves.length === 0) {
    computerThinking = false;
    updateStatus();
    return;
  }

  const randomMove = moves[
    Math.floor(Math.random() * moves.length)
  ];

  game.move({
    from: randomMove.from,
    to: randomMove.to,
    promotion: "q"
  });

  computerThinking = false;
  renderBoard();
}

function updateStatus() {
  const yourTurn = document.getElementById("yourTurn");
  const opponentTurn = document.getElementById("opponentTurn");

  yourTurn.textContent = "";
  opponentTurn.textContent = "";

  if (game.isCheckmate()) {
    status.textContent =
      game.turn() === "w"
        ? "Checkmate! Black wins."
        : "Checkmate! White wins.";
    return;
  }

  if (game.isDraw()) {
    status.textContent = "Game drawn!";
    return;
  }

  if (game.isCheck()) {
    status.textContent =
      (game.turn() === "w" ? "White" : "Black") + " is in check!";
  } else {
    status.textContent =
      (game.turn() === "w" ? "White" : "Black") + " to move";
  }

  if (game.turn() === "w") {
    yourTurn.textContent = "WHITE TO MOVE";
  } else {
    opponentTurn.textContent = "BLACK TO MOVE";
  }

  if (computerThinking) {
    status.textContent = "Computer is thinking...";
  }
}

function updateHistory() {
  const moves = game.history();

  if (moves.length === 0) {
    history.innerHTML =
      '<li class="empty-history">Your moves will appear here.</li>';
    return;
  }

  history.innerHTML = "";

  for (let i = 0; i < moves.length; i += 2) {
    const item = document.createElement("li");
    const number = Math.floor(i / 2) + 1;
    const whiteMove = moves[i];
    const blackMove = moves[i + 1] || "...";

    item.textContent = `${number}. ${whiteMove}   ${blackMove}`;
    history.appendChild(item);
  }
}

function setMode(newMode) {
  mode = newMode;

  computerButton.classList.toggle("active", mode === "computer");
  friendButton.classList.toggle("active", mode === "friend");

  document.getElementById("gameTitle").textContent =
    mode === "computer" ? "Play computer" : "Two-player game";

  document.getElementById("opponentName").textContent =
    mode === "computer" ? "Computer" : "Player 2";

  document.getElementById("opponentStatus").textContent =
    "Black pieces";

  newGame();
}

function newGame() {
  game.reset();
  selectedSquare = null;
  legalMoves = [];
  computerThinking = false;
  renderBoard();
}

computerButton.addEventListener("click", () => setMode("computer"));
friendButton.addEventListener("click", () => setMode("friend"));

document.getElementById("resetButton").addEventListener("click", newGame);

renderBoard();
