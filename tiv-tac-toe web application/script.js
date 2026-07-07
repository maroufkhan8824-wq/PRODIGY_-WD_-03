const boardEl = document.getElementById('board')
const statusEl = document.getElementById('status')
const restartBtn = document.getElementById('restart')
const modeInputs = Array.from(document.querySelectorAll('input[name="mode"]'))

let board = Array(9).fill(null)
let current = 'X'
let locked = false

function init(){
  board = Array(9).fill(null)
  current = 'X'
  locked = false
  renderBoard()
  updateStatus(`${current}'s turn`)
}

function renderBoard(){
  boardEl.innerHTML = ''
  for(let i=0;i<9;i++){
    const cell = document.createElement('div')
    cell.className = 'cell'
    cell.setAttribute('role','button')
    cell.setAttribute('aria-label', `Cell ${i+1}`)
    cell.dataset.index = i
    cell.textContent = board[i] || ''
    if(board[i]) cell.classList.add('disabled')
    cell.addEventListener('click', onCellClick)
    boardEl.appendChild(cell)
  }
}

function onCellClick(e){
  if(locked) return
  const i = Number(e.currentTarget.dataset.index)
  if(board[i]) return
  makeMove(i, current)
  const winner = checkWinner(board)
  if(winner || isFull(board)) return endRound(winner)

  // switch
  current = current === 'X' ? 'O' : 'X'
  updateStatus(`${current}'s turn`)

  // AI move if enabled
  const mode = getMode()
  if(mode === 'ai' && current === 'O'){
    locked = true
    setTimeout(()=>{
      const aiMove = bestMove(board)
      makeMove(aiMove,'O')
      const winner2 = checkWinner(board)
      if(winner2 || isFull(board)) return endRound(winner2)
      current = 'X'
      updateStatus(`${current}'s turn`)
      locked = false
    }, 250)
  }
}

function makeMove(index, player){
  board[index] = player
  renderBoard()
}

function updateStatus(text){
  statusEl.textContent = text
}

function endRound(winner){
  if(winner){
    updateStatus(`${winner} wins!`)
  } else {
    updateStatus(`Draw`)
  }
  locked = true
}

function isFull(b){
  return b.every(Boolean)
}

function checkWinner(b){
  const lines = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ]
  for(const [a,c,d] of lines){
    if(b[a] && b[a] === b[c] && b[a] === b[d]) return b[a]
  }
  return null
}

function getMode(){
  const el = document.querySelector('input[name="mode"]:checked')
  return el ? el.value : 'pvp'
}

restartBtn.addEventListener('click', ()=>{
  init()
})

modeInputs.forEach(i=>i.addEventListener('change', ()=>{
  init()
}))

// ---------- AI (minimax) ----------
function bestMove(b){
  // AI is 'O' (minimizer), X is maximizer
  let bestScore = Infinity
  let move = -1
  for(let i=0;i<9;i++){
    if(!b[i]){
      b[i] = 'O'
      const score = minimax(b, 0, true)
      b[i] = null
      if(score < bestScore){
        bestScore = score
        move = i
      }
    }
  }
  return move
}

function minimax(b, depth, isMaximizing){
  const winner = checkWinner(b)
  if(winner === 'X') return 10 - depth
  if(winner === 'O') return depth - 10
  if(isFull(b)) return 0

  if(isMaximizing){
    let best = -Infinity
    for(let i=0;i<9;i++){
      if(!b[i]){
        b[i] = 'X'
        const val = minimax(b, depth+1, false)
        b[i] = null
        best = Math.max(best, val)
      }
    }
    return best
  } else {
    let best = Infinity
    for(let i=0;i<9;i++){
      if(!b[i]){
        b[i] = 'O'
        const val = minimax(b, depth+1, true)
        b[i] = null
        best = Math.min(best, val)
      }
    }
    return best
  }
}

// start
init()
