// Set preloader text
loadingTextEl.textContent = 'Loading assistant...';

const HISTORY_WORKER_API = 'https://assistant-history.dark-backend.workers.dev';

// User actions
const userActionsForAi = [];

async function renderHistoryChat() {
  assistantResponseContainer.textContent = '';
  assistantLoader.style.display = 'block';
  sendPromptBtn.disabled = true;

  try {
    const resp = await fetch(HISTORY_WORKER_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', "Authorization": userId },
      body: JSON.stringify({ isGetChat: true })
    });
    const data = await resp.json();
    historyForAiPrompt = data.history || [];

    const frag = document.createDocumentFragment();
    for (let obj of historyForAiPrompt) {
      const div = document.createElement('div');
      const pre = document.createElement('pre');
      div.appendChild(pre);

      const role = obj.role;
      const content = obj.content?.trim();
      const tool_calls = obj.tool_calls;

      if (role === 'user') {
        div.classList.add('user-text');
        pre.textContent = content;
      } else if (role === 'assistant') {
        if (content) pre.innerHTML = renderAssistantOpenWindowBtns(renderMarkdownToHTML(content));
        if (tool_calls) pre.innerHTML += tool_calls.map(tool => `<div class="runner-command-block"><div class="command">${escapeHtmlSymbols(JSON.stringify(JSON.parse(tool.function.arguments).command))}</div></div>`)
      } else continue;

      frag.appendChild(div);
    }

    assistantResponseContainer.appendChild(frag);
    assistantResponseContainer.scrollTop = assistantResponseContainer.scrollHeight;
  } catch (e) { showResponseFn(`Error: ${e.message}`); console.error(e); }
  finally {
    assistantLoader.style.display = 'none';
    sendPromptBtn.disabled = false;
  }
}

function renderAssistantOpenWindowBtns(parsedAns) {
  return parsedAns
    .replace(/\[\[open=(.+?)\]\]/gi, (_, window_name) => {
      const correctWindowName = window_name
        .replace(/[^a-z]+/ig, ' ')
        .split(/ +/)
        .map((word, i) => i !== 0 ? word[0].toUpperCase() + word.slice(1).toLowerCase() : word.toLowerCase())
        .join('').trim();

      if (!dashboardWindowsBtnsFromNames[correctWindowName]) return `[[${window_name}]]`;

      return `<button class="open-window" data-open-window-name="${correctWindowName}">Open ${window_name} ↗</button>`;
    });
}

// Assistant wrap
const assistantWrap = document.querySelector('.assistant-wrap');
// Toggle
const openAssistantWrapBtn = dashboardSidebar.querySelector('.toggle-assistant-wrap');
openAssistantWrapBtn.addEventListener('click', async () => {
  assistantWrap.classList.toggle('show');
  if(assistantWrap.classList.contains('show')) {
    if(!historyForAiPrompt || historyForAiPrompt.length > 100) await renderHistoryChat();

    userPromptTextarea.focus();
  }

  const url = new URL(window.location.href);
  url.searchParams.set('assistantOpen', assistantWrap.classList.contains('show'));
  history.replaceState(null, null, url);
});

// Assistant loader
const assistantLoader = assistantWrap.querySelector('.assistant-loader');

// Assistant response container
let isRunGeneratedCommand = false;
const assistantResponseContainer = assistantWrap.querySelector('.assistant-answer-container');
assistantResponseContainer.addEventListener('click', async e => {
  const target = e.target;

  if(target.classList.contains('runner-command-btn')) {
    if(isRunGeneratedCommand) return;
    isRunGeneratedCommand = true;

    const cancelBtn = target.parentElement.querySelector('.cancel-command-btn');

    const command = target.closest('.runner-command-block')?.firstElementChild?.textContent;
    const tool_id = target.dataset.toolId;

    target.disabled = true;
    cancelBtn.disabled = true;

    const commandResult = await goRunner(command);
    if(!commandResult.errors?.length) delete commandResult.errors;

    const doActions = commandResult.do_action;
    if(doActions) doRunnerActions(doActions);
    delete commandResult.do_action;

    historyForAiPrompt.push({
      role: "tool",
      tool_call_id: tool_id,
      content: decodeHtmlSymbols(JSON.stringify(commandResult).replace(/<\/?span>/g, ''))
    });
    target.remove();
    cancelBtn.remove();

    generatedCommandsCount--;

    isRunGeneratedCommand = false;

    if(generatedCommandsCount <= 0) {
      generatedCommandsCount = 0;
      assistantLoader.style.display = 'block';
      const aiResp = await getAiResponse();
      createAssistantResponse(aiResp);
    }
  }
  else if(target.classList.contains('cancel-command-btn')) {
    if(isRunGeneratedCommand) return;
    isRunGeneratedCommand = true;

    const runCommandBtn = target.parentElement.querySelector('.runner-command-btn');

    target.remove();
    runCommandBtn.remove();

    const tool_id = target.dataset.toolId;

    historyForAiPrompt.push({
      role: "tool",
      tool_call_id: tool_id,
      content: JSON.stringify({ success: [ 'Cancelled: the user canceled the command. If the reason is unclear, do not retry immediately.' ] })
    });

    generatedCommandsCount--;

    isRunGeneratedCommand = false;

    if(generatedCommandsCount <= 0) {
      generatedCommandsCount = 0;
      assistantLoader.style.display = 'block';
      const aiResp = await getAiResponse();
      createAssistantResponse(aiResp);
    }
  }
  else if(target.classList.contains('open-window')) { // Open window
    const windowName = target.dataset.openWindowName;
    dashboardWindowsBtnsFromNames[windowName]?.click();
  }
})

