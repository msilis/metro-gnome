let metronomeAudioContext = null;
let isPlaying = false;
let startTime;
let currentTwelveletNote;
let tempo = 60.0;
let meter = 4;
let masterVolume = 0.5;
let lookahead = 25.0;
let accentVolume = 1;

let scheduleAheadTime = 0.1;

let nextNoteTime = 0.0;
let noteLength = 0.05;
const notesInQueue = [];

let timeWorker = null;

const startButton = document.getElementById("startButton");
const bpmDisplay = document.getElementById("bpmDisplay");
const bpmSelector = document.getElementById("bpmSelector");
const minusButton = document.getElementById("minusButton");
const plusButton = document.getElementById("plusButton");
const bpm = document.getElementById("bpm");

bpmSelector.addEventListener("change", (e) => {
  tempo = Number(e.target.value);
  bpm.innerHTML = e.target.value;

  return () => {
    bpmSelector.removeEventListener("change", () => {
      tempo = Number(e.target.value);
      bpmDisplay.innerHTML = e.target.value;
    });
  };
});

const decreaseTempoByOne = () => {
  if (tempo < 41) return;
  tempo -= 1;
  bpm.innerHTML = tempo;
  bpmSelector.value = tempo;
};

minusButton.addEventListener("click", decreaseTempoByOne);
minusButton.addEventListener("keydown", (e) => {
  if (e.key === "Enter") decreaseTempoByOne();
});

const increaseTempoByOne = () => {
  if (tempo <= 239) {
    tempo += 1;
    bpm.innerHTML = tempo;
    bpmSelector.value = tempo;
  } else return;
};

plusButton.addEventListener("click", increaseTempoByOne);
plusButton.addEventListener("keydown", (e) => {
  if (e.key === "Enter") increaseTempoByOne();
});

function reset() {
  tempo = 60;
  bpm.innerHTML = 60;
  bpmSelector.value = 60;
}

function maxBeats() {
  const beats = meter * 12;
  return beats;
}

function nextTwelvelet() {
  const secondsPerBeat = 60.0 / tempo;
  nextNoteTime += 0.08333 * secondsPerBeat;
  currentTwelveletNote++;

  if (currentTwelveletNote === maxBeats()) {
    currentTwelveletNote = 0;
  }
}

function calcVolume(beatVolume) {
  return beatVolume * masterVolume;
}

function scheduleNote(beatNumber, time) {
  notesInQueue.push({ note: beatNumber, time: time });

  if (beatNumber % 12 === 0) {
    const osc = metronomeAudioContext.createOscillator();
    osc.type = "sine";
    const gainNode = metronomeAudioContext.createGain();

    osc.connect(gainNode);
    gainNode.connect(metronomeAudioContext.destination);

    // Leaving here for later in case I want accents
    // if (beatNumber % maxBeats() === 0) {
    //   if (accentVolume > 0.25) {
    //     osc.frequency.value = 950.0;
    //     gainNode.gain.value = calcVolume(accentVolume);
    //   } else {
    //     gainNode.gain.value = 0;
    //   }
    // } else {
    //   osc.frequency.value = 880.0;
    //   gainNode.gain.value = calcVolume(accentVolume);
    // }

    const now = metronomeAudioContext.currentTime;

    const pitch = 950.0;
    osc.frequency.setValueAtTime(pitch * 1.4, time);
    osc.frequency.exponentialRampToValueAtTime(pitch, time + 0.015);
    gainNode.gain.setValueAtTime(0.001, time);
    gainNode.gain.linearRampToValueAtTime(0.8, time + 0.002);
    gainNode.gain.exponentialRampToValueAtTime(0.001, time + 0.09);
    // Leaving here for later in case I want accents
    // gainNode.gain.value = calcVolume(accentVolume);
    //
    const bufferSize = metronomeAudioContext.sampleRate * 0.02;
    const noiseBuffer = metronomeAudioContext.createBuffer(
      1,
      bufferSize,
      metronomeAudioContext.sampleRate,
    );
    const data = noiseBuffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = metronomeAudioContext.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = metronomeAudioContext.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(pitch * 2.2, time);
    filter.Q.setValueAtTime(4, time);

    const noiseGain = metronomeAudioContext.createGain();
    noiseGain.gain.setValueAtTime(4.4, time);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.015);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(metronomeAudioContext.destination);

    osc.start(time);
    osc.stop(time + 0.1);

    noise.start(time);
    noise.stop(time + 0.02);
  }
}

function scheduler() {
  while (nextNoteTime < metronomeAudioContext.currentTime + scheduleAheadTime) {
    scheduleNote(currentTwelveletNote, nextNoteTime);
    nextTwelvelet();
  }
}

function play() {
  isPlaying = !isPlaying;

  if (isPlaying) {
    currentTwelveletNote = 0;
    nextNoteTime = metronomeAudioContext.currentTime;
    timeWorker.postMessage("start");
  } else {
    timeWorker.postMessage("stop");
  }
}

startButton.addEventListener("click", () => {
  play();
  startButton.innerHTML = isPlaying ? "Stop" : "Start";
});

function init() {
  metronomeAudioContext = new AudioContext();
  timeWorker = new Worker("worker.js");

  timeWorker.onmessage = function (e) {
    if (e.data === "tick") {
      scheduler();
    } else {
      console.log("message: ", e.data);
    }
  };
  timeWorker.postMessage({ interval: lookahead });
}

window.addEventListener("load", init);
