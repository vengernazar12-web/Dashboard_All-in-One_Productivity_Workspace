const randomGeneratorsWrap = document.querySelector('div.random-generators-wrap');
// Open
const openRandomGeneratorsBtn = dashboardSidebar.querySelector('button.open-random-generators-wrap');
openRandomGeneratorsBtn.addEventListener('click', async () => {
  closeAllWraps();
  randomGeneratorsWrap.classList.add('show');

  history.pushState(null, null, '#randomGenerators');
  document.title = 'Dashboard ∙ Random generators';
});

// --- Logic ---
const randomGeneratorLoader = randomGeneratorsWrap.querySelector('span.loader');
const randomGeneratorMainCont = randomGeneratorsWrap.firstElementChild;

// UUID ***
const randomGeneratorUUID = randomGeneratorMainCont.querySelector('div.uuid');
const randomGeneratorUUIDResult = randomGeneratorUUID.querySelector('p');

randomGeneratorUUID.querySelector('button')
  .addEventListener('click', () => {
    const uuid = crypto.randomUUID();
    randomGeneratorUUIDResult.innerHTML = `${uuid}<button onClick="navigator.clipboard.writeText('${uuid}'); showResponseFn('Copied!')"><svg><use href='#copy-code'></use></svg></button>`;
  });

// NUMBER ***
const randomGeneratorNUMBER = randomGeneratorMainCont.querySelector('div.number');
const randomGeneratorNUMBERResult = randomGeneratorNUMBER.querySelector('p');
const randomGeneratorNUMBERMin = randomGeneratorNUMBER.querySelector('input#min');
const randomGeneratorNUMBERMax = randomGeneratorNUMBER.querySelector('input#max');

randomGeneratorNUMBER.querySelector('button')
  .addEventListener('click', () => {
    const min = randomGeneratorNUMBERMin.value.trim();
    const max = randomGeneratorNUMBERMax.value.trim();

    if (isNaN(min) || isNaN(max)) return showResponseFn('Min or max is not a number');
    if (min > max) return showResponseFn('Your min number is greater than the max');

    const randomNum = Math.floor(Math.random() * (max - min + 1)) + +min;
    randomGeneratorNUMBERResult.innerHTML = `${randomNum}<button onClick="navigator.clipboard.writeText('${randomNum}'); showResponseFn('Copied!')"><svg><use href='#copy-code'></use></svg></button>`;
  });

// PASSWORD ***
const randomGeneratorPASSWORD = randomGeneratorMainCont.querySelector('div.password');
const randomGeneratorPASSWORDArgs = randomGeneratorPASSWORD.querySelector('div.arguments');

const randomGeneratorPASSWORDLetters = randomGeneratorPASSWORDArgs.querySelector('.letters > input[type="checkbox"]'),
  randomGeneratorPASSWORDNumbers = randomGeneratorPASSWORDArgs.querySelector('.numbers > input[type="checkbox"]'),
  randomGeneratorPASSWORDSymbols = randomGeneratorPASSWORDArgs.querySelector('.symbols > input[type="checkbox"]'),
  randomGeneratorPASSWORDLength = randomGeneratorPASSWORDArgs.querySelector('.length > input[type="number"]');

const randomGeneratorPASSWORDResult = randomGeneratorPASSWORD.querySelector('p');

randomGeneratorPASSWORD.querySelector('button')
  .addEventListener('click', () => {
    let lng = Number(randomGeneratorPASSWORDLength.value.trim());
    if (lng < 8 || lng > 32) return showResponseFn('Please enter correct password length (8 ≤ length ≤ 32)');

    let charset = '';
    if (randomGeneratorPASSWORDLetters.checked) charset += "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (randomGeneratorPASSWORDNumbers.checked) charset += "0123456789";
    if (randomGeneratorPASSWORDSymbols.checked) charset += "!@#$%^&*()-_=+[]{}/\\~;:";

    if (!charset) return showResponseFn('Select at least one character set.');

    let pass = '';
    while (lng-- > 0) pass += charset[Math.floor(Math.random() * charset.length)];

    randomGeneratorPASSWORDResult.innerHTML = `${pass}<button class='copy-btn' onclick='navigator.clipboard.writeText("${pass}"); showResponseFn("Copied!")'><svg><use href='#copy-code'></use></svg></button>`;
  });

// HASHES ***
async function generateHash(text, algorithm = 'SHA-256') {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);

  const hashBuffer = await crypto.subtle.digest(algorithm, data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));

  return hashArray
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

const randomGeneratorHASHES = randomGeneratorMainCont.querySelector('div.hashes');
const randomGeneratorHASHESTextarea = randomGeneratorHASHES.querySelector('textarea');
const randomGeneratorHASHESResult = randomGeneratorHASHES.querySelector('div.result');

randomGeneratorHASHES.querySelector('button')
  .addEventListener('click', async () => {
    const value = randomGeneratorHASHESTextarea.value;

    const [sha_1, sha_256, sha_384, sha_512] = await Promise.all([
      generateHash(value, 'SHA-1'),
      generateHash(value, 'SHA-256'),
      generateHash(value, 'SHA-384'),
      generateHash(value, 'SHA-512')
    ]);

    randomGeneratorHASHESResult.innerHTML = `
<div>
  <h4>SHA-1</h4>
  <p>${sha_1}<button class='copy-btn' onclick='navigator.clipboard.writeText("${sha_1}"); showResponseFn("Copied!")'><svg><use href='#copy-code'></use></svg></button></p>
</div>
<div>
  <h4>SHA-256</h4>
  <p>${sha_256}<button class='copy-btn' onclick='navigator.clipboard.writeText("${sha_256}"); showResponseFn("Copied!")'><svg><use href='#copy-code'></use></svg></button></p>
</div>
<div>
  <h4>SHA-384</h4>
  <p>${sha_384}<button class='copy-btn' onclick='navigator.clipboard.writeText("${sha_384}"); showResponseFn("Copied!")'><svg><use href='#copy-code'></use></svg></button></p>
</div>
<div>
  <h4>SHA-512</h4>
  <p>${sha_512}<button class='copy-btn' onclick='navigator.clipboard.writeText("${sha_512}"); showResponseFn("Copied!")'><svg><use href='#copy-code'></use></svg></button></p>
</div>
`;
  });

// HEX ***
const randomGeneratorHEX = randomGeneratorMainCont.querySelector('div.HEX');
const randomGeneratorHEXResult = randomGeneratorHEX.querySelector('p');
const randomGeneratorHEXAlpha = randomGeneratorHEX.querySelector('div.alpha > input[type="checkbox"]');

randomGeneratorHEX.querySelector('button')
  .addEventListener('click', () => {
    const needAlpha = randomGeneratorHEXAlpha.checked;

    const symbols = '0123456789ABCDEF';
    let lng = needAlpha ? 8 : 6;

    let randomHex = '#';
    while (lng-- > 0) randomHex += symbols[Math.floor(Math.random() * symbols.length)];

    randomGeneratorHEXResult.innerHTML = `${randomHex}<button class='copy-btn' onclick='navigator.clipboard.writeText("${randomHex}"); showResponseFn("Copied!")'><svg><use href='#copy-code'></use></svg></button>`;
    randomGeneratorHEX.style.outline = `5px solid ${randomHex}`;
  });

// RGB ***
const randomGeneratorRGB = randomGeneratorMainCont.querySelector('div.rgb');
const randomGeneratorRGBResult = randomGeneratorRGB.querySelector('p');
const randomGeneratorRGBAlpha = randomGeneratorRGB.querySelector('div.alpha > input[type="checkbox"]');

randomGeneratorRGB.querySelector('button')
  .addEventListener('click', () => {
    const needAlpha = randomGeneratorRGBAlpha.checked;

    let numberLng = 3;

    const rgbNumbers = [];
    while(numberLng-- > 0) rgbNumbers.push(Math.floor(Math.random() * 256));

    const RGB = needAlpha ? `rgba(${rgbNumbers.join(', ')}, ${Math.random().toFixed(2)})` : `rgb(${rgbNumbers.join(', ')})`;

    randomGeneratorRGBResult.innerHTML = `${RGB}<button class='copy-btn' onclick='navigator.clipboard.writeText("${RGB}"); showResponseFn("Copied!")'><svg><use href='#copy-code'></use></svg></button>`;
    randomGeneratorRGB.style.outline = `5px solid ${RGB}`;
  })

// HSL ***
const randomGeneratorHSL = randomGeneratorMainCont.querySelector('div.HSL');
const randomGeneratorHSLResult = randomGeneratorHSL.querySelector('p');
const randomGeneratorHSLAlpha = randomGeneratorHSL.querySelector('div.alpha > input[type="checkbox"]');