// User prompt textarea
const userPromptTextarea = assistantWrap.querySelector('.user-prompt-textarea');
userPromptTextarea.addEventListener('input', () => {
  userPromptTextarea.style.height = '30px';
  userPromptTextarea.style.height = `${userPromptTextarea.scrollHeight + 2}px`;

  const val = userPromptTextarea.value.trim();
  sendPromptBtn.textContent = val ? '=>' : '🗣';
})

// Send prompt
const sendPromptBtn = assistantWrap.querySelector('.send-prompt-btn');
sendPromptBtn.addEventListener('click', async () => {
  const userTxt = userPromptTextarea.value.trim();
  if(!userTxt) return initSpeakWindow(userPromptTextarea);
  if(userTxt.length > 1000) return showResponseFn('Your question is too long (more than 1000 characters)');

  // Generate user text
  const userTaskDiv = document.createElement('div');
  const userTaskPre = document.createElement('pre');
  userTaskDiv.classList.add('user-text');
  userTaskPre.textContent = userPromptTextarea.value;
  userTaskDiv.appendChild(userTaskPre);
  assistantResponseContainer.appendChild(userTaskDiv);
  assistantResponseContainer.scrollTop = assistantResponseContainer.scrollHeight;
  // ------------

  historyForAiPrompt.push({role: 'user', content: userTxt});

  userPromptTextarea.value = '';
  userPromptTextarea.style.height = '30px';
  sendPromptBtn.textContent = '🗣';

  const aiResp = await getAiResponse();
  createAssistantResponse(aiResp);
})

// Create assistant response
let typingInterval = null;
let initTypingElement = null;
let initTypingHTML = null;

let isLastBeenThinking = false;

function createAssistantResponse(txt, isThinking = false) {
  if(!txt) return;

  if(typingInterval) {
    clearInterval(typingInterval);
    typingInterval = null;
    initTypingElement.innerHTML = initTypingHTML;
    assistantResponseContainer.scrollTop = assistantResponseContainer.scrollHeight;
  };

  if(isLastBeenThinking) {
    assistantResponseContainer.scrollTop = assistantResponseContainer.scrollHeight;
    initTypingElement.textContent = '';

    if(!isThinking) {
      initTypingElement.classList.remove('thinking-ai-text');
      isLastBeenThinking = false;
    };
  }

  else {
    const div = document.createElement('div');
    const pre = document.createElement('pre');
    div.appendChild(pre);
    assistantResponseContainer.appendChild(div);
    initTypingElement = pre;

    if(isThinking) {
      pre.classList.add('thinking-ai-text');
      isLastBeenThinking = true;
    }
  }

  initTypingHTML = txt.trim();
  txt = new DOMParser().parseFromString(txt, "text/html").body.textContent.trim();

  if(isThinking) {
    initTypingElement.innerHTML = decodeHtmlSymbols(initTypingHTML);
    assistantResponseContainer.scrollTop = assistantResponseContainer.scrollHeight;
    return;
  }

  const txtLng = txt.length;

  let c = 0;
  typingInterval = setInterval(() => {
    c += Math.floor(Math.random() * 15 + 1);
    initTypingElement.textContent = txt.slice(0, c);

    if(c < 100) assistantResponseContainer.scrollTop = assistantResponseContainer.scrollHeight;

    if(c > txtLng) {
      clearInterval(typingInterval);
      typingInterval = null;
      initTypingElement.innerHTML = initTypingHTML;
    };
  }, 30);
}

// Set preloader value
preloaderProgress.value = 3;