const GENERATE_IMAGE_API = 'https://image-generation.dark-backend.workers.dev?';

const generateImageWrap = document.querySelector('.image-generator-wrap');
// Open
const openGenerateImgWrapBtn = dashboardSidebar.querySelector('.open-generate-img-wrap');
openGenerateImgWrapBtn.addEventListener('click', () => {
  closeAllWraps();
  history.pushState({}, null, '#imageGeneration');
  document.title = 'Dashboard ∙ Image generation';
  generateImageWrap.classList.add('show');
});

const imageGenerateLoader = generateImageWrap.querySelector('.loader');

const generatedImgPreview = generateImageWrap.querySelector('.image-preview');

const promptForGenerateImgInput = generateImageWrap.querySelector('.prompt-for-generate-image-input');
promptForGenerateImgInput.addEventListener('input', () => {
  const promptLng = promptForGenerateImgInput.value.trim().length;

  promptForGenerateImgInput.style.color = promptLng <= 1000 ? 'var(--text-color)' : 'red';
});

const downloadGeneratedImgA = generateImageWrap.querySelector('.download-generated-image-a');

const sendPromptForGenerateImgBtn = generateImageWrap.querySelector('.send-prompt-for-generate-image-btn');
sendPromptForGenerateImgBtn.addEventListener('click', async () => {
  const value = promptForGenerateImgInput.value.trim();
  if(!value) return;
  if(value.length > 1000) return showResponseFn(`Message is too long (${value.length}/1000)`);

  imageGenerateLoader.style.display = 'block';
  sendPromptForGenerateImgBtn.disabled = true;

  const generatedImgUrlResp = await fetch(`${GENERATE_IMAGE_API}req=${encodeURIComponent(value)}&userId=${userId}`);

  const ok = generatedImgUrlResp.ok;

  const blob = ok ? await generatedImgUrlResp.blob() : await generatedImgUrlResp.text();
  const generatedImgUrl = ok ? URL.createObjectURL(blob) : blob;

  promptForGenerateImgInput.value = '';

  if(ok) {
    generatedImgPreview.src = generatedImgUrl;
    downloadGeneratedImgA.href = generatedImgUrl
  } else generatedImgPreview.src = `./all-imgs/generate image errors/${generatedImgUrl}.png`;

  imageGenerateLoader.style.display = 'none';
  sendPromptForGenerateImgBtn.disabled = false;
})