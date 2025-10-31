const itensContainer = document.getElementById("itensContainer");
const categorias = document.querySelectorAll(".categoria");
const pontuacaoEl = document.getElementById("pontuacao");
const nivelSelect = document.getElementById("nivelSelect");
const iniciarBtn = document.getElementById("iniciarBtn");
const reiniciarBtn = document.getElementById("reiniciarBtn");
const timerEl = document.getElementById("timer");
const barra = document.getElementById("barra");

let pontuacao = 100;
let itensAtuais = [];
let nivelAtual = "facil";
let timer;
let tempo = 60;
let gameOverAudio = new Audio("https://freesound.org/data/previews/522/522468_2208120-lq.mp3");

const dados = {
  facil: [
    { nome:"Python", categoria:"linguagem"},
    { nome:"Java", categoria:"linguagem"},
    { nome:"MySQL", categoria:"banco_relacional"},
    { nome:"MongoDB", categoria:"banco_nao_relacional"},
    { nome:"React", categoria:"framework"},
    { nome:"C#", categoria:"linguagem"},
  ],
  medio: [
    { nome:"JavaScript", categoria:"linguagem"},
    { nome:"C++", categoria:"linguagem"},
    { nome:"Node.js", categoria:"framework"},
    { nome:"Django", categoria:"framework"},
    { nome:"PostgreSQL", categoria:"banco_relacional"},
    { nome:"Firebase", categoria:"banco_nao_relacional"},
  ],
  dificil: [
    { nome:"Python", categoria:"linguagem"},
    { nome:"Java", categoria:"linguagem"},
    { nome:"C", categoria:"linguagem"},
    { nome:"C++", categoria:"linguagem"},
    { nome:"C#", categoria:"linguagem"},
    { nome:"JavaScript", categoria:"linguagem"},
    { nome:"TypeScript", categoria:"linguagem"},
    { nome:"Go", categoria:"linguagem"},
    { nome:"Rust", categoria:"linguagem"},
    { nome:"Kotlin", categoria:"linguagem"},
    { nome:"PHP", categoria:"linguagem"},
    { nome:"Ruby", categoria:"linguagem"},
  ]
};

function gerarSom(acertou){
  const ctx = new (window.AudioContext||window.webkitAudioContext)();
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.connect(g); g.connect(ctx.destination);
  o.type = acertou?"triangle":"square";
  o.frequency.value = acertou?800:200;
  g.gain.setValueAtTime(0.7, ctx.currentTime);
  o.start(); o.stop(ctx.currentTime+0.2);
}

function iniciarJogo(){
  clearInterval(timer);
  pontuacao=100; tempo=60;
  pontuacaoEl.textContent=pontuacao; timerEl.textContent=tempo; barra.style.width="100%";
  itensContainer.innerHTML="";
  nivelAtual = nivelSelect.value;
  itensAtuais = [...dados[nivelAtual]];
  embaralhar(itensAtuais);
  itensAtuais.forEach(criarItem);
  timer = setInterval(()=>{
    tempo--;
    timerEl.textContent = tempo;
    barra.style.width = (tempo/60*100)+"%";
    if(tempo<=0) gamePerdeu();
  },1000);
}

function embaralhar(array){
  for(let i=array.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [array[i],array[j]]=[array[j],array[i]];
  }
}

function criarItem(tec){
  const div = document.createElement("div");
  div.className="item"; div.textContent=tec.nome; div.draggable=true;
  div.dataset.categoria=tec.categoria;
  div.addEventListener("dragstart", dragStart);
  itensContainer.appendChild(div);
}

function dragStart(e){e.dataTransfer.setData("text/plain", e.target.dataset.categoria+"|"+e.target.textContent);}

categorias.forEach(cat=>{
  cat.addEventListener("dragover", e=>e.preventDefault());
  cat.addEventListener("drop", dropItem);
});

function dropItem(e){
  e.preventDefault();
  const data = e.dataTransfer.getData("text/plain").split("|");
  const categoriaCorreta = data[0]; const nome = data[1];
  const categoriaDestino = e.currentTarget.dataset.categoria;
  e.currentTarget.classList.remove("correct","wrong");

  if(categoriaCorreta===categoriaDestino){
    gerarSom(true); e.currentTarget.classList.add("correct");
    setTimeout(()=> e.currentTarget.classList.remove("correct"),400);
    removerItem(nome);
  } else {
    gerarSom(false); e.currentTarget.classList.add("wrong");
    setTimeout(()=> e.currentTarget.classList.remove("wrong"),400);
    let perda = nivelAtual==="facil"?20:nivelAtual==="medio"?10:5;
    pontuacao-=perda; if(pontuacao<0) pontuacao=0;
    pontuacaoEl.textContent=pontuacao;
    if(pontuacao===0) gamePerdeu();
  }

  if(itensContainer.children.length===0) finalizarJogo();
}

function removerItem(nome){
  const alvo = Array.from(itensContainer.children).find(el=>el.textContent===nome);
  if(alvo) alvo.remove();
}

function gamePerdeu(){
  clearInterval(timer);
  gameOverAudio.play();
  Swal.fire({title:"Você perdeu!", text:"Sua pontuação chegou a zero ou o tempo acabou.", icon:"error", confirmButtonText:"Tentar novamente"}).then(()=> iniciarJogo());
}

function finalizarJogo(){
  clearInterval(timer);
  Swal.fire({title:"Fim de jogo!", text:`Parabéns! Você completou com ${pontuacao} pontos`, icon:"success", confirmButtonText:"OK"});
}

iniciarBtn.addEventListener("click", iniciarJogo);
reiniciarBtn.addEventListener("click", iniciarJogo);