randomGeneratorHSL.querySelector('button')
  .addEventListener('click', () => {
    const needAlpha = randomGeneratorHSLAlpha.checked;

    const h = Math.floor(Math.random() * 361),
      s = Math.floor(Math.random() * 101),
      l = Math.floor(Math.random() * 101);

    const HSL = needAlpha ? `hsla(${h}, ${s}%, ${l}%, ${Math.random().toFixed(2)})` : `hsl(${h}, ${s}%, ${l}%)`;

    randomGeneratorHSLResult.innerHTML = `${HSL}<button class='copy-btn' onclick='navigator.clipboard.writeText("${HSL}"); showResponseFn("Copied!")'><svg><use href='#copy-code'></use></svg></button>`;
    randomGeneratorHSL.style.outline = `5px solid ${HSL}`;
  });

// IPv4 ***
const randomGeneratorIPv4 = randomGeneratorMainCont.querySelector('div.ipv4');
const randomGeneratorIPv4Result = randomGeneratorIPv4.querySelector('p');

randomGeneratorIPv4.querySelector('button')
  .addEventListener('click', () => {
    let numsLng = 4;

    const randomIPNums = [];
    while(numsLng-- > 0) randomIPNums.push(Math.floor(Math.random() * 256));

    const IPv4 = randomIPNums.join('.');
    randomGeneratorIPv4Result.innerHTML = `${IPv4}<button class='copy-btn' onclick='navigator.clipboard.writeText("${IPv4}"); showResponseFn("Copied!")'><svg><use href='#copy-code'></use></svg></button>`;
  });

// EMOJI ***
let randomGenerator_ALL_EMOJIS = [];

const randomGeneratorEMOJI = randomGeneratorMainCont.querySelector('div.emoji');
const randomGeneratorEMOJIResult = randomGeneratorEMOJI.querySelector('p');

const randomGeneratorEMOJIBtn = randomGeneratorEMOJI.querySelector('button');
randomGeneratorEMOJIBtn.addEventListener('click', async () => {
  if (!randomGenerator_ALL_EMOJIS?.length) {
    randomGeneratorLoader.style.display = 'block';
    randomGeneratorEMOJIBtn.disabled = true;

    try { // Load emojis
      const { default: emojis } = await import('https://cdn.jsdelivr.net/npm/unicode-emoji-json@0.9.0/data-ordered-emoji.json', { with: { type: 'json' } });
      randomGenerator_ALL_EMOJIS = emojis;
    } catch (e) { showResponseFn('Error, emojis not loaded.'); }
    finally {
      randomGeneratorLoader.style.display = 'none';
      randomGeneratorEMOJIBtn.disabled = false;
    }
  };

  const randomEmoji = randomGenerator_ALL_EMOJIS[Math.floor(Math.random() * randomGenerator_ALL_EMOJIS.length)];
  randomGeneratorEMOJIResult.innerHTML = `${randomEmoji}<button class='copy-btn' onclick='navigator.clipboard.writeText("${randomEmoji}"); showResponseFn("Copied!")'><svg><use href='#copy-code'></use></svg></button>`;
});

// USERNAME ***
let randomGenerator_GENERATE_USERNAME = null;

const randomGeneratorUSERNAME = randomGeneratorMainCont.querySelector('div.username');
const randomGeneratorUSERNAMEResult = randomGeneratorUSERNAME.querySelector('p');
const randomGeneratorUSERNAMESelectStyle = randomGeneratorUSERNAME.querySelector('select');

const randomGeneratorUSERNAMEBtn = randomGeneratorUSERNAME.querySelector('button');
randomGeneratorUSERNAMEBtn.addEventListener('click', async () => {
  if (!randomGenerator_GENERATE_USERNAME) { // Load usernames
    randomGeneratorLoader.style.display = 'block';
    randomGeneratorUSERNAMEBtn.disabled = true;

    try {
      const module = await import('https://cdn.jsdelivr.net/npm/generate-random-username@2.2.0/+esm');
      randomGenerator_GENERATE_USERNAME = module.default;
    } catch (e) { showResponseFn('Error, usernames not loaded.'); }
    finally {
      randomGeneratorLoader.style.display = 'none';
      randomGeneratorUSERNAMEBtn.disabled = false;
    }
  }

  const randomNum = (min = 10, max = 100) => Math.floor(Math.random() * (max - min + 1)) + min;

  const styles = {
    default: [
      name => name,
      name => `${name}_${randomNum()}`,
      name => `${name}.${randomNum()}`,
      name => name.replace(/([a-z])([A-Z])/g, '$1_$2')
    ],

    gaming: [
      name => `xX_${name}_Xx`,
      name => `_${name}OP`,
      name => `${name}.exe`,
      name => `x${name}x`,
      name => `${name}_YT`
    ],

    aesthetic: [
      name => `_${name.toLowerCase()}`,
      name => `${name.toLowerCase()}.jpg`,
      name => `${name.toLowerCase()}._`,
      name => `_${name.toLowerCase()}_`,
      name => `${name.toLowerCase()}.${randomNum()}`
    ],

    minimal: [
      name => `_${name}`,
      name => `${name}_`,
      name => `${name}.`,
      name => `${name}-${randomNum()}`,
      name => `${name}${randomNum()}`
    ],

    leet: [
      name => `${name.replace(/e/gi, '3').replace(/a/gi, '4')}_${randomNum()}`,
      name => `x${name.replace(/o/gi, '0')}x`,
      name => `${name.replace(/i/gi, '1').replace(/s/gi, '5')}.exe`,
      name => `_${name.replace(/a/gi, '4').replace(/e/gi, '3')}_`,
      name => `${name.toUpperCase()}_404`
    ]
  };

  // Generate base username
  const baseUsername = randomGenerator_GENERATE_USERNAME({
    capitalize: true,
    separator: ''
  });

  // Get selected style
  const style = randomGeneratorUSERNAMESelectStyle.value;
  const templates = styles[style] || styles.default;

  const username = escapeHtmlSymbols(templates[Math.floor(Math.random() * templates.length)](baseUsername));
  randomGeneratorUSERNAMEResult.innerHTML = `${username}<button class='copy-btn' onclick='navigator.clipboard.writeText("${username}"); showResponseFn("Copied!")'><svg><use href='#copy-code'></use></svg></button>`;
});

// RANDOM CHOICE ***
const randomGeneratorCHOICE = randomGeneratorMainCont.querySelector('div.random-choice');
const randomGeneratorCHOICEInput = randomGeneratorCHOICE.querySelector('input');
const randomGeneratorCHOICEResult = randomGeneratorCHOICE.querySelector('p');

randomGeneratorCHOICE.querySelector('button')
  .addEventListener('click', () => {
    const value = randomGeneratorCHOICEInput.value.trim();
    if(!value) return;

    const valueArr = value
      .split(/,\s*/)
      .map(item => item.trim())
      .filter(Boolean);

    const randomChoice = escapeHtmlSymbols(valueArr[Math.floor(Math.random() * valueArr.length)]);

    randomGeneratorCHOICEResult.innerHTML = `${randomChoice}<button class='copy-btn' onclick='navigator.clipboard.writeText("${randomChoice}"); showResponseFn("Copied!")'><svg><use href='#copy-code'></use></svg></button>`;
  });

// TIME ***
const randomGeneratorTIME = randomGeneratorMainCont.querySelector('div.time');
const randomGeneratorTIMEResult = randomGeneratorTIME.querySelector('p');

randomGeneratorTIME.querySelector('button')
  .addEventListener('click', () => {
    const h = Math.floor(Math.random() * 24 + 1),
      m = Math.floor(Math.random() * 60),
      s = Math.floor(Math.random() * 60);

    const time = `${h}:${m}:${s}`;
    randomGeneratorTIMEResult.innerHTML = `${time}<button class='copy-btn' onclick='navigator.clipboard.writeText("${time}"); showResponseFn("Copied!")'><svg><use href='#copy-code'></use></svg></button>`;
  });

// GRADIENT ***
const randomGeneratorGRADIENT = randomGeneratorMainCont.querySelector('div.gradient');
const randomGeneratorGRADIENTResult = randomGeneratorGRADIENT.querySelector('p');
const randomGeneratorGRADIENTSelectStyle = randomGeneratorGRADIENT.querySelector('select');

randomGeneratorGRADIENT.querySelector('button')
  .addEventListener('click', () => {
    const style = randomGeneratorGRADIENTSelectStyle.value || 'linear-gradient';
    let colorsNum = Math.floor(Math.random() * 4) + 2;
    const colors = [];

    for (let i = 0; i < colorsNum; i++) {
      let HEX = '#';
      const symbols = '0123456789ABCDEF';

      for (let j = 0; j < 6; j++) HEX += symbols[Math.floor(Math.random() * symbols.length)];

      colors.push(HEX);
    }

    const gradient = `${style}( ${
      style === 'linear-gradient'
        ? `${Math.floor(Math.random() * 361)}deg`
        : style === 'conic-gradient'
          ? `from ${Math.floor(Math.random() * 361)}deg`
          : 'circle'
      }, ${colors.join(', ')} )`;

    randomGeneratorGRADIENTResult.innerHTML = `${gradient}<button class='copy-btn' onclick='navigator.clipboard.writeText("${gradient}"); showResponseFn("Copied!")'><svg><use href='#copy-code'></use></svg></button>`;
    randomGeneratorGRADIENT.style.background = gradient;
  });