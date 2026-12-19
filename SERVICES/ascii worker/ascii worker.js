const asciiWorkerWrap = document.querySelector('.ascii-worker-wrap');

// Open
let asciiWorkerTextToAsciiStyles = null,
  asciiWorkerFigletLib = null;

const openAsciiWorkerBtn = dashboardSidebar.querySelector('button.open-ascii-worker-wrap');
openAsciiWorkerBtn.addEventListener('click', async () => {
  closeAllWraps();
  asciiWorkerWrap.classList.add('show');

  history.pushState({}, null, '#asciiWorker');
  document.title = 'Dashboard ∙ ASCII Worker';

  if(!asciiWorkerTextToAsciiStyles || !asciiWorkerFigletLib) {
    const figletModule = await import("https://cdn.jsdelivr.net/npm/figlet@1.13.0/+esm");
    asciiWorkerFigletLib = figletModule.default;

    asciiWorkerFigletLib.defaults({
      fontPath: "https://cdn.jsdelivr.net/npm/figlet@1.13.0/fonts",
      fetchFontIfMissing: true
    });

    asciiWorkerTextToAsciiStyles = await asciiWorkerFigletLib.fonts();
    asciiWorkerTextToAsciiSelectStyle.innerHTML =
      "<option value='Standard' selected>Standard</option>" +
      asciiWorkerTextToAsciiStyles.map(font => `<option value="${font}">${font}</option>`).join('');
  }
});

function asciiWorkerCloseAllWindows() { for(const window of asciiWorkerWrap.querySelectorAll('div.window')) window.classList.remove('open'); }

// Text to ASCII art
const asciiWorkerTextToAsciiWindow = asciiWorkerWrap.querySelector('div.text-to-art-window');
const asciiWorkerTextToAsciiTextarea = asciiWorkerTextToAsciiWindow.querySelector('textarea');
const asciiWorkerTextToAsciiResultCont = asciiWorkerTextToAsciiWindow.querySelector('div.result');
const asciiWorkerTextToAsciiSelectStyle = asciiWorkerTextToAsciiWindow.querySelector('select');

const asciiWorkerTextToAsciiReplaceSpacesInput = asciiWorkerTextToAsciiWindow.querySelector('input#replace-space');
asciiWorkerTextToAsciiReplaceSpacesInput.addEventListener('input', () => {
  const value = asciiWorkerTextToAsciiReplaceSpacesInput.value || ' ';
  asciiWorkerTextToAsciiResultCont.textContent = lastAsciiTextArt ? lastAsciiTextArt.replaceAll(' ', value) : '';
});

const asciiWorkerTextToAsciiCopyBtn = asciiWorkerTextToAsciiWindow.querySelector('button.copy');
asciiWorkerTextToAsciiCopyBtn.addEventListener('click', async () => {
  await navigator.clipboard.writeText(asciiWorkerTextToAsciiResultCont.textContent);
  showResponseFn('Copied');
})

let lastAsciiTextArt = null;
const asciiWorkerTextToAsciiSendBtn = asciiWorkerTextToAsciiWindow.querySelector('button.send');
asciiWorkerTextToAsciiSendBtn.addEventListener('click', async () => {
  const text = asciiWorkerTextToAsciiTextarea.value.trim();
  const fontStyle = asciiWorkerTextToAsciiSelectStyle.value || 'Standard';

  if(!text) return;
  if(text.length > 1500) return showResponseFn('Your text is too long (> 1500)');
  if(!/^[\x00-\x7F—]*$/.test(text)) return showResponseFn('Some characters are not supported by the selected font');

  asciiWorkerTextToAsciiResultCont.textContent = 'Loading...';
  asciiWorkerTextToAsciiSendBtn.disabled = true;

  const replaceSpaceSymbol = asciiWorkerTextToAsciiReplaceSpacesInput.value;

  try {
    lastAsciiTextArt = await asciiWorkerFigletLib.text(text, { font: fontStyle });
    asciiWorkerTextToAsciiResultCont.textContent = replaceSpaceSymbol ? lastAsciiTextArt.replaceAll(' ', replaceSpaceSymbol) : lastAsciiTextArt;
  } catch (e) {
    showResponseFn(e.message);
  } finally { asciiWorkerTextToAsciiSendBtn.disabled = false; }
})

// Image to ASCII art
const asciiWorkerImageToAsciiWindow = asciiWorkerWrap.querySelector('div.image-to-art-window');

const asciiWorkerImageToAsciiInputFiles = asciiWorkerImageToAsciiWindow.querySelector('input[type="file"]');
asciiWorkerImageToAsciiInputFiles.addEventListener('change', () => asciiWorkerImageToAsciiInputFiles.dataset.fileCount = `File: ${asciiWorkerImageToAsciiInputFiles.files[0].name}`);

const asciiWorkerImageToAsciiResultCont = asciiWorkerImageToAsciiWindow.querySelector('div.result');

const asciiWorkerImageToAsciiCopyBtn = asciiWorkerImageToAsciiWindow.querySelector('button.copy');
asciiWorkerImageToAsciiCopyBtn.addEventListener('click', async () => {
  await navigator.clipboard.writeText(asciiWorkerImageToAsciiResultCont.textContent);
  showResponseFn('Copied');
})

const asciiWorkerImageToAsciiSendBtn = asciiWorkerImageToAsciiWindow.querySelector('button.send');
asciiWorkerImageToAsciiSendBtn.addEventListener('click', async () => {
  const image = asciiWorkerImageToAsciiInputFiles.files[0];
  if(!image) return;

  asciiWorkerImageToAsciiResultCont.innerHTML = '<p style="font-size: 14px;">Loading...</p>';
  asciiWorkerImageToAsciiSendBtn.disabled = true;

  try {
    const formData = new FormData();
    formData.append('image', image);

    asciiWorkerImageToAsciiResultCont.innerHTML = await fetch('https://ascii-worker.dark-backend.workers.dev/imageToAscii', {
      method: 'POST',
      body: formData
    }).then(r => r.text()).then(html => html
      .replace(/<style>[\s\S]+?<\/style>|<title>.+?<\/title>|<meta charset="utf-8">|<\/?body>|<\/?head>|<!DOCTYPE html>|<\/?html>/g, '')
      .replace(/^(?:\r?\n)*(?:<span\b[^>]*>(?:&nbsp;)+<\/span>\r?\n)+/, '')
    );
  } catch (e) { showResponseFn(e.message); }
  finally { asciiWorkerImageToAsciiSendBtn.disabled = false; }
})

// DELEGATION FOR OPEN/CLOSE WINDOWS
asciiWorkerWrap.addEventListener('click', async e => {
  const target = e.target;

  const isBtn = target.tagName === 'BUTTON';

  const isOpenWindowBtn = isBtn && target.classList.contains('open-window');
  const isCloseWindow = isBtn && target.classList.contains('close');

  if (isOpenWindowBtn) {
    const window = target.dataset.window;

    if (window) {
      asciiWorkerCloseAllWindows();
      asciiWorkerWindowsMap[window].classList.add('open');
    }
  }
  else if (isCloseWindow) asciiWorkerCloseAllWindows();
});

const asciiWorkerWindowsMap = {
  textToAscii: asciiWorkerTextToAsciiWindow,
  imageToAscii: asciiWorkerImageToAsciiWindow,
}