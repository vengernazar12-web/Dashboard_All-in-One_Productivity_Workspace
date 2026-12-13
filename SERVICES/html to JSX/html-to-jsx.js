let HTMLtoJSXFn = null;

const htmlToJSXWrap = document.querySelector('div.html-to-jsx-wrap');
// Open
const openHtmlToJSXBtn = dashboardSidebar.querySelector('button.open-html-to-jsx-wrap');
openHtmlToJSXBtn.addEventListener('click', async () => {
  closeAllWraps();

  if(!HTMLtoJSXFn) {
    showPreloader();
    loadingTextEl.textContent = 'Loading...';
    preloaderProgress.max = 1;
    preloaderProgress.value = 0;

    const lib = await import('https://esm.sh/htmltojsx').then(lib => lib.default);
    HTMLtoJSXFn = new lib({ createClass: false });

    preloaderProgress.value = 1;
    setTimeout(() => showPreloader(false), 500);
  }

  htmlToJSXWrap.classList.add('show');
  history.pushState(null, null, '#htmlToJsx');
  document.title = 'Dashboard ∙ HTML to JSX';
});

// Logic
const htmlToJSXResultCont = htmlToJSXWrap.querySelector('div.result');
htmlToJSXResultCont.addEventListener('click', async () => {
  try {
    const value = htmlToJSXTextarea.value.trim();
    await navigator.clipboard.writeText( HTMLtoJSXFn?.convert(value) );
    showResponseFn('Copied');
  } catch (err) {
    showResponseFn('Copy failed');
    console.error(err);
  }
});

const htmlToJSXTextarea = htmlToJSXWrap.querySelector('textarea');
htmlToJSXTextarea.addEventListener('input', () => {
  try {
    const value = htmlToJSXTextarea.value.trim();
    htmlToJSXResultCont.textContent = value ? HTMLtoJSXFn?.convert(value) : '';
  } catch (err) {
    htmlToJSXResultCont.textContent = 'Invalid HTML';
    console.error(err);
  }
});