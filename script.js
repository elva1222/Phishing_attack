const captchaCanvas = document.getElementById("captchaCanvas");
const ctx = captchaCanvas.getContext("2d");
const refreshCaptchaBtn = document.getElementById("refreshCaptcha");
const submitBtn = document.getElementById("submitBtn");

const plateInput = document.getElementById("plate");
const captchaInput = document.getElementById("captchaInput");

const plateError = document.getElementById("plateError");
const captchaError = document.getElementById("captchaError");

const resultBox = document.getElementById("resultBox");
const resultText = document.getElementById("resultText");
const resultVehicleType = document.getElementById("resultVehicleType");
const resultPlate = document.getElementById("resultPlate");

const progressSteps = document.querySelectorAll(".progress-step");

let captchaCode = "";

function randomNumberString(length) {
  let text = "";
  for (let i = 0; i < length; i++) {
    text += Math.floor(Math.random() * 10);
  }
  return text;
}

function drawCaptcha() {
  captchaCode = randomNumberString(4);

  ctx.clearRect(0, 0, captchaCanvas.width, captchaCanvas.height);
  ctx.fillStyle = "#fffdf2";
  ctx.fillRect(0, 0, captchaCanvas.width, captchaCanvas.height);

  for (let i = 0; i < 16; i++) {
    ctx.strokeStyle = `hsl(${Math.random() * 360}, 70%, 60%)`;
    ctx.beginPath();
    ctx.moveTo(Math.random() * captchaCanvas.width, Math.random() * captchaCanvas.height);
    ctx.lineTo(Math.random() * captchaCanvas.width, Math.random() * captchaCanvas.height);
    ctx.stroke();
  }

  for (let i = 0; i < captchaCode.length; i++) {
    const x = 24 + i * 38;
    const y = 36 + Math.random() * 8;
    const angle = (Math.random() - 0.5) * 0.5;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.font = "bold 36px Arial";
    ctx.fillStyle = i % 2 === 0 ? "#233cff" : "#7d3cff";
    ctx.fillText(captchaCode[i], 0, 0);
    ctx.restore();
  }

  for (let i = 0; i < 30; i++) {
    ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.2})`;
    ctx.beginPath();
    ctx.arc(
      Math.random() * captchaCanvas.width,
      Math.random() * captchaCanvas.height,
      Math.random() * 2 + 1,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
}

function getSelectedVehicleType() {
  const checked = document.querySelector('input[name="vehicleType"]:checked');
  return checked ? checked.value : "汽車";
}

function setProgress(stepNumber) {
  progressSteps.forEach((step, index) => {
    if (index < stepNumber) {
      step.classList.add("active");
    } else {
      step.classList.remove("active");
    }
  });
}

function clearErrors() {
  plateError.textContent = "";
  captchaError.textContent = "";

  plateInput.classList.remove("input-error");
  captchaInput.classList.remove("input-error");
}

function normalizePlate(value) {
  return value.trim().toUpperCase();
}

/*
  支援這幾種常見格式：
  ABC-1234
  AB-1234
  123-ABC
  1234-AB
  ABC1234
  AB1234
  123ABC
  1234AB
*/
function isValidPlate(plate) {
  const patterns = [
    /^[A-Z]{2,3}-\d{4}$/,
    /^\d{3,4}-[A-Z]{2,3}$/,
    /^[A-Z]{2,3}\d{4}$/,
    /^\d{3,4}[A-Z]{2,3}$/
  ];

  return patterns.some((pattern) => pattern.test(plate));
}

function validateForm() {
  clearErrors();
  let isValid = true;

  const plate = normalizePlate(plateInput.value);
  const inputCaptcha = captchaInput.value.trim();

  if (!plate) {
    plateError.textContent = "請輸入車牌號碼。";
    plateInput.classList.add("input-error");
    isValid = false;
  } else if (!isValidPlate(plate)) {
    plateError.textContent = "車牌格式錯誤，請輸入如 ABC-1234、AB-1234、123-ABC。";
    plateInput.classList.add("input-error");
    isValid = false;
  }

  if (!inputCaptcha) {
    captchaError.textContent = "請輸入驗證碼。";
    captchaInput.classList.add("input-error");
    isValid = false;
  } else if (inputCaptcha !== captchaCode) {
    captchaError.textContent = "驗證碼錯誤，請重新輸入。";
    captchaInput.classList.add("input-error");
    isValid = false;
    drawCaptcha();
    captchaInput.value = "";
  }

  return isValid;
}

refreshCaptchaBtn.addEventListener("click", drawCaptcha);

plateInput.addEventListener("input", () => {
  plateInput.value = plateInput.value.toUpperCase();

  if (plateInput.value.trim()) {
    const plate = normalizePlate(plateInput.value);

    if (isValidPlate(plate)) {
      plateError.textContent = "";
      plateInput.classList.remove("input-error");
    }
  }
});

captchaInput.addEventListener("input", () => {
  if (captchaInput.value.trim()) {
    captchaError.textContent = "";
    captchaInput.classList.remove("input-error");
  }
});

submitBtn.addEventListener("click", () => {
  setProgress(2);

  if (!validateForm()) {
    setProgress(1);
    resultBox.classList.remove("show");
    return;
  }

  const vehicleType = getSelectedVehicleType();
  const plate = normalizePlate(plateInput.value);

  resultVehicleType.textContent = vehicleType;
  resultPlate.textContent = plate;

  resultText.innerHTML =
    `您目前看到的是教學展示結果。<br>` +
    `本頁以台中市停車費查詢情境為主題，重現查詢頁常見的資訊編排、表單互動與結果呈現方式。<br>` +
    `本系統不會連接任何真實官方平台，也不會送出、查詢或保存資料。<br>` +
    `若收到真實停車費通知，請務必自行前往正式官方網站或服務窗口確認。`;

  resultBox.classList.add("show");
  setProgress(3);
  resultBox.scrollIntoView({ behavior: "smooth", block: "start" });
});

setProgress(1);
drawCaptcha();