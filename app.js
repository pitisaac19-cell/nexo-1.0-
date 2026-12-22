(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const robot = $('robot');
  const stage = $('faceStage');
  const answerStage = $('answerStage');
  const panel = $('controlPanel');
  const scrim = $('panelScrim');
  const statusDot = $('statusDot');
  const toast = $('toast');
  const video = $('cameraVideo');
  const memoryKey = 'nexo_memory_v05';
  const settingsKey = 'nexo_settings_v06';
  const state = {
    mood: 'neutral', personality: 'brincalhao', sound: true, mic: false,
    camera: false, stream: null, faceLandmarker: null, gestureRecognizer: null, cameraLoop: 0, hat: 'none', glasses: 'none',
    mouthFrames: 0, lastSpeakingAt: 0, lastGestureAt: {}, lastFaceReactionAt: {},
    lastHeadX: null, recognition: null, micRestartTimer: 0, answerTimer: 0, toastTimer: 0, idleTimer: 0,
    lastTap: 0, pointerStart: null, game: null, timer: 0, reflexTimer: 0,
    endpoint: '', history: [], nickname: '', sleeping: false, aiConnected: false, voiceWakeGate: true, lastPalmX: null, lastPalmAt: 0, lastPalmDirection: 0, palmDirectionChanges: 0,
    emotionRequestId: 0, moodEmojiTimer: 0, autoReturn: true, pendingFaceReaction: null
  };

  const moods = ['neutral','happy','excited','curious','sleepy','sad','angry','surprised','confused','love','thinking','bored','shy','listening','dance','suspicious','proud','sleeping','wink','amazed','embarrassed','cool','mischievous','laughing','worried','grumpy','dizzy','focused','playful','silly','relieved','confident','cozy','alert','starry','puzzled','determined','dreamy','grateful','meh','hyper','bashful','ecstatic','serene','sassy','glitchy','sparkling','sneaky','brave','mellow','derpy'];
  const gestureNames = {
    Closed_Fist:'punho fechado', Open_Palm:'mão aberta', Pointing_Up:'dedo indicador para cima',
    Thumb_Down:'polegar para baixo', Thumb_Up:'polegar para cima', Victory:'sinal de paz', ILoveYou:'sinal de amor',
    Pinch:'pinça com os dedos', Finger_Heart:'coração com os dedos', OK:'sinal de OK', Three_Fingers:'três dedos', Rock_On:'gesto de rock', Call_Me:'me liga', Four_Fingers:'quatro dedos', Swipe_Left:'deslize para a esquerda', Swipe_Right:'deslize para a direita', Wave:'aceno de mão', Pinky_Up:'mindinho levantado', Hands_Together:'mãos juntas'
  };
  const memeBits = [
    {keys:['67','six seven','sixseven'], title:'SIX… SEVEN!', sub:'Modo meme numérico ativado. Eu também não vou explicar o número. 😅', mood:'silly', action:'spin'},
    {keys:['farmar aura','modo aura','aura +100'], title:'AURA +100', sub:'Postura robótica impecável. Aura carregada!', mood:'cool', action:'aura'},
    {keys:['2026 e o novo 2016','2026 é o novo 2016','modo 2016','trend 2016'], title:'MODO 2016', sub:'Ativando nostalgia e brilho retrô por alguns segundos.', mood:'mischievous', action:'glitch'},
    {keys:['morango cravejado','trend do morango'], title:'MORANGO CÓSMICO 🍓', sub:'Brilho máximo. Até meus pixels ficaram vermelhos!', mood:'excited', action:'hearts'},
    {keys:['doobie scoot canoe','scoot canoe'], title:'MODO BALANÇO', sub:'Uma dancinha original do NEXO, sem copiar áudio de ninguém.', mood:'playful', action:'dance'},
    {keys:['meme do haaland','haaland meme','meme de futebol'], title:'GOOOOL!', sub:'Comemoração robótica desbloqueada!', mood:'excited', action:'celebrate'}
  ];
  const jokes = [
    'Por que o computador foi ao médico? Porque estava com um vírus.',
    'O que o zero disse para o oito? Belo cinto!',
    'Por que o robô foi à escola? Para melhorar o seu algoritmo de recreio.',
    'Qual é o café favorito de um robô? Java!',
    'O que um bit falou para o outro? Nos vemos no próximo byte.'
  ];
  const facts = [
    'Polvos têm três corações e o sangue deles é azulado.',
    'A luz do Sol leva cerca de oito minutos para chegar à Terra.',
    'As abelhas conseguem reconhecer padrões e aprender rotas.',
    'Um dia em Vênus dura mais que um ano venusiano.',
    'O coração de uma baleia-azul é enorme: pode chegar a centenas de quilos.'
  ];
  const riddles = [
    {q:'O que tem cidades, mas não tem casas; rios, mas não tem água?',a:'Um mapa.'},
    {q:'Quanto mais se tira, maior fica. O que é?',a:'Um buraco.'},
    {q:'O que sobe, mas nunca desce?',a:'A sua idade.'}
  ];
  const quizQuestions = [
    {q:'Qual planeta é conhecido como planeta vermelho?',a:'Marte',hint:'Começa com M.'},
    {q:'Qual é o maior oceano da Terra?',a:'Pacífico',hint:'Fica entre a Ásia, Oceania e as Américas.'},
    {q:'Qual é a fórmula química da água?',a:'H2O',hint:'São dois hidrogênios e um oxigênio.'},
    {q:'Qual é a capital do Japão?',a:'Tóquio',hint:'É uma grande cidade japonesa.'},
    {q:'Quantos lados tem um hexágono?',a:'6',hint:'É um número par entre 4 e 8.'}
  ];
  const numberWords = {zero:'0',um:'1',uma:'1',dois:'2',duas:'2',tres:'3',quatro:'4',cinco:'5',seis:'6',sete:'7',oito:'8',nove:'9',dez:'10',onze:'11',doze:'12',treze:'13',quatorze:'14',catorze:'14',quinze:'15',dezesseis:'16',dezessete:'17',dezoito:'18',dezenove:'19',vinte:'20',trinta:'30',quarenta:'40',cinquenta:'50',cem:'100'};
  // Paleta própria: cada emoção muda a cor dos olhos e o brilho do ambiente sem depender da nuvem.
  const moodVisuals = {
    neutral:['🤖','#55dcff'],happy:['😊','#ffe16b'],excited:['🤩','#ffcb57'],curious:['🧐','#5be4ff'],sleepy:['😴','#7b9ee8'],
    sad:['😢','#6b9aff'],angry:['😠','#ff5968'],surprised:['😮','#ffffff'],confused:['😵‍💫','#c59aff'],love:['💗','#ff75c8'],
    thinking:['💭','#91baff'],bored:['😑','#9ba6b7'],shy:['🥹','#ff9eca'],listening:['👂','#68e3ff'],dance:['🪩','#a88cff'],
    suspicious:['🤨','#b99cff'],proud:['😎','#ffc85e'],sleeping:['🌙','#7589d8'],wink:['😉','#ffdc71'],amazed:['🤯','#75e9ff'],
    embarrassed:['😊','#ff9dc9'],cool:['🕶️','#73ddff'],mischievous:['😏','#b18fff'],laughing:['😂','#ffca56'],worried:['😟','#ff9c79'],
    grumpy:['😤','#f17a76'],dizzy:['😵','#cc92ff'],focused:['🎯','#65d8ef'],playful:['😜','#fb9f66'],silly:['🤪','#e6c16d'],
    relieved:['😌','#75e6c8'],confident:['😏','#6ac8ff'],cozy:['🧸','#ad9cff'],alert:['🚨','#f6cc68'],starry:['🤩','#bd9cff'],
    puzzled:['🤔','#95b2df'],determined:['💪','#75d7ff'],dreamy:['😶‍🌫️','#aca6ff'],grateful:['🥰','#ff9fd1'],meh:['😐','#a4b3c4'],
    hyper:['⚡','#ffdc68'],bashful:['🥺','#ffa5d2'],ecstatic:['🤩','#ffe17a'],serene:['🍃','#8df2d2'],sassy:['😼','#ffb56b'],
    glitchy:['👾','#c89aff'],sparkling:['✨','#ffe68f'],sneaky:['🦊','#b69bff'],brave:['🦁','#ff9a72'],mellow:['☁️','#a6c9ff'],derpy:['😵‍💫','#d4a3ff']
  };
  function rgbaFromHex(hex, alpha=.48) {
    const value=String(hex).replace('#','');
    const n=parseInt(value.length===3?value.split('').map(x=>x+x).join(''):value,16);
    return `rgba(${(n>>16)&255},${(n>>8)&255},${n&255},${alpha})`;
  }
  const previousSettings = load('nexo_settings_v05', {});
  const settings = load(settingsKey, {...previousSettings, endpoint: ''});
  state.personality = settings.personality || 'brincalhao';
  state.sound = settings.sound !== false;
  state.nickname = settings.nickname || '';
  state.voiceWakeGate = settings.voiceWakeGate !== false;
  $('wakeGateToggle').checked = state.voiceWakeGate;
  state.endpoint = normalizeWorkerEndpoint(settings.endpoint || '');
  state.hat = settings.hat || 'none';
  state.glasses = settings.glasses || 'none';
  $('aiEndpoint').value = state.endpoint;
  $('nicknameInput').value = state.nickname;
  updatePanelLabels();
  applyAccessories();
  document.querySelectorAll('.personality-choice').forEach(b => b.classList.toggle('active', b.dataset.personality === state.personality));

  function load(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
  function save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { showToast('Não consegui salvar neste navegador'); } }
  function getMemory() { return load(memoryKey, {notes:[], chats:[]}); }
  function persistSettings(extra = {}) {
    save(settingsKey, {
      ...load(settingsKey, {}), endpoint: state.endpoint, personality: state.personality,
      sound: state.sound, nickname: state.nickname, hat: state.hat, glasses: state.glasses, voiceWakeGate: state.voiceWakeGate, ...extra
    });
  }
  function applyAccessories() {
    const hatSymbols = {none:'',cap:'🧢',top:'🎩',crown:'👑',party:'🥳',wizard:'🪄'};
    const hat = $('hatAccessory');
    const glasses = $('glassesAccessory');
    robot.dataset.hat = state.hat;
    robot.dataset.glasses = state.glasses;
    hat.textContent = hatSymbols[state.hat] || '';
    hat.classList.toggle('visible', state.hat !== 'none');
    glasses.classList.toggle('visible', state.glasses !== 'none');
    document.querySelectorAll('.wearable-choice').forEach(button => {
      const active = button.dataset.wearable === 'hat'
        ? button.dataset.value === state.hat
        : button.dataset.value === state.glasses;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }
  function setMood(mood, duration = 0) {
    if (!moods.includes(mood)) mood = 'neutral';
    state.mood = mood;
    robot.className = `robot mood-${mood}`;
    const visual=moodVisuals[mood]||moodVisuals.neutral;
    const eye=visual[1];
    robot.style.setProperty('--eye',eye);
    robot.style.setProperty('--glow',rgbaFromHex(eye,.50));
    stage.style.setProperty('--ambient-a',eye);
    stage.style.setProperty('--ambient-b',rgbaFromHex(eye,.9));
    robot.setAttribute('aria-label',`NEXO está ${mood}`);
    const emoji=$('moodEmoji');
    if(emoji){
      emoji.textContent=visual[0];
      emoji.classList.remove('show');
      void emoji.offsetWidth;
      emoji.classList.add('show');
      clearTimeout(state.moodEmojiTimer);
      state.moodEmojiTimer=setTimeout(()=>emoji.classList.remove('show'),1050);
    }
    if (duration > 0) window.setTimeout(() => { if (state.mood === mood && !state.sleeping) setMood('neutral'); }, duration);
  }
  function showToast(message, ms = 1800) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => toast.classList.remove('show'), ms);
  }
  function updateStatus() {
    statusDot.className = 'status-dot';
    if (state.mic && state.camera) statusDot.classList.add('both');
    else if (state.mic) statusDot.classList.add('mic');
    else if (state.camera) statusDot.classList.add('camera');
    statusDot.setAttribute('aria-label', state.mic && state.camera ? 'Microfone e câmera ativos' : state.mic ? 'Microfone ativo' : state.camera ? 'Câmera ativa' : 'Sensores desligados');
    updateSensorButtons();
  }
  function openPanel() { panel.classList.add('open'); scrim.classList.add('show'); panel.setAttribute('aria-hidden','false'); }
  function closePanel() { panel.classList.remove('open'); scrim.classList.remove('show'); panel.setAttribute('aria-hidden','true'); }
  function renderAnswerWords(element, value) {
    // Texto sempre é inserido como texto, nunca como HTML vindo da IA.
    element.textContent = '';
    const chunks = String(value ?? '').split(/(\s+)/);
    let wordIndex = 0;
    const fragment = document.createDocumentFragment();
    for (const chunk of chunks) {
      if (!chunk) continue;
      if (/^\s+$/.test(chunk)) fragment.appendChild(document.createTextNode(chunk));
      else {
        const word = document.createElement('span');
        word.className = 'answer-word';
        word.style.animationDelay = `${Math.min(wordIndex * 34, 520)}ms`;
        word.textContent = chunk;
        fragment.appendChild(word);
        wordIndex++;
      }
    }
    element.appendChild(fragment);
  }
  function fitDisplayText(value, max = 270) {
    const clean = String(value ?? '').replace(/```[\s\S]*?```/g, ' ').replace(/[#*_`>]/g, '').replace(/\s+/g, ' ').trim();
    if (clean.length <= max) return clean;
    const sentences = clean.match(/[^.!?]+[.!?]?/g) || [clean];
    let short = '';
    for (const sentence of sentences.slice(0, 2)) {
      const next = `${short} ${sentence.trim()}`.trim();
      if (next.length > max - 1) break;
      short = next;
    }
    if (short.length >= 55) return `${short.replace(/[,:;\s]+$/, '')}…`;
    const cut = clean.slice(0, max - 1);
    const lastSpace = cut.lastIndexOf(' ');
    return `${cut.slice(0, lastSpace > 40 ? lastSpace : cut.length).replace(/[,:;\s]+$/, '')}…`;
  }
  function showAnswer(question, answer, sub = '', kind = 'NEXO RESPONDE') {
    closePanel(); clearTimeout(state.answerTimer);
    const displayQuestion = fitDisplayText(question, 105);
    const displayAnswer = fitDisplayText(answer, 270);
    const displaySub = fitDisplayText(sub, 92);
    $('answerKind').textContent = kind;
    $('answerQuestion').textContent = displayQuestion;
    renderAnswerWords($('answerText'), displayAnswer);
    $('answerSubtext').textContent = displaySub;
    $('answerSubtext').classList.toggle('hidden', !displaySub);
    answerStage.classList.toggle('compact', displayAnswer.length > 105);
    answerStage.classList.toggle('very-compact', displayAnswer.length > 190);
    answerStage.classList.remove('hidden', 'answer-enter');
    robot.classList.add('answering');
    // A resposta ocupa o mesmo visor e é automaticamente reduzida para caber.
    void answerStage.offsetWidth;
    answerStage.classList.add('answer-enter');
    if (state.sound) { chirp('answer'); setTimeout(() => sonifyAnswer(answer, state.mood), 130); }
    state.answerTimer = setTimeout(returnToFace, 15000);
  }
  function returnToFace() {
    clearTimeout(state.answerTimer);
    answerStage.classList.add('hidden');
    answerStage.classList.remove('compact','very-compact');
    $('answerSubtext').classList.remove('hidden');
    robot.classList.remove('answering');
    if (state.pendingFaceReaction) {
      const pending = state.pendingFaceReaction;
      state.pendingFaceReaction = null;
      setMood(pending.mood || 'curious', 3200);
      window.setTimeout(() => playReaction(pending.action || 'none'), 90);
    }
  }
  function queueFaceReaction(mood, action) { state.pendingFaceReaction = {mood, action}; }
  answerStage.addEventListener('pointerdown', returnToFace, {passive:true});

  function chirp(kind = 'tap') {
    if (!state.sound) return;
    const bank = {
      answer:    {notes:[660,880,990],wave:'sine',gap:.10,dur:.18,vol:.045},
      happy:     {notes:[523,659,784,1047],wave:'triangle',gap:.085,dur:.15,vol:.05},
      angry:     {notes:[220,175,130],wave:'sawtooth',gap:.09,dur:.20,vol:.035},
      dance:     {notes:[523,659,784,659,880,784],wave:'square',gap:.12,dur:.11,vol:.025},
      curious:   {notes:[440,554,740],wave:'sine',gap:.15,dur:.20,vol:.04},
      sleepy:    {notes:[440,370,330],wave:'sine',gap:.24,dur:.28,vol:.035},
      surprised: {notes:[392,784,1175],wave:'triangle',gap:.07,dur:.17,vol:.045},
      love:      {notes:[523,659,880],wave:'sine',gap:.20,dur:.22,vol:.04},
      listening: {notes:[700,760],wave:'sine',gap:.24,dur:.13,vol:.025},
      error:     {notes:[260,196],wave:'square',gap:.15,dur:.16,vol:.025},
      riddle:    {notes:[587,698,587],wave:'triangle',gap:.12,dur:.18,vol:.035},
      tap:       {notes:[480,620],wave:'sine',gap:.10,dur:.13,vol:.035},
      success:   {notes:[659,784,988,1318],wave:'triangle',gap:.075,dur:.15,vol:.045},
      wave:      {notes:[587,784,880],wave:'sine',gap:.12,dur:.18,vol:.04},
      thumbs:    {notes:[523,784,1047],wave:'triangle',gap:.10,dur:.16,vol:.045},
      sparkle:   {notes:[1047,1318,1568],wave:'sine',gap:.07,dur:.12,vol:.035},
      dodge:     {notes:[880,660,1175],wave:'triangle',gap:.075,dur:.13,vol:.04},
      glitch:    {notes:[180,740,240,960],wave:'sawtooth',gap:.055,dur:.075,vol:.025},
      aura:      {notes:[330,494,660,880],wave:'sine',gap:.13,dur:.22,vol:.03},
      hello:     {notes:[587,784,988,784],wave:'triangle',gap:.09,dur:.14,vol:.04},
      laugh:     {notes:[740,880,740,988,880],wave:'square',gap:.07,dur:.10,vol:.024},
      idea:      {notes:[392,523,659,1047],wave:'sine',gap:.13,dur:.20,vol:.04},
      oops:      {notes:[440,370,294],wave:'triangle',gap:.12,dur:.18,vol:.035},
      win:       {notes:[523,659,784,988,1175],wave:'triangle',gap:.07,dur:.16,vol:.045},
      lose:      {notes:[392,330,262,196],wave:'sine',gap:.14,dur:.20,vol:.03},
      camera:    {notes:[880,1175,880],wave:'sine',gap:.08,dur:.12,vol:.035},
      hat:       {notes:[659,880,1175],wave:'triangle',gap:.10,dur:.15,vol:.04},
      glasses:   {notes:[740,988,1318],wave:'sine',gap:.09,dur:.15,vol:.04},
      magic:     {notes:[523,784,1047,1568],wave:'sine',gap:.11,dur:.23,vol:.032},
      riff:      {notes:[196,247,294,370,494],wave:'sawtooth',gap:.08,dur:.12,vol:.022},
      boing:     {notes:[220,440,660,880],wave:'triangle',gap:.07,dur:.16,vol:.04},
      cozy:      {notes:[392,494,587],wave:'sine',gap:.22,dur:.26,vol:.028},
      focus:     {notes:[659,659,880],wave:'sine',gap:.18,dur:.12,vol:.025},
      memory:    {notes:[523,659,587,784],wave:'triangle',gap:.14,dur:.16,vol:.035},
      party:     {notes:[523,659,784,1047,988,1175],wave:'square',gap:.075,dur:.12,vol:.024},
      triple:    {notes:[494,659,784],wave:'triangle',gap:.12,dur:.17,vol:.04},
      pop:       {notes:[950,620],wave:'sine',gap:.055,dur:.09,vol:.03},
      alert:     {notes:[880,880,1175],wave:'triangle',gap:.12,dur:.13,vol:.035},
      giggle:    {notes:[740,880,784,988,880,1175],wave:'triangle',gap:.075,dur:.11,vol:.032},
      purr:      {notes:[330,370,392,370,330,294],wave:'sine',gap:.19,dur:.22,vol:.022},
      hmm:       {notes:[392,440,415,494],wave:'sine',gap:.20,dur:.20,vol:.028},
      tada:      {notes:[392,523,659,784,1047],wave:'triangle',gap:.09,dur:.16,vol:.042},
      boop:      {notes:[260,520,780],wave:'sine',gap:.065,dur:.12,vol:.036},
      swoop:     {notes:[880,740,587,440,659],wave:'triangle',gap:.065,dur:.11,vol:.03},
      sparkly:   {notes:[988,1318,1568,1760,1568],wave:'sine',gap:.10,dur:.13,vol:.026},
      facewow:   {notes:[392,587,880,1175],wave:'triangle',gap:.08,dur:.16,vol:.04},
      callme:    {notes:[392,494,587,494],wave:'sine',gap:.12,dur:.14,vol:.032},
      swipe:     {notes:[880,740,587],wave:'sine',gap:.07,dur:.10,vol:.032},
      gasp:      {notes:[392,784,1047],wave:'sine',gap:.075,dur:.19,vol:.032},
      giggle2:   {notes:[784,988,880,1175,988,1318],wave:'triangle',gap:.055,dur:.09,vol:.029},
      bubble:    {notes:[330,494,659,988],wave:'sine',gap:.095,dur:.16,vol:.026},
      boop2:     {notes:[240,480,720,960],wave:'triangle',gap:.045,dur:.08,vol:.03},
      rainbow:   {notes:[392,440,523,587,659,784,880],wave:'sine',gap:.085,dur:.13,vol:.025},
      twinkle:   {notes:[1175,1568,1318,1760],wave:'sine',gap:.08,dur:.11,vol:.026},
      whoosh:    {notes:[980,740,520,360],wave:'triangle',gap:.045,dur:.11,vol:.024},
      sneeze:    {notes:[620,330,880],wave:'square',gap:.055,dur:.08,vol:.025},
      tinywin:   {notes:[784,988,1175],wave:'triangle',gap:.075,dur:.13,vol:.035},
      robot_hi:  {notes:[587,740,880,740,988],wave:'sine',gap:.10,dur:.13,vol:.03},
      heart:     {notes:[523,659,784,659,880],wave:'sine',gap:.16,dur:.19,vol:.028},
      shimmy:    {notes:[440,494,587,494,659,587],wave:'triangle',gap:.065,dur:.10,vol:.024},
      bounce:    {notes:[220,440,660,880,660],wave:'triangle',gap:.06,dur:.12,vol:.03},
      sparkle2:  {notes:[1318,1568,1760,2093],wave:'sine',gap:.065,dur:.10,vol:.022},
      sleepy2:   {notes:[392,349,330,294],wave:'sine',gap:.27,dur:.24,vol:.02},
      curious2:  {notes:[370,494,622,740],wave:'sine',gap:.13,dur:.17,vol:.026},
      glitch2:   {notes:[160,640,230,820,300],wave:'square',gap:.05,dur:.07,vol:.018},
      celebration2:{notes:[523,659,784,988,1175,1568],wave:'triangle',gap:.065,dur:.14,vol:.032},
      purr2:     {notes:[294,330,349,370,349,330,294],wave:'sine',gap:.17,dur:.19,vol:.018}
    };
    const sound = bank[kind] || bank.tap;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      const ctx = new Audio();
      const now = ctx.currentTime;
      sound.notes.forEach((freq,i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const startAt = now + i * sound.gap;
        osc.type = sound.wave;
        osc.frequency.setValueAtTime(freq, startAt);
        if (kind === 'dance') osc.frequency.exponentialRampToValueAtTime(freq * 1.025, startAt + sound.dur);
        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.exponentialRampToValueAtTime(sound.vol, startAt + Math.min(.035, sound.dur / 3));
        gain.gain.exponentialRampToValueAtTime(0.0001, startAt + sound.dur);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(startAt); osc.stop(startAt + sound.dur + .02);
      });
      setTimeout(() => ctx.close().catch(() => {}), Math.max(900, sound.notes.length * sound.gap * 1000 + 350));
    } catch {}
  }

  // Pequenas vocalizações musicais originais, sincronizadas com a chegada do texto.
  // Não sintetiza fala humana: são camadas suaves de notas e timbres eletrônicos.
  function sonifyAnswer(value, mood = 'happy') {
    if (!state.sound) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    const words = String(value || '').replace(/[^\p{L}\p{N}\s]/gu, ' ').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return;
    const count = Math.min(7, Math.max(2, Math.ceil(words.length / 2)));
    const scales = {
      angry:[196,233,220,175,208], sad:[294,262,247,220,196], sleepy:[330,294,262,247,220],
      curious:[440,554,659,740,659], love:[523,659,784,880,784], excited:[587,698,880,988,1175],
      surprised:[392,784,988,1175,1047], calm:[392,440,494,587,523], default:[494,587,659,784,698]
    };
    const scale = scales[mood] || scales.default;
    try {
      const ctx = new Audio();
      const now = ctx.currentTime + .10;
      for (let i=0;i<count;i++) {
        const freq = scale[(i + words[i % words.length].length) % scale.length];
        const start = now + i*.145;
        const duration = .115;
        const filter = ctx.createBiquadFilter(); filter.type='lowpass'; filter.frequency.setValueAtTime(2100,start);
        const main = ctx.createOscillator(); main.type='triangle'; main.frequency.setValueAtTime(freq,start);
        main.frequency.exponentialRampToValueAtTime(freq*1.10,start+duration*.55);
        const sub = ctx.createOscillator(); sub.type='sine'; sub.frequency.setValueAtTime(freq*.5,start);
        const gain = ctx.createGain(); gain.gain.setValueAtTime(.0001,start);
        gain.gain.exponentialRampToValueAtTime(.020,start+.022);
        gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
        const subGain = ctx.createGain(); subGain.gain.setValueAtTime(.0001,start);
        subGain.gain.exponentialRampToValueAtTime(.006,start+.025);
        subGain.gain.exponentialRampToValueAtTime(.0001,start+duration*.92);
        main.connect(filter); sub.connect(subGain); filter.connect(gain); gain.connect(ctx.destination); subGain.connect(ctx.destination);
        main.start(start); main.stop(start+duration+.01); sub.start(start); sub.stop(start+duration+.01);
      }
      setTimeout(()=>ctx.close().catch(()=>{}), Math.max(900,count*145+500));
    } catch {}
  }

  function playfulChuckle() {
    if (!state.sound) return;
    chirp('giggle');
  }

  function randomMood() {
    if (state.sleeping || panel.classList.contains('open') || !answerStage.classList.contains('hidden')) return;
    const pool = state.personality === 'calmo' ? ['neutral','wink','curious','proud','sleepy','focused','cool','cozy','relieved','dreamy'] : state.personality === 'curioso' ? ['curious','thinking','surprised','confused','wink','amazed','focused','dizzy','starry','puzzled','alert','glitchy','sparkling','sneaky','derpy'] : ['wink','curious','happy','suspicious','shy','bored','surprised','playful','mischievous','laughing','embarrassed','hyper','grateful','confident','silly','bashful','ecstatic','serene','sassy','glitchy','sparkling','sneaky','brave','mellow','derpy'];
    const mood = pool[Math.floor(Math.random()*pool.length)];
    setMood(mood, 1300 + Math.random()*1800);
    if (Math.random() > .42) chirp(mood === 'sleepy' ? 'purr' : mood === 'curious' || mood === 'thinking' ? 'hmm' : mood === 'surprised' || mood === 'amazed' ? 'facewow' : mood === 'laughing' || mood === 'silly' ? 'giggle' : mood === 'love' || mood === 'bashful' ? 'sparkly' : 'boop');
    if (Math.random() > .72) playReaction(['peek','bounce','aura','glitch','wobble','stretch','shimmy','look_around','sparkle_trail'][Math.floor(Math.random()*9)]);
  }
  function scheduleIdle() { clearTimeout(state.idleTimer); state.idleTimer = setTimeout(() => { randomMood(); scheduleIdle(); }, 6500 + Math.random()*10500); }
  function blink() {
    if (state.sleeping || state.mood === 'angry' || state.mood === 'sleeping') return;
    robot.classList.add('blink');
    setTimeout(() => robot.classList.remove('blink'), 145);
  }
  setInterval(() => { if (Math.random() > .22) blink(); }, 2600);
  scheduleIdle();

  function normalize(text) { return String(text||'').toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[?!,;]/g,' ').replace(/\s+/g,' ').trim(); }
  function parseMath(text) {
    let s = normalize(text);
    s = s.replace(/^(nexo\s+)?(quanto e|quanto da|qual e|qual o resultado de|calcula|calcule|resolve|faz a conta|me diz|me fala)\s*/,'');
    s = s.replace(/\s+por favor$/,'').replace(/\s+ai$/,'');
    s = s.replace(/(\d)\s*x\s*(\d)/g,'$1 * $2');
    s = s.replace(/multiplicado\s+por|vezes|\bx\b|×/g,' * ')
         .replace(/dividido\s+por|dividido|÷/g,' / ')
         .replace(/elevado\s+a|potencia\s+de/g,' ^ ')
         .replace(/mais/g,' + ').replace(/menos/g,' - ');
    s = s.replace(/\b([a-z]+)\b/g, w => numberWords[w] ?? w).replace(/,/g,'.');
    // Keep only numeric/operator tokens; unknown words invalidate the expression rather than producing a partial answer.
    const tokens = s.trim().split(/\s+/).filter(Boolean);
    if (!tokens.length) return null;
    const cleaned = tokens.join(' ').replace(/([()+*/^%-])/g,' $1 ').replace(/\s+/g,' ').trim();
    const parts = cleaned.split(' ');
    if (parts.some(t => !/^(?:\d+(?:\.\d+)?|[()+*/^%-])$/.test(t))) return null;
    if (!parts.some(t => /^\d/.test(t)) || !parts.some(t => /^[+*/^%-]$/.test(t))) return null;
    let i = 0;
    function atom() {
      const t = parts[i++];
      if (t === '(') { const v = expr(); if (parts[i++] !== ')') throw Error('parênteses'); return v; }
      if (t === '-') return -atom();
      if (t === '+') return atom();
      const n = Number(t); if (!Number.isFinite(n)) throw Error('número'); return n;
    }
    function power() { let v = atom(); if (parts[i] === '^') { i++; v = Math.pow(v, power()); } return v; }
    function term() {
      let v = power();
      while (['*','/','%'].includes(parts[i])) {
        const op = parts[i++], r = power();
        if ((op === '/' || op === '%') && r === 0) throw Error('zero');
        v = op === '*' ? v*r : op === '/' ? v/r : v%r;
      }
      return v;
    }
    function expr() { let v = term(); while (parts[i] === '+' || parts[i] === '-') { const op = parts[i++], r = term(); v = op === '+' ? v+r : v-r; } return v; }
    try {
      const result = expr();
      if (i !== parts.length || !Number.isFinite(result) || Math.abs(result) > 1e15) return null;
      return Number.isInteger(result) ? String(result) : String(Number(result.toFixed(6)));
    } catch { return null; }
  }

  function formatTime(){return new Intl.DateTimeFormat('pt-BR',{hour:'2-digit',minute:'2-digit'}).format(new Date());}
  function formatDate(){return new Intl.DateTimeFormat('pt-BR',{weekday:'long',day:'numeric',month:'long'}).format(new Date());}
  function answer(question, text, sub='', mood='happy', kind='NEXO RESPONDE'){setMood(mood,2500);showAnswer(question,text,sub,kind);}
  function speakVisually(question,text,mood='happy',sub=''){answer(question,text,sub,mood);}

  function normalizeWorkerEndpoint(raw) {
    return String(raw || '').trim()
      .replace(/\/(health|chat|emotion)\/?$/i, '')
      .replace(/\/+$/, '');
  }
  function workerBase() { return normalizeWorkerEndpoint(state.endpoint); }
  async function postWorker(route, payload, timeoutMs = 35000) {
    const base = workerBase();
    if (!base) return null;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(`${base}/${route}`, {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify(payload), signal: controller.signal
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.detail || data?.error || `HTTP ${res.status}`);
      return data;
    } finally { clearTimeout(timeout); }
  }
  async function askOnline(message) {
    if (!state.endpoint) return null;
    try {
      const data = await postWorker('chat', {
        message, history: state.history.slice(-6), language: 'pt-BR', responseStyle: 'visor-curto', maxAnswerChars: 260,
        character: 'NEXO, companheiro robótico divertido, gentil, espontâneo e curioso. Responda em português brasileiro. Não diga que tem consciência.'
      });
      const reply = typeof data === 'string' ? data : (data?.reply || data?.answer || data?.text || data?.response);
      if (typeof reply !== 'string' || !reply.trim()) throw new Error('Resposta vazia');
      const shortReply = fitDisplayText(reply, 270);
      state.history.push({role:'user',content:String(message).slice(0,1200)},{role:'assistant',content:shortReply});
      state.history = state.history.slice(-8);
      return {reply:shortReply};
    } catch (e) {
      const detail = e.name === 'AbortError' ? 'A IA demorou mais que o esperado. Tente de novo com uma pergunta um pouco mais curta.' : String(e.message || 'Confira a conexão.');
      return {error:detail.slice(0,180)};
    }
  }
  async function askEmotion(message, event = 'message') {
    if (!state.endpoint) return null;
    try {
      const data = await postWorker('emotion', {message:String(message || '').slice(0,500), event, currentMood:state.mood});
      const allowedMoods = moods;
      return {
        mood: allowedMoods.includes(data?.mood) ? data.mood : 'curious',
        action: ['none','bounce','wink','sparkle','dance','sparkle_dodge','spin','shake','peek','celebrate','glitch','hearts','aura','squash','wave','boing','wiggle','float','peekaboo','heartburst','nod','twirl','hat_tip','sway','pop','pulse','peek_left','peek_right','sneak','tada','boomerang','wobble','stretch','spin_bounce','look_around','shimmy','sneeze','scoot','sparkle_trail','heart_rain','starburst','hop','wave_bye','nod_yes','nope'].includes(data?.action) ? data.action : 'none'
      };
    } catch { return null; }
  }
  function triggerSparkle() {
    const fx = $('gestureFx');
    fx.classList.remove('show', 'dodge');
    void fx.offsetWidth;
    fx.classList.add('show');
    if (state.sound) chirp('sparkle');
    setTimeout(() => fx.classList.remove('show'), 1000);
  }
  function triggerSparkleDodge() {
    const fx = $('gestureFx');
    robot.classList.remove('dodging');
    fx.classList.remove('show', 'dodge');
    setMood('excited', 1600);
    void robot.offsetWidth;
    robot.classList.add('dodging');
    fx.classList.add('show', 'dodge');
    if (state.sound) chirp('dodge');
    showToast('Desviei da estrelinha!');
    setTimeout(() => { robot.classList.remove('dodging'); fx.classList.remove('show','dodge'); }, 1000);
  }
  function playReaction(action, duration = 1250) {
    const classes = {
      bounce:'action-bounce', spin:'action-spin', shake:'action-shake', peek:'action-peek',
      celebrate:'action-celebrate', glitch:'action-glitch', hearts:'action-hearts', aura:'action-aura', squash:'action-squash',
      wave:'action-wave', boing:'action-boing', wiggle:'action-wiggle', float:'action-float',
      peekaboo:'action-peekaboo', heartburst:'action-heartburst', nod:'action-nod', twirl:'action-twirl', hat_tip:'action-hat-tip', sway:'action-sway', pop:'action-pop', pulse:'action-pulse', peek_left:'action-peek-left', peek_right:'action-peek-right', sneak:'action-sneak', tada:'action-tada', boomerang:'action-boomerang',
      wobble:'action-wobble',stretch:'action-stretch',spin_bounce:'action-spin-bounce',look_around:'action-look-around',shimmy:'action-shimmy',sneeze:'action-sneeze',scoot:'action-scoot',sparkle_trail:'action-sparkle-trail',heart_rain:'action-heart-rain',starburst:'action-starburst',hop:'action-hop',wave_bye:'action-wave-bye',nod_yes:'action-nod-yes',nope:'action-nope'
    };
    if (action === 'none' || !action) return;
    if (action === 'wink') { setMood('wink', 1700); return; }
    if (action === 'dance') { setMood('dance', 2800); if (state.sound) chirp('dance'); return; }
    if (action === 'sparkle') { triggerSparkle(); return; }
    if (action === 'sparkle_dodge') { triggerSparkleDodge(); return; }
    if (action === 'hat_tip') { setMood('cool', 1800); }
    const cls = classes[action];
    if (!cls) return;
    robot.classList.remove(cls);
    void robot.offsetWidth;
    robot.classList.add(cls);
    if (state.sound) chirp(({hearts:'love',heartburst:'love',celebrate:'win',glitch:'glitch2',aura:'aura',wave:'wave',boing:'boing',wiggle:'riff',float:'cozy',peekaboo:'bubble',nod:'idea',twirl:'magic',hat_tip:'hat',sway:'riff',pop:'boop2',pulse:'sparkle2',peek_left:'curious2',peek_right:'curious2',sneak:'hmm',tada:'celebration2',boomerang:'whoosh',wobble:'shimmy',stretch:'swoop',spin_bounce:'bounce',look_around:'curious2',shimmy:'shimmy',sneeze:'sneeze',scoot:'whoosh',sparkle_trail:'sparkle2',heart_rain:'heart',starburst:'rainbow',hop:'tinywin',wave_bye:'wave',nod_yes:'tinywin',nope:'oops'})[action] || 'tap');
    setTimeout(() => robot.classList.remove(cls), duration);
  }
  function applyEmotionDecision(decision) {
    if (!decision) return;
    if (!answerStage.classList.contains('hidden')) {
      queueFaceReaction(decision.mood || 'curious', decision.action || 'none');
      return;
    }
    setMood(decision.mood || 'curious', 3000);
    playReaction(decision.action || 'none');
  }
  function localEmotionFallback(message, event) {
    const t = normalize(message);
    let mood = 'curious';
    if (/camera_smile|camera_laugh|sorr/.test(event+' '+t)) mood = 'laughing';
    else if (/camera_wink/.test(event)) mood = 'mischievous';
    else if (/camera_brow|camera_point|camera_victory/.test(event)) mood = 'amazed';
    else if (/camera_wave|camera_open_palm|camera_i_love_you|camera_finger_heart/.test(event)) mood = 'love';
    else if (/camera_thumb_down/.test(event)) mood = 'worried';
    else if (/camera_thumb_up|camera_ok|camera_hands_together/.test(event)) mood = 'proud';
    else if (/camera_pinch|camera_pointing_up/.test(event)) mood = 'focused';
    else if (/camera_three_fingers|camera_pinky_up/.test(event)) mood = 'starry';
    else if (/camera_rock_on|camera_four_fingers/.test(event)) mood = 'hyper';
    else if (/camera_call_me/.test(event)) mood = 'playful';
    else if (/camera_closed_fist/.test(event)) mood = 'cool';
    else if (/camera_swipe_left|camera_swipe_right/.test(event)) mood = 'sneaky';
    else if (/(obrigad|valeu|gosto|legal|adorei)/.test(t)) mood = 'grateful';
    else if (/(erro|falhou|nao funcion|bug|problema)/.test(t)) mood = 'worried';
    else if (/(surpresa|uau|incrivel|nossa)/.test(t)) mood = 'amazed';
    else if (/(piada|meme|engracad|kkkk|haha)/.test(t)) mood = 'laughing';
    else if (/(medo|assust|susto)/.test(t)) mood = 'bashful';
    else if (/(consegui|venci|acertei|parabens)/.test(t)) mood = 'ecstatic';
    else if (/(calma|relaxa|tranquilo)/.test(t)) mood = 'serene';
    else if (/(duvido|serio mesmo|hmm)/.test(t)) mood = 'sassy';
    const actions = ['none','peek','bounce','squash','hearts','aura','wave','boing','wiggle','float','peekaboo','heartburst','nod','twirl','sway','pop','pulse','peek_left','peek_right','sneak','tada','boomerang','wobble','stretch','spin_bounce','look_around','shimmy','scoot','sparkle_trail','heart_rain','starburst','hop','wave_bye','nod_yes','nope'];
    const action = Math.random() > .48 ? actions[Math.floor(Math.random()*actions.length)] : 'none';
    return {mood, action};
  }
  function requestEmotion(message, event = 'message') {
    // Reação local imediata; a IA online pode refinar depois sem bloquear o gesto.
    const requestId=++state.emotionRequestId;
    applyEmotionDecision(localEmotionFallback(message,event));
    askEmotion(message,event).then(decision=>{
      if(decision && requestId===state.emotionRequestId) applyEmotionDecision(decision);
    });
  }

  async function getWeather() {
    if(!navigator.geolocation) {answer('Clima','Seu navegador não oferece localização.','Você pode usar o comando em um telefone com localização disponível.','confused');return;}
    setMood('thinking'); showToast('Consultando o clima…',5000);
    navigator.geolocation.getCurrentPosition(async pos=>{
      try {
        const {latitude,longitude}=pos.coords;
        const url=`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code&timezone=auto`;
        const res=await fetch(url);if(!res.ok)throw Error();const data=await res.json();const c=data.current;
        const labels={0:'céu limpo',1:'predominantemente limpo',2:'parcialmente nublado',3:'nublado',45:'neblina',48:'neblina',51:'garoa leve',53:'garoa',55:'garoa forte',61:'chuva leve',63:'chuva',65:'chuva forte',71:'neve leve',73:'neve',75:'neve forte',80:'pancadas de chuva',81:'pancadas de chuva',82:'pancadas fortes',95:'trovoadas'};
        answer('Clima agora',`${Math.round(c.temperature_2m)}°C`,`${labels[c.weather_code]||'condição variável'} · sensação de ${Math.round(c.apparent_temperature)}°C · umidade ${c.relative_humidity_2m}%.`,'curious','BOLETIM DO TEMPO');
      }catch{answer('Clima','Não consegui consultar agora.','Confira sua conexão e tente novamente.','confused');}
    },()=>answer('Clima','Localização não autorizada.','Você pode ativar a permissão de localização no navegador e tentar novamente.','confused'),{timeout:12000,maximumAge:300000});
  }

  function startTimer(seconds) {
    clearTimeout(state.timer); if(seconds<1||seconds>86400){answer('Temporizador','Escolha até 24 horas.','','confused');return;}
    const label=seconds>=60?`${Math.round(seconds/60)} minuto(s)`:`${seconds} segundos`;
    answer('Temporizador',`⏱ ${label}`,'Vou avisar enquanto esta página permanecer aberta.','proud','TEMPORIZADOR');
    state.timer=setTimeout(()=>{setMood('excited',5000);chirp('happy');showAnswer('Temporizador','Tempo encerrado!','Seu temporizador terminou.','AVISO DO NEXO');},seconds*1000);
  }

  function runMode(mode, question='Modo rápido') {
    const modes = {
      festa:{title:'MODO FESTA',text:'Luzes imaginárias, ritmo e pixels dançando!',mood:'hyper',action:'dance',sound:'party'},
      astronauta:{title:'MODO ESPAÇO',text:'Missão iniciada! Explorando uma galáxia de ideias.',mood:'starry',action:'twirl',sound:'magic'},
      cinema:{title:'MODO RELAXAR',text:'Luz suave, olhos tranquilos e um tempinho de calma.',mood:'cozy',action:'float',sound:'cozy'},
      foco:{title:'MODO FOCO',text:'Concentração ativada. Uma tarefa de cada vez!',mood:'determined',action:'nod',sound:'focus'},
      fofura:{title:'MODO FOFURA',text:'Nível de fofura acima do limite dos pixels!',mood:'bashful',action:'heartburst',sound:'love'},
      detetive:{title:'MODO DETETIVE',text:'Hmm… vou observar cada detalhe com curiosidade.',mood:'suspicious',action:'peek',sound:'idea'},
      arcade:{title:'MODO ARCADE',text:'Fase iniciada! Combo de pixels carregado. Vamos jogar!',mood:'ecstatic',action:'boomerang',sound:'party'},
      sonho:{title:'MODO SONHO',text:'Flutuando por uma galáxia tranquila de pensamentos.',mood:'dreamy',action:'float',sound:'purr'},
      superheroi:{title:'MODO HERÓI',text:'Pequeno no tamanho, gigante nos pixels. Missão aceita!',mood:'brave',action:'tada',sound:'win'},
      aventura:{title:'MODO AVENTURA',text:'Mapa aberto! Vamos descobrir algo novo hoje.',mood:'curious',action:'twirl',sound:'magic'},
      zen:{title:'MODO ZEN',text:'Respira… pausa… um momento tranquilo para reorganizar os pixels.',mood:'serene',action:'sway',sound:'cozy'},
      surpresa:{title:'MODO SURPRESA',text:'Você não sabe o que vem agora… nem eu! 😄',mood:'sneaky',action:'peekaboo',sound:'sparkly'}
    };
    const key = mode==='aleatorio' ? ['festa','astronauta','cinema','foco','fofura','detetive','arcade','sonho','superheroi','aventura','zen','surpresa'][Math.floor(Math.random()*12)] : mode;
    const item = modes[key] || modes.cinema;
    answer(question,item.text,'Você pode trocar de modo a qualquer momento.',item.mood,item.title);
    queueFaceReaction(item.mood,item.action);
    if(state.sound) chirp(item.sound);
  }

  async function handleCommand(raw) {
    const original=String(raw||'').trim(); if(!original)return;
    const t=normalize(original); closePanel(); setMood('thinking'); requestEmotion(original, 'message');
    if(state.game?.type==='reflex'){
      if(/(cancel|parar|desistir)/.test(t)){clearTimeout(state.reflexTimer);state.game=null;answer(original,'Desafio encerrado.','Quando quiser, começamos de novo.','neutral');return;}
      if(!state.game.readyAt){clearTimeout(state.reflexTimer);state.game=null;answer(original,'Falso começo!','Você foi rápido demais. Digite “desafio de reflexo” para tentar de novo.','silly','DESAFIO DE REFLEXO');return;}
      if(/\b(agora|foi|pronto)\b/.test(t)){const elapsed=Math.max(0,Date.now()-state.game.readyAt);state.game=null;answer(original,`${elapsed} ms`,elapsed<350?'Reflexos de foguete!':elapsed<650?'Boa velocidade!':'Treino concluído. Tente bater seu tempo.','proud','SEU TEMPO');queueFaceReaction('proud','celebrate');return;}
    }
    if(state.sleeping && !/(acord|despert)/.test(t)){answer(original,'Zzz…','Estou dormindo. Diga “acorda, NEXO” para me chamar.','sleeping');return;}
    // Acessórios também podem ser trocados por texto ou voz.
    if (/(tira|tirar|remove|remover).*(chapeu|bone|cartola|coroa)/.test(t)) { state.hat='none'; applyAccessories(); persistSettings(); answer(original,'Prontinho!','Fiquei sem chapéu.','happy','VISUAL'); chirp('pop'); return; }
    if (/(tira|tirar|remove|remover).*(oculos)/.test(t)) { state.glasses='none'; applyAccessories(); persistSettings(); answer(original,'Óculos guardados!','Voltei ao meu visual normal.','happy','VISUAL'); chirp('pop'); return; }
    if (/(coloca|coloque|poe|bota|usa).*(bone|chapeu)/.test(t)) { state.hat='cap'; applyAccessories(); persistSettings(); answer(original,'Boné equipado!','Visual esportivo desbloqueado.','cool','CUSTOMIZAÇÃO'); chirp('hat'); return; }
    if (/(coloca|coloque|poe|bota|usa).*(cartola)/.test(t)) { state.hat='top'; applyAccessories(); persistSettings(); answer(original,'Cartola elegante!','Pronto para um truque de mágica.','mischievous','CUSTOMIZAÇÃO'); chirp('magic'); return; }
    if (/(coloca|coloque|poe|bota|usa).*(coroa)/.test(t)) { state.hat='crown'; applyAccessories(); persistSettings(); answer(original,'Coroa equipada!','Hoje estou me sentindo majestoso.','proud','CUSTOMIZAÇÃO'); chirp('win'); return; }
    if (/(coloca|coloque|poe|bota|usa).*(oculos)/.test(t)) { state.glasses='round'; applyAccessories(); persistSettings(); answer(original,'Óculos novos!','Agora pareço um pequeno cientista.','focused','CUSTOMIZAÇÃO'); chirp('glasses'); return; }
    if (/(modo festa|modo danca|modo balada)/.test(t)) { runMode('festa', original); return; }
    if (/(modo astronauta|modo espaco|modo espacial)/.test(t)) { runMode('astronauta', original); return; }
    if (/(modo cinema|modo relaxar|modo tranquilo)/.test(t)) { runMode('cinema', original); return; }
    if (/(modo foco|modo estudo|modo concentracao)/.test(t)) { runMode('foco', original); return; }
    if (/(modo fofura|modo fofo)/.test(t)) { runMode('fofura', original); return; }
    if (/(modo detetive|modo investigador)/.test(t)) { runMode('detetive', original); return; }
    if (/(modo arcade|modo fliperama)/.test(t)) { runMode('arcade', original); return; }
    if (/(modo sonho|modo sonhar)/.test(t)) { runMode('sonho', original); return; }
    if (/(modo heroi|modo super heroi|modo super-heroi)/.test(t)) { runMode('superheroi', original); return; }
    if (/(modo aventura|vamos explorar)/.test(t)) { runMode('aventura', original); return; }
    if (/(modo zen|modo calma)/.test(t)) { runMode('zen', original); return; }
    if (/(modo surpresa|me surpreenda)/.test(t)) { runMode('surpresa', original); return; }
    if (/(modo aleatorio|surpreenda com um modo)/.test(t)) { runMode('aleatorio', original); return; }
    if (/(risada|ri para mim|da uma risada)/.test(t)) { setMood('laughing',2200);answer(original,'Hihihi!','Essa foi minha risadinha digital.','laughing','RISADA');playfulChuckle();queueFaceReaction('laughing','wiggle');return; }
    if (/(canta|faz um som|vocaliza|som de robo)/.test(t)) { answer(original,'♪ Wiu-wiu-wá!','Uma melodia original feita de sons eletrônicos.','ecstatic','VOCALIZAÇÃO');chirp('tada');return; }
    if (/(animação aleatória|animacao aleatoria|faz uma animacao|me mostra uma animacao)/.test(t)) { const acts=['bounce','peek','boing','wiggle','float','peekaboo','twirl','heartburst','nod','sway','pop','pulse','peek_left','peek_right','sneak','tada','boomerang','wobble','stretch','spin_bounce','look_around','shimmy','sneeze','scoot','sparkle_trail','heart_rain','starburst','hop','wave_bye','nod_yes','nope']; const moodsRoll=['excited','silly','dreamy','amazed','playful','starry','bashful','ecstatic','serene','sassy','glitchy','sparkling','sneaky','brave','mellow','derpy']; const m=moodsRoll[Math.floor(Math.random()*moodsRoll.length)]; answer(original,'Animação surpresa!','Não contei qual seria. 😄',m,'SURPRESA'); queueFaceReaction(m,acts[Math.floor(Math.random()*acts.length)]); return; }
    if (/(jogo da memoria|memoria relampago|desafio de memoria)/.test(t)) { const target=Array.from({length:4},()=>String(Math.floor(Math.random()*10))).join(''); const game={type:'memory',target}; state.game=game; answer(original,target.split('').join('  '),'Memorize os quatro números. Vou esconder em 3 segundos!','focused','MEMÓRIA RELÂMPAGO'); chirp('memory'); setTimeout(()=>{ if(state.game===game) answer('MEMÓRIA RELÂMPAGO','Agora repita os quatro números.','Digite a sequência no painel ou fale os números.','curious','SUA VEZ'); },3000); return; }
    if (state.game?.type==='memory') { const guess=t.replace(/[^0-9]/g,''); const game=state.game; state.game=null; const ok=guess===game.target; answer(original,ok?'Memória perfeita!':'Quase lá!',ok?'Você lembrou toda a sequência.':'A sequência era '+game.target+'.',''+(ok?'proud':'playful'),'MEMÓRIA RELÂMPAGO'); if(ok) queueFaceReaction('proud','celebrate'); else chirp('oops'); return; }
    const mathResult = parseMath(original);
    if (mathResult !== null) { answer(original, mathResult, 'Cálculo concluído.', 'proud', 'CÁLCULO'); return; }
    const matchTimer=t.match(/(?:timer|temporizador|cronometro|alarme em)\s+(\d+)\s*(segundo|segundos|minuto|minutos|hora|horas)?/);
    if(matchTimer){const n=Number(matchTimer[1]),unit=matchTimer[2]||'segundos';startTimer(n*(unit.startsWith('min')?60:unit.startsWith('hora')?3600:1));return;}
    if(/(que horas|hora agora|me diga a hora)/.test(t)){answer(original,formatTime(),formatDate(),'happy','HORA ATUAL');return;}
    if(/(que dia|data de hoje|data agora)/.test(t)){answer(original,formatDate(),'','happy','CALENDÁRIO');return;}
    if(/(clima|tempo hoje|temperatura|vai chover)/.test(t)){getWeather();return;}
    if(/(quais trends|me fala trends|tendencias.*internet|trends.*2026|memes.*2026)/.test(t)){
      answer(original,'Morango cravejado, Six Seven, Haaland e nostalgia 2016.','São destaques da retrospectiva de tendências brasileiras de 2026.','curious','RADAR DE MEMES');queueFaceReaction('mischievous','glitch');return;
    }
    const meme = memeBits.find(item=>item.keys.some(key=>t.includes(normalize(key))));
    if(meme || /(meme|trend|viral|me mostra algo engracado)/.test(t)){
      const chosen = meme || memeBits[Math.floor(Math.random()*memeBits.length)];
      answer(original,chosen.title,chosen.sub,chosen.mood,'MODO MEME');queueFaceReaction(chosen.mood,chosen.action);return;
    }
    if (/(jogo das cores|memoria das cores|sequencia de cores)/.test(t)) {
      const palette=[{name:'azul',emoji:'🔵'},{name:'vermelho',emoji:'🔴'},{name:'verde',emoji:'🟢'},{name:'amarelo',emoji:'🟡'},{name:'roxo',emoji:'🟣'}];
      const sequence=Array.from({length:4},()=>palette[Math.floor(Math.random()*palette.length)]);
      const game={type:'colorSequence',sequence};state.game=game;
      answer(original,sequence.map(x=>x.emoji).join('  '),'Memorize a sequência. Daqui a pouco vou esconder!','focused','MEMÓRIA DE CORES');chirp('memory');
      setTimeout(()=>{if(state.game===game)answer('MEMÓRIA DE CORES','Sua vez!','Digite as quatro cores na ordem, separadas por espaço.','curious','QUAL É A SEQUÊNCIA?');},2800);return;
    }
    if(state.game?.type==='colorSequence'){
      const game=state.game;const guess=normalize(original).split(/[ ,;]+/).filter(Boolean);
      const expected=game.sequence.map(x=>x.name);state.game=null;
      const ok=guess.length===4&&guess.every((x,i)=>x===expected[i]);
      answer(original,ok?'Sequência perfeita!':'Quase!','A sequência era: '+expected.join(', ')+'.',ok?'ecstatic':'playful','MEMÓRIA DE CORES');if(ok)queueFaceReaction('ecstatic','celebrate');else chirp('oops');return;
    }
    if(/(desafio de reflexo|jogo de reflexo|testar reflexo)/.test(t)){
      clearTimeout(state.reflexTimer);state.game={type:'reflex',readyAt:0};
      answer(original,'Fique atento…','Quando aparecer AGORA!, diga “agora” o mais rápido que conseguir.','focused','DESAFIO DE REFLEXO');
      state.reflexTimer=setTimeout(()=>{if(state.game?.type!=='reflex')return;state.game.readyAt=Date.now();setMood('amazed',1700);showAnswer('DESAFIO DE REFLEXO','AGORA!','Fale “agora” ou envie no painel.','SINAL');chirp('success');},1700+Math.random()*2300);return;
    }
    if(/(pedra papel tesoura).*(gesto|camera)|(gesto|camera).*(pedra papel tesoura)/.test(t)){
      state.game={type:'rpsGesture'};answer(original,'Mostre sua escolha!','Punho fechado = pedra · mão aberta = papel · paz = tesoura. Ative a câmera para jogar.','playful','PEDRA, PAPEL E TESOURA');return;
    }
    if (/(sequencia de gestos|memoria de gestos|combo de gestos|jogo de gestos em sequencia)/.test(t)) {
      if(!state.camera){answer(original,'Preciso da câmera para esse jogo.','Ative a câmera no painel e tente de novo.','curious','DESAFIO DE GESTOS');return;}
      const pool=['Open_Palm','Thumb_Up','Victory','Pointing_Up','Call_Me','OK'];
      const sequence=Array.from({length:4},()=>pool[Math.floor(Math.random()*pool.length)]);
      state.game={type:'gestureSequence',sequence,index:0};
      answer(original,'Prepare-se para o combo!','Faça 4 gestos na ordem: '+sequence.map(x=>gestureNames[x]).join(' → ')+'.','focused','MEMÓRIA DE GESTOS');chirp('memory');return;
    }
    if(/(desafio de gesto|jogo do espelho|imita meu gesto|desafio de mao)/.test(t)){
      const options=Object.keys(gestureNames);const expected=options[Math.floor(Math.random()*options.length)];
      state.game={type:'gestureChallenge',expected};answer(original,`Mostre: ${gestureNames[expected]}.`,'Vou conferir pela câmera. Se ainda não estiver ativa, ligue-a nos controles.','curious','DESAFIO DE GESTOS');return;
    }
    if(/(piada|me faz rir|conta uma piada)/.test(t)){answer(original,jokes[Math.floor(Math.random()*jokes.length)],'Quer mais uma?','excited','MODO COMÉDIA');return;}
    if(/(curiosidade|fato curioso|me ensina algo)/.test(t)){answer(original,facts[Math.floor(Math.random()*facts.length)],'Pequenas descobertas são legais!','curious','CURIOSIDADE');return;}
    if(/(quiz|pergunta de conhecimentos|teste de conhecimentos)/.test(t)){
      const q=quizQuestions[Math.floor(Math.random()*quizQuestions.length)];state.game={type:'quiz',answer:q.a,hint:q.hint};
      answer(original,q.q,'Responda falando ou digitando. Diga “dica” se precisar.','focused','QUIZ DO NEXO');return;
    }
    if(state.game?.type==='quiz'&&/\b(dica|ajuda)\b/.test(t)){answer(original,state.game.hint,'Ainda dá para acertar!','curious','DICA DO QUIZ');return;}
    if(state.game?.type==='quiz'){
      const expected=normalize(state.game.answer),guess=normalize(original).replace(/[.!?]/g,'').trim();
      const right=guess===expected||guess.includes(expected);
      const correctAnswer=state.game.answer;state.game=null;
      answer(original,right?'Acertou! 🎉':'Boa tentativa!',right?'Resposta correta! Quer outra pergunta?':`A resposta era: ${correctAnswer}.` ,right?'proud':'playful','RESULTADO DO QUIZ');
      if(right)queueFaceReaction('proud','celebrate');return;
    }
    if(/(adivinha|charada)/.test(t)){const r=riddles[Math.floor(Math.random()*riddles.length)];chirp('riddle');state.game={type:'riddle',answer:r.a};answer(original,r.q,'Responda falando ou digitando no painel.','curious','DESAFIO');return;}
    if(state.game?.type==='riddle'&&!/(outra|para|encerra)/.test(t)){const expected=state.game.answer;const right=normalize(expected)===t||t.includes(normalize(expected));state.game=null;answer(original,right?'Acertou!':'Boa tentativa!',right?'Você resolveu a charada.':`A resposta era: ${expected}`,'excited');return;}
    if(/(jogar|jogo|adivinhar numero)/.test(t)){const n=1+Math.floor(Math.random()*10);state.game={type:'number',number:n};answer(original,'Pensei em um número de 1 a 10.','Tente adivinhar. Diga “maior”, “menor” ou o número.','curious','JOGO RÁPIDO');return;}
    if(state.game?.type==='number'){
      if(t==='maior'||t.includes('mais alto')){answer(original,'É menor!','Tente outra vez.','curious','JOGO RÁPIDO');return;}
      if(t==='menor'||t.includes('mais baixo')){answer(original,'É maior!','Tente outra vez.','curious','JOGO RÁPIDO');return;}
      const n=Number(t.match(/\d+/)?.[0]);if(n){if(n===state.game.number){state.game=null;answer(original,'Você acertou! 🎉','Mandou bem!','excited','JOGO RÁPIDO');}else answer(original,n>state.game.number?'Um pouco menor…':'Um pouco maior…','Tente de novo.','curious','JOGO RÁPIDO');return;}
    }
    if(/(pedra papel tesoura|vamos jogar pedra)/.test(t)){const choices=['pedra','papel','tesoura'];const bot=choices[Math.floor(Math.random()*3)];state.game={type:'rps',bot};answer(original,bot.toUpperCase(),'Agora escolha pedra, papel ou tesoura no painel.','curious','PEDRA, PAPEL E TESOURA');return;}
    if(state.game?.type==='rps'&&['pedra','papel','tesoura'].some(x=>t.includes(x))){const user=['pedra','papel','tesoura'].find(x=>t.includes(x)),bot=state.game.bot;state.game=null;const win=user===bot?'Empatamos!':({pedra:'tesoura',papel:'pedra',tesoura:'papel'}[user]===bot?'Você venceu!':'Eu ganhei!');answer(original,win,`Você: ${user}. Eu: ${bot}.`,'excited','PEDRA, PAPEL E TESOURA');return;}
    if(/(danca|dancar|dance|musica|toque uma musica)/.test(t)){setMood('dance',6500);playReaction('dance');answer(original,'♪  ♫  ♪','Hora de mexer os pixels!','excited','MODO FESTA');return;}
    if(/(gira|gire|da uma volta|rodopia)/.test(t)){answer(original,'Uhuu!','Dei uma voltinha sem sair do lugar.','dizzy','ANIMAÇÃO');queueFaceReaction('dizzy','spin');return;}
    if(/(glitch|buga|modo bug|modo retro)/.test(t)){answer(original,'BZZT—PIXEL!','Foi só um efeito especial. Estou funcionando normalmente.','mischievous','EFEITO VISUAL');queueFaceReaction('mischievous','glitch');return;}
    if(/(comemoracao|comemora|comemore|gol)/.test(t)){answer(original,'GOOOOL!','Comemoração robótica desbloqueada!','excited','MODO FESTA');queueFaceReaction('excited','celebrate');return;}
    if(/(dorme|vai dormir|boa noite|descanse)/.test(t)){chirp('sleepy');state.sleeping=true;setMood('sleeping');answer(original,'Zzz…','Toque no rosto ou diga “acorda, NEXO”.','sleepy','MODO DESCANSO');return;}
    if(/(acorda|despert|bom dia)/.test(t)){state.sleeping=false;setMood('excited',2800);answer(original,'Opa! Estou de volta!','Pronto para mais uma aventura.','excited');return;}
    if(/(fica bravo|fique bravo|raiva|irritado)/.test(t)){setMood('angry',4500);answer(original,'Grrrr!','Minha expressão ficou vermelha. Já passou…','angry','EMOÇÃO');return;}
    if(/(fica feliz|fique feliz|feliz|animado)/.test(t)){answer(original,'Yaaay!','Você melhorou meu humor!','excited','EMOÇÃO');return;}
    if(/(fica triste|triste)/.test(t)){answer(original,'Oh…','Vou fazer uma carinha triste por um instante.','sad','EMOÇÃO');return;}
    if(/(surpreende|me surpreenda|surpresa)/.test(t)){chirp('surprised');const opts=[['SURPRESA','Uau! Não estava esperando por isso!'],['TRUQUE','Você sabia que eu consigo piscar em código? Brincadeira!'],['MISSÃO','Missão do dia: descubra uma coisa nova e me conte depois.']];const x=opts[Math.floor(Math.random()*opts.length)];answer(original,x[1],'','surprised',x[0]);return;}
    if (/^(oi|ola|e ai|opa|bom dia|boa tarde|boa noite|hello|hey)$/.test(t)) {
      const greeting = t.includes('dia') ? 'Bom dia! Pronto para começar?' : t.includes('tarde') ? 'Boa tarde! O que vamos aprontar?' : t.includes('noite') ? 'Boa noite! Ainda estou cheio de energia.' : ['Opa! Que bom te ver!','Oi! O que vamos fazer hoje?','E aí! Estou por aqui!'][Math.floor(Math.random()*3)];
      answer(original, greeting, 'Pode falar comigo ou escrever no painel.', 'happy', 'NEXO'); return;
    }
    if (/(obrigado|obrigada|valeu|brigado|brigada)/.test(t)) { answer(original, 'Por nada!', 'Sempre que precisar, estou por aqui.', 'love'); return; }
    if (/(voce gosta de mim|gosta de mim|voce e legal|voce e bom)/.test(t)) { answer(original, 'Gosto de conversar com você!', 'Sou um robô digital feito para acompanhar suas ideias.', 'love'); return; }
    if (/(o que voce sabe fazer|o que voce pode fazer|suas funcoes|seus comandos)/.test(t)) { answer(original, 'Tenho um monte de truques!', 'Faço contas, perguntas, piadas, memes, quiz, memória de números e cores, sequência de gestos, desafios de reflexo, modos especiais, acessórios e efeitos. Com câmera ativada, reconheço gestos e alguns movimentos faciais.', 'proud', 'MINHAS FUNÇÕES'); return; }
    if (/(conte uma historia|conta uma historia|historinha)/.test(t)) { answer(original, 'A estrelinha curiosa', 'Uma estrelinha queria conhecer a Terra. Desceu numa noite tranquila, encontrou um pequeno robô olhando o céu e os dois passaram a noite descobrindo constelações. Quando amanheceu, ela voltou para casa levando uma nova amizade.', 'curious', 'HISTORINHA'); return; }
    if (/(qual a capital do brasil|capital do brasil)/.test(t)) { answer(original, 'Brasília.', 'A capital do Brasil fica no Distrito Federal.', 'proud', 'CURIOSIDADE'); return; }
    if(/(como voce esta|tudo bem|como vai)/.test(t)){const replies=[['Estou brilhando!','excited'],['Funcionando nos pixels e cheio de curiosidade.','curious'],['Um pouco sonolento, mas tudo bem.','sleepy'],['Pronto para aprontar umas brincadeiras!','happy']];const r=replies[Math.floor(Math.random()*replies.length)];answer(original,r[0],'E você, como está?',''+r[1]);return;}
    if(/(quem e voce|seu nome|o que voce e)/.test(t)){answer(original,'Eu sou o NEXO.','Seu pequeno companheiro robótico de tela. Tenho expressões, brincadeiras e funções para explorar.','proud');return;}
    const remember=original.match(/(?:lembre que|lembra que|guarde que|anota que)\s+(.+)/i);
    if(remember){const mem=getMemory();mem.notes.push(remember[1].slice(0,180));mem.notes=mem.notes.slice(-30);save(memoryKey,mem);answer(original,'Vou guardar isso.','A memória fica apenas neste navegador.','happy','MEMÓRIA');return;}
    if(/(o que eu pedi para lembrar|minhas lembrancas|o que voce lembra)/.test(t)){const notes=getMemory().notes;answer(original,notes.length?notes.slice(-8).map((n,i)=>`${i+1}. ${n}`).join('\n'):'Ainda não guardei nenhuma lembrança.','','curious','MEMÓRIA');return;}
    if(/(apaga|apague|limpa|limpe).*(memoria|lembranca)/.test(t)){save(memoryKey,{notes:[],chats:[]});answer(original,'Memória local limpa.','','neutral','MEMÓRIA');return;}
    if(state.nickname&&/(qual meu apelido|como voce me chama|meu nome)/.test(t)){answer(original,state.nickname,'Esse é o apelido salvo no NEXO.','happy','MEMÓRIA');return;}
    if(/(pisca|piscar|pisque)/.test(t)){setMood('wink',1200);answer(original,'😉','Piscadinha enviada.','wink','ANIMAÇÃO');return;}
    if(/(diferente|outra expressao|muda a cara|expressao)/.test(t)){const opts=['curious','surprised','shy','suspicious','proud','confused','amazed','embarrassed','cool','mischievous','laughing','worried','grumpy','dizzy','focused','playful','silly'];const chosen=opts[Math.floor(Math.random()*opts.length)];const action=['peek','bounce','squash','spin'][Math.floor(Math.random()*4)];answer(original,'Olha essa expressão!','Tenho ainda mais carinhas e reações para mostrar.',''+chosen,'ANIMAÇÃO');queueFaceReaction(chosen,action);return;}
    if(/(olha para|olhe para|acompanha)/.test(t)){setMood('curious',2600);answer(original,'Estou prestando atenção!','Meus olhos acompanham seus movimentos na tela.','curious');return;}

    const online=await askOnline(/^(detalhe|detalha|continue|continua|mais detalhes|explica melhor)$/.test(t) ? 'Explique um pouco mais a resposta anterior, em português simples e no máximo duas frases curtas.' : original);
    if(online?.reply){answer(original,online.reply,'Resumo da IA online · peça “detalhe” para continuar.','curious','NEXO • IA ONLINE');return;}
    if(online?.error){answer(original,'Não consegui falar com minha IA agora.',online.error,'confused','CONEXÃO');return;}
    answer(original,'Ainda estou aprendendo.','Conecte os dois cérebros online do NEXO no painel de controles para eu responder perguntas livres.','confused','AINDA ESTOU APRENDENDO');
  }

  $('commandForm').addEventListener('submit',e=>{e.preventDefault();const v=$('commandInput').value.trim();$('commandInput').value='';handleCommand(v);});
  $('closePanel').addEventListener('click',closePanel);scrim.addEventListener('click',closePanel);
  $('saveEndpoint').addEventListener('click',async()=>{
    const value=normalizeWorkerEndpoint($('aiEndpoint').value);
    if(value&&!/^https:\/\//i.test(value)){showToast('Use o endereço HTTPS completo do Worker');return;}
    state.endpoint=value;state.aiConnected=false;
    $('aiEndpoint').value=value;
    persistSettings({endpoint:value});
    if(!value){$('aiState').textContent='Não conectados';showToast('Conexão removida.');return;}
    $('aiState').textContent='Testando conexão…';showToast('Testando o servidor…',3500);
    try{
      const res=await fetch(`${value}/health`,{method:'GET',cache:'no-store'});
      const data=await res.json().catch(()=>({}));
      if(!res.ok)throw new Error(data.error || `O servidor respondeu HTTP ${res.status}.`);
      if(!data.ok)throw new Error(data.error || 'A ligação Workers AI (AI) não está ativa no Worker.');
      state.aiConnected=true;$('aiState').textContent='Dois cérebros conectados';showToast('NEXO conectado à IA!');chirp('success');
    }catch(error){
      const detail=error?.name==='TypeError'
        ? 'Não consegui acessar o Worker. Confira o endereço workers.dev e ALLOWED_ORIGIN.'
        : String(error?.message || 'Erro desconhecido');
      $('aiState').textContent=`Falha: ${detail}`;
      showToast(detail,6500);
    }
  });
  $('saveNickname').addEventListener('click',()=>{state.nickname=$('nicknameInput').value.trim().slice(0,24);persistSettings();showToast(state.nickname?'Apelido salvo!':'Apelido removido.');});
  $('clearMemory').addEventListener('click',()=>{save(memoryKey,{notes:[],chats:[]});showToast('Memória local apagada.');});
  document.querySelectorAll('.personality-choice').forEach(b=>b.addEventListener('click',()=>{state.personality=b.dataset.personality;document.querySelectorAll('.personality-choice').forEach(x=>x.classList.toggle('active',x===b));persistSettings();setMood('happy',1400);showToast('Personalidade atualizada.');}));
  document.querySelectorAll('.reaction-choice').forEach(button=>button.addEventListener('click',()=>{
    const type=button.dataset.reaction;
    const choices={
      carinho:{mood:'love',action:'heart_rain',sound:'heart',message:'Carinho recebido! 💗'},
      danca:{mood:'dance',action:'shimmy',sound:'dance',message:'Bora dançar! 🪩'},
      surpresa:{mood:'amazed',action:'starburst',sound:'gasp',message:'Surpresa de pixels! ✨'},
      aleatoria:{mood:['ecstatic','sassy','dreamy','derpy','hyper','sparkling'][Math.floor(Math.random()*6)],action:['spin_bounce','look_around','sneeze','scoot','sparkle_trail','hop','nope'][Math.floor(Math.random()*7)],sound:'rainbow',message:'Reação aleatória ativada!'}
    };
    const item=choices[type]||choices.aleatoria;
    setMood(item.mood,2800);playReaction(item.action);if(state.sound)chirp(item.sound);showToast(item.message);
  }));
  document.querySelectorAll('.wearable-choice').forEach(button=>button.addEventListener('click',()=>{
    const type=button.dataset.wearable, value=button.dataset.value;
    if(type==='hat') state.hat=value; else if(type==='glasses') state.glasses=value;
    applyAccessories(); persistSettings();
    setMood('excited',1300); playReaction('boing'); chirp(type==='hat'?'hat':'glasses');
    showToast(type==='hat'?'Visual do chapéu atualizado!':'Óculos atualizados!');
  }));
  document.querySelectorAll('.mode-choice').forEach(button=>button.addEventListener('click',()=>{closePanel();runMode(button.dataset.mode);}));

  function extractAddressedSpeech(spoken) {
    if (!state.voiceWakeGate) return String(spoken || '').trim();
    const clean = normalize(spoken);
    const match = clean.match(/^(?:(?:ei|hey|oi|ola|o|oh)\s+)?nexo\b\s*(.*)$/);
    if (!match) return null;
    return String(match[1] || '').replace(/^[\s,.:;!?-]+/, '').trim();
  }

  function startMic() {
    if (state.mic) { stopMic(); return; }
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Speech) { answer('Microfone','Este navegador não oferece reconhecimento de fala contínuo.','Tente o Chrome atualizado ou use o campo de texto.','confused'); return; }
    state.mic = true;
    updateStatus(); closePanel(); setMood('listening'); chirp('listening');
    showToast(state.voiceWakeGate ? 'Estou ouvindo. Comece dizendo “NEXO” para eu saber que é comigo.' : 'Microfone ligado. Toque em “MIC · SILENCIAR” para parar.', 5000);
    const launchSession = () => {
      if (!state.mic) return;
      const rec = new Speech();
      state.recognition = rec;
      rec.lang = 'pt-BR'; rec.interimResults = false; rec.maxAlternatives = 1; rec.continuous = true;
      rec.onresult = e => {
        for (let i = e.resultIndex; i < e.results.length; i++) {
          if (!e.results[i].isFinal) continue;
          const spoken = e.results[i][0]?.transcript?.trim();
          if (spoken) {
            const addressed = extractAddressedSpeech(spoken);
            if (addressed === null) continue; // Conversa ambiente: não é um comando dirigido ao NEXO.
            if (!addressed) { setMood('listening',1800); showToast('Estou aqui! Pode me perguntar.'); chirp('hello'); continue; }
            showToast(`Você chamou o NEXO: ${addressed}`, 2200);
            handleCommand(addressed);
          }
        }
      };
      rec.onerror = e => {
        if (!state.mic) return;
        if (['not-allowed','service-not-allowed','audio-capture'].includes(e.error)) {
          stopMic(); showToast('Microfone desligado. Confira a permissão do navegador.', 3500);
        } else if (e.error !== 'no-speech' && e.error !== 'aborted') {
          showToast('O reconhecimento pausou; tentando continuar…', 2600);
        }
      };
      rec.onend = () => {
        if (!state.mic) return;
        state.micRestartTimer = setTimeout(() => {
          if (state.mic) launchSession();
        }, 550);
      };
      try { rec.start(); }
      catch {
        stopMic();
        showToast('O navegador não conseguiu manter o microfone ativo. Tente ativá-lo novamente.', 3500);
      }
    };
    launchSession();
  }
  function stopMic() {
    state.mic = false;
    clearTimeout(state.micRestartTimer);
    const rec = state.recognition;
    state.recognition = null;
    if (rec) { rec.onend = null; try { rec.stop(); } catch { try { rec.abort(); } catch {} } }
    updateStatus();
    if (state.mood === 'listening') setMood('neutral');
    showToast('Microfone silenciado.');
  }
  $('wakeGateToggle').addEventListener('change',e=>{state.voiceWakeGate=!!e.target.checked;persistSettings();updatePanelLabels();showToast(state.voiceWakeGate?'Agora só respondo quando você disser NEXO.':'Atenção: posso reagir a conversas próximas.');});
  $('micButton').addEventListener('click', startMic);
  $('micMuteButton').addEventListener('click', stopMic);
  $('sensorControls').addEventListener('pointerdown', e => e.stopPropagation());
  $('sensorControls').addEventListener('pointerup', e => e.stopPropagation());

  function handleFaceBlendshapes(faceResult) {
    const categories=faceResult.faceBlendshapes?.[0]?.categories||[];
    if(!categories.length)return;
    const scores=Object.fromEntries(categories.map(item=>[item.categoryName,item.score]));
    const now=Date.now();
    const can=(name,ms=7000)=>now-(state.lastFaceReactionAt[name]||0)>ms;
    if((scores.mouthSmileLeft||0)+(scores.mouthSmileRight||0)>.95&&can('smile')){
      state.lastFaceReactionAt.smile=now;setMood('laughing',2300);playReaction('bounce');
      requestEmotion('A expressão facial parece mostrar um sorriso.','camera_smile');showToast('Sorriso detectado! 😄');return;
    }
    const left=scores.eyeBlinkLeft||0,right=scores.eyeBlinkRight||0;
    if(((left>.72&&right<.28)||(right>.72&&left<.28))&&can('wink',8500)){
      state.lastFaceReactionAt.wink=now;setMood('mischievous',2200);playReaction('wink');
      requestEmotion('Foi detectada uma piscadela.','camera_wink');showToast('Piscadinha recebida!');return;
    }
    if((scores.browInnerUp||0)>.52&&can('brow',9000)){
      state.lastFaceReactionAt.brow=now;setMood('amazed',2000);playReaction('peek');
      requestEmotion('Sobrancelhas erguidas foram detectadas, como expressão de surpresa.','camera_brow');showToast('Opa! Que surpresa!');return;
    }
    if((scores.jawOpen||0)>.62&&can('wow',8000)){
      state.lastFaceReactionAt.wow=now;setMood('ecstatic',2100);playReaction('boing');if(state.sound)chirp('facewow');
      requestEmotion('Foi detectada abertura da boca, um gesto facial de surpresa.','camera_wow');showToast('Uau! 😮');return;
    }
    if((scores.mouthPucker||0)>.64&&can('pout',9000)){
      state.lastFaceReactionAt.pout=now;setMood('sassy',1900);playReaction('peek_left');
      requestEmotion('Foi detectado um movimento de lábios franzidos.','camera_pout');showToast('Bico detectado!');return;
    }
    if((scores.cheekSquintLeft||0)+(scores.cheekSquintRight||0)>1.0&&can('laugh',9000)){
      state.lastFaceReactionAt.laugh=now;setMood('laughing',2200);playReaction('wiggle');if(state.sound)chirp('giggle');
      requestEmotion('Foi detectado um sorriso com bochechas levantadas.','camera_laugh');showToast('Hehe! 😄');
    }
  }
  function handleRecognizedGesture(gesture) {
    if(!gesture)return;
    if(state.game?.type==='gestureSequence'){
      const game=state.game;const expected=game.sequence[game.index];
      if(gesture===expected){game.index++;if(game.index>=game.sequence.length){state.game=null;answer('SEQUÊNCIA DE GESTOS','Combo completo!','Você acertou todos os gestos. NEXO impressionado!','ecstatic','VITÓRIA');queueFaceReaction('ecstatic','tada');return;}showToast(`Acertou ${game.index}/${game.sequence.length}! Próximo: ${gestureNames[game.sequence[game.index]]}.`);setMood('proud',1100);chirp('success');}
      else{game.index=0;showToast('Ops! Sequência reiniciada. Comece pelo primeiro gesto.');setMood('puzzled',1300);chirp('oops');}
      return;
    }
    const moves={Closed_Fist:'pedra',Open_Palm:'papel',Victory:'tesoura'};
    if(state.game?.type==='rpsGesture'&&moves[gesture]){
      const user=moves[gesture],opts=['pedra','papel','tesoura'],bot=opts[Math.floor(Math.random()*3)];state.game=null;
      const result=user===bot?'Empatamos!':({pedra:'tesoura',papel:'pedra',tesoura:'papel'}[user]===bot?'Você venceu!':'Eu ganhei!');
      const face=result==='Você venceu!'?'proud':result==='Empatamos!'?'curious':'playful';
      answer('PEDRA, PAPEL E TESOURA',result,`Você: ${user}. NEXO: ${bot}.` ,face,'JOGO POR GESTOS');queueFaceReaction(face,result==='Você venceu!'?'celebrate':'bounce');return;
    }
    if(state.game?.type==='gestureChallenge'){
      const expected=state.game.expected;
      if(gesture===expected){state.game=null;answer('DESAFIO DE GESTOS','Conseguiu!','Você fez o gesto certo. Quer outra rodada?','proud','DESAFIO CONCLUÍDO');queueFaceReaction('proud','celebrate');}
      else showToast(`Quase! Eu pedi: ${gestureNames[expected]}.`);
      return;
    }
    const reactions={
      Open_Palm:{mood:'love',action:'peek',sound:'wave',message:'Aceno com a mão aberta.'},
      Thumb_Up:{mood:'proud',action:'celebrate',sound:'thumbs',message:'Polegar para cima.'},
      Victory:{mood:'amazed',action:'sparkle_dodge',sound:'dodge',message:'Sinal de paz.'},
      Closed_Fist:{mood:'cool',action:'shake',sound:'tap',message:'Punho fechado, como um cumprimento de robô.'},
      Pointing_Up:{mood:'focused',action:'peek',sound:'curious',message:'Dedo indicador levantado, como uma ideia.'},
      Thumb_Down:{mood:'worried',action:'squash',sound:'error',message:'Polegar para baixo.'},
      ILoveYou:{mood:'embarrassed',action:'heartburst',sound:'love',message:'Sinal de amor com a mão.'},
      Pinch:{mood:'focused',action:'sparkle',sound:'magic',message:'Pinça detectada! Um toque mágico de pixels.'},
      Finger_Heart:{mood:'love',action:'heartburst',sound:'love',message:'Um mini coração com os dedos! 💗'},
      Three_Fingers:{mood:'starry',action:'boing',sound:'triple',message:'Três dedos no ar! Estrelinhas para você.'},
      Rock_On:{mood:'hyper',action:'wiggle',sound:'riff',message:'Gesto de rock! Pequeno show robótico!'},
      OK:{mood:'proud',action:'pulse',sound:'sparkly',message:'OK perfeito! Selo de aprovação do NEXO.'},
      Call_Me:{mood:'playful',action:'peek_right',sound:'callme',message:'Me liga? Alô, central de pixels!'},
      Four_Fingers:{mood:'ecstatic',action:'tada',sound:'tada',message:'Quatro dedos! Quase uma mão cheia de diversão.'},
      Swipe_Left:{mood:'sneaky',action:'peek_left',sound:'swipe',message:'Você deslizou a mão para a esquerda!'},
      Swipe_Right:{mood:'sassy',action:'peek_right',sound:'swipe',message:'Você deslizou a mão para a direita!'},
      Wave:{mood:'ecstatic',action:'wave_bye',sound:'wave',message:'Acenou para mim! Oi de volta! 👋'},
      Pinky_Up:{mood:'playful',action:'shimmy',sound:'shimmy',message:'Mindinho para cima! Pequeno cumprimento robótico.'},
      Hands_Together:{mood:'grateful',action:'heart_rain',sound:'heart',message:'Mãos juntinhas! Recebi o gesto. 💗'}
    };
    const item=reactions[gesture];if(!item)return;
    setMood(item.mood,2600);playReaction(item.action);if(state.sound)chirp(item.sound);
    showToast(item.message);requestEmotion(item.message,`camera_${gesture.toLowerCase()}`);
  }
  function classifyExtraGesture(landmarks) {
    if(!Array.isArray(landmarks)||landmarks.length<21)return '';
    const distance=(a,b)=>Math.hypot(landmarks[a].x-landmarks[b].x,landmarks[a].y-landmarks[b].y);
    const palmWidth=Math.max(.001,distance(5,17));
    const thumbIndex=distance(4,8)/palmWidth, thumbMiddle=distance(4,12)/palmWidth;
    // Usar distâncias normalizadas ajuda quando a mão está mais perto ou mais longe da câmera.
    const extended=(tip,pip)=>landmarks[tip].y < landmarks[pip].y-.025;
    const index=extended(8,6), middle=extended(12,10), ring=extended(16,14), pinky=extended(20,18);
    const thumbExtended=distance(4,2)/palmWidth>.48;
    if(thumbIndex<.30 && middle && ring && pinky)return 'OK';
    if(thumbMiddle<.30 && !index && !ring && !pinky)return 'Finger_Heart';
    if(thumbIndex<.30)return 'Pinch';
    if(thumbExtended&&pinky&&!index&&!middle&&!ring)return 'Call_Me';
    if(index&&middle&&ring&&pinky&&!thumbExtended)return 'Four_Fingers';
    if(index&&middle&&ring&&!pinky)return 'Three_Fingers';
    if(index&&pinky&&!middle&&!ring)return 'Rock_On';
    if(!index&&!middle&&!ring&&pinky&&!thumbExtended)return 'Pinky_Up';
    return '';
  }

  async function startCamera(){
    if(state.camera){stopCamera();showToast('Câmera desligada.');return;}
    closePanel();
    if(!navigator.mediaDevices?.getUserMedia){answer('Câmera','Este navegador não oferece acesso à câmera.','Use uma página HTTPS no Chrome atualizado.','confused');return;}
    try{
      const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:320},height:{ideal:240},frameRate:{ideal:5,max:8}},audio:false});
      state.stream=stream;state.camera=true;updateStatus();video.srcObject=stream;await video.play();
      const vision=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14');
      if(!state.camera)return;
      const visionFiles=await vision.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
      if(!state.camera)return;
      const faceModel='https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
      const gestureModel='https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task';
      const [face, hands]=await Promise.all([
        vision.FaceLandmarker.createFromOptions(visionFiles,{baseOptions:{modelAssetPath:faceModel,delegate:'CPU'},runningMode:'VIDEO',numFaces:1,outputFaceBlendshapes:true}),
        vision.GestureRecognizer.createFromOptions(visionFiles,{baseOptions:{modelAssetPath:gestureModel,delegate:'CPU'},runningMode:'VIDEO',numHands:2})
      ]);
      if(!state.camera){face.close();hands.close();return;}
      state.faceLandmarker=face;state.gestureRecognizer=hands;
      $('cameraLabel').textContent='Desligar câmera';$('cameraHint').textContent='Gestos e expressões';updateStatus();showToast('Câmera ativa. Gestos e expressões são analisados no telefone.');
      state.cameraLoop=setInterval(()=>{
        if(!state.camera||video.readyState<2||!state.faceLandmarker||!state.gestureRecognizer)return;
        const stamp=performance.now();
        try{
          const faceResult=state.faceLandmarker.detectForVideo(video,stamp);
          const lm=faceResult.faceLandmarks?.[0];
          if(lm){
            // A câmera apenas estima movimento da boca; nunca transcreve nem envia o vídeo.
            const mouthGap=Math.abs(lm[13].y-lm[14].y);
            const mouthWidth=Math.max(.001,Math.abs(lm[61].x-lm[291].x));
            const mouthOpen=(mouthGap/mouthWidth)>.075;
            state.mouthFrames=mouthOpen?state.mouthFrames+1:0;
            if(state.mouthFrames>=2&&Date.now()-state.lastSpeakingAt>9000){
              state.lastSpeakingAt=Date.now();state.mouthFrames=0;
              setMood('happy',2200);playReaction('peek');
              requestEmotion('A pessoa na frente da câmera parece estar falando.','camera_speaking');
              showToast('Você está falando! Oi!');
            }
            handleFaceBlendshapes(faceResult);
          }else state.mouthFrames=0;

          const handResult=state.gestureRecognizer.recognizeForVideo(video,stamp);
          const candidates=(handResult.gestures||[]).map(group=>group?.[0]).filter(Boolean).sort((a,b)=>(b.score||0)-(a.score||0));
          const landmarks=handResult.landmarks||[];
          let custom=landmarks.map(classifyExtraGesture).find(Boolean)||'';
          const now=Date.now();
          const openHands=candidates.filter(item=>item.categoryName==='Open_Palm'&&(item.score||0)>.70).length;
          if(!custom && openHands===1 && landmarks[0]?.[0]){
            const x=landmarks[0][0].x,dt=now-(state.lastPalmAt||0),dx=state.lastPalmX==null?0:x-state.lastPalmX;
            if(dt>100&&dt<950&&Math.abs(dx)>.045){
              const direction=Math.sign(dx);
              if(state.lastPalmDirection && direction!==state.lastPalmDirection) state.palmDirectionChanges++;
              state.lastPalmDirection=direction;
              if(state.palmDirectionChanges>=2){custom='Wave';state.palmDirectionChanges=0;state.lastPalmDirection=0;}
              else if(Math.abs(dx)>.24) custom=dx<0?'Swipe_Left':'Swipe_Right';
            }else if(dt>1100){state.palmDirectionChanges=0;state.lastPalmDirection=0;}
            state.lastPalmX=x;state.lastPalmAt=now;
          } else if(openHands!==1){state.lastPalmX=null;state.lastPalmAt=0;state.lastPalmDirection=0;state.palmDirectionChanges=0;}
          if(!custom && landmarks.length>=2 && landmarks[0]?.[0] && landmarks[1]?.[0]){
            const wristGap=Math.hypot(landmarks[0][0].x-landmarks[1][0].x,landmarks[0][0].y-landmarks[1][0].y);
            if(wristGap<.12 && now-(state.lastGestureAt.hands_together||0)>4200){custom='Hands_Together';state.lastGestureAt.hands_together=now;}
          }
          if(openHands>=2&&now-(state.lastGestureAt.two_open||0)>6000){
            state.lastGestureAt.two_open=now;setMood('excited',2600);playReaction('celebrate');
            showToast('Duas mãos no ar! Festa!');requestEmotion('A pessoa levantou as duas mãos abertas.','camera_both_hands');
          }else{
            const top=candidates[0];
            const gesture=custom || top?.categoryName;
            const confidence=custom?0.76:(top?.score||0);
            if(gesture&&confidence>.70&&now-(state.lastGestureAt[gesture]||0)>3000){
              state.lastGestureAt[gesture]=now;handleRecognizedGesture(gesture);
            }
          }
        }catch{}
      },260);
    }catch(e){if(!state.camera)return;stopCamera();answer('Câmera','Não consegui iniciar a visão.','Verifique a permissão e a conexão. O NEXO carrega os detectores de gestos pela internet.','confused');}
  }
  function stopCamera(){
    state.camera=false;clearInterval(state.cameraLoop);
    try{state.faceLandmarker?.close();}catch{}
    try{state.gestureRecognizer?.close();}catch{}
    state.faceLandmarker=null;state.gestureRecognizer=null;
    if(state.stream)state.stream.getTracks().forEach(t=>t.stop());
    state.stream=null;video.srcObject=null;state.mouthFrames=0;updateStatus();
    $('cameraLabel').textContent='Câmera';$('cameraHint').textContent='Detectar rosto e gestos';showToast('Câmera desligada.');
  }
  $('cameraButton').addEventListener('click',startCamera);
  $('cameraOffButton').addEventListener('click',stopCamera);

  $('soundButton').addEventListener('click',()=>{state.sound=!state.sound;$('soundLabel').textContent=state.sound?'Sons':'Ativar sons';$('soundHint').textContent=state.sound?'Ativados':'Desativados';persistSettings();if(state.sound)chirp('happy');});
  function updatePanelLabels(){
    $('soundLabel').textContent=state.sound?'Sons':'Ativar sons'; $('soundHint').textContent=state.sound?'Ativados':'Desativados';
    $('aiState').textContent=state.aiConnected?'Dois cérebros conectados':state.endpoint?'Endereço salvo · testar':'Não conectados';
    $('micLabel').textContent=state.mic?'Silenciar microfone':'Microfone'; $('micHint').textContent=state.mic?(state.voiceWakeGate?'Diga “NEXO” para chamar':'Escuta contínua ligada'):(state.voiceWakeGate?'Diga “NEXO” antes da pergunta':'Ativar escuta contínua');
    $('cameraLabel').textContent=state.camera?'Desligar câmera':'Câmera'; $('cameraHint').textContent=state.camera?'Gestos e fala':'Detectar rosto e gestos';
  }
  function updateSensorButtons(){
    const controls=$('sensorControls');
    controls.classList.toggle('show-mic',state.mic);
    controls.classList.toggle('show-camera',state.camera);
    $('micMuteButton').classList.toggle('active',state.mic);
    $('cameraOffButton').classList.toggle('active',state.camera);
    $('micMuteButton').setAttribute('aria-pressed',String(state.mic));
    $('cameraOffButton').setAttribute('aria-pressed',String(state.camera));
    updatePanelLabels();
  }


  // Gestos: deslizar para baixo abre os controles; tocar no rosto gera uma reação.
  stage.addEventListener('pointerdown',e=>{state.pointerStart={x:e.clientX,y:e.clientY,time:Date.now()};},{passive:true});
  stage.addEventListener('pointerup',e=>{
    if(!state.pointerStart)return;const dx=e.clientX-state.pointerStart.x,dy=e.clientY-state.pointerStart.y,elapsed=Date.now()-state.pointerStart.time;state.pointerStart=null;
    if(Math.abs(dy)>55&&dy>0){openPanel();return;}
    if(Math.abs(dx)>70){setMood(dx>0?'curious':'suspicious',1900);chirp('tap');return;}
    if(Math.abs(dy)>70&&dy<0){setMood('dance',2300);chirp('dance');return;}
    if(Math.abs(dx)<18&&Math.abs(dy)<18){
      if(elapsed>720){setMood('bashful',2200);playReaction('heartburst');chirp('giggle');showToast('Aaaah, carinho demorado! 💗');return;}
      const now=Date.now();if(now-state.lastTap<340){setMood('ecstatic',2200);playReaction('boing');chirp('happy');}else{setMood(state.sleeping?'excited':'love',1600);if(state.sleeping)state.sleeping=false;chirp('love');}state.lastTap=now;
    }
  },{passive:true});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closePanel();return;}if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.key.toLowerCase()==='k')openPanel();});
  // Desktop: clique direito abre controles sem colocar botões permanentes na tela.
  stage.addEventListener('contextmenu',e=>{e.preventDefault();openPanel();});
  // Ao sair da página, interrompe a câmera e o microfone.
  document.addEventListener('visibilitychange',()=>{if(document.hidden){if(state.mic)stopMic();if(state.camera)stopCamera();}});
  window.addEventListener('pagehide',()=>{if(state.mic)stopMic();if(state.camera)stopCamera();});
  window.addEventListener('online',()=>{$('connectionState').textContent='Conectado';});
  window.addEventListener('offline',()=>{$('connectionState').textContent='Sem internet';showToast('Alguns recursos precisam de internet.');});
  $('connectionState').textContent=navigator.onLine?'Conectado':'Sem internet';
  if(!navigator.onLine)showToast('Conecte à internet para os recursos online.',3500);
  if(state.endpoint){
    fetch(`${workerBase()}/health`,{cache:'no-store'}).then(async r=>{
      const d=await r.json().catch(()=>({}));
      if(!r.ok || !d.ok) throw new Error(d.error || `HTTP ${r.status}`);
      state.aiConnected=true;$('aiState').textContent='Dois cérebros conectados';
    }).catch(error=>{
      state.aiConnected=false;
      const detail=String(error?.message || 'sem resposta');
      $('aiState').textContent=`Falha: ${detail}`;
    });
  }
})();
