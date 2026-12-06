// ============================================
// CHATBOT SCREEN
//
// This assistant is a curated knowledge base, not a language model. The UI
// says so, the replies are synchronous, and nothing pretends to be an API
// call. If a hosted model is wired in later it belongs behind a server
// endpoint - never with a key in this file.
// ============================================

const CHAT_SUGGESTIONS = [
  'Explain pointers',
  'Difference between let and var',
  'CSS flexbox',
  'What is a segmentation fault'
];

let chatBound = false;
const chatHistory = [];

// Bot answers get call-like fragments such as malloc() or scanf("%d", x) in <code>; each piece is escaped.
// User text is always plain textContent.
function chatBubble(text, sender) {
  const bubble = document.createElement('div');
  bubble.className = `chat-bubble ${sender}`;
  const who = document.createElement('span');
  who.className = 'sr-only';
  who.textContent = sender === 'user' ? 'You: ' : 'Assistant: ';
  const body = document.createElement('span');
  if (sender === 'bot') body.innerHTML = lessonInlineCode(text);
  else body.textContent = text;
  bubble.append(who, body);
  return bubble;
}

function appendChatMessage(text, sender) {
  const log = document.getElementById('chat-messages');
  if (!log) return null;
  const bubble = chatBubble(text, sender);
  log.appendChild(bubble);
  log.scrollTop = log.scrollHeight;
  return bubble;
}

function renderChatSuggestions() {
  const host = document.getElementById('chat-suggestions');
  if (!host || host.childElementCount) return;
  CHAT_SUGGESTIONS.forEach((text) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'suggest-chip';
    chip.textContent = text;
    chip.addEventListener('click', () => {
      const input = document.getElementById('chat-input');
      if (!input) return;
      input.value = text;
      sendChatMessage();
    });
    host.appendChild(chip);
  });
}

// Chips are a starting point: once the conversation has begun they are only clutter.
function hideChatSuggestionsIfStarted() {
  const host = document.getElementById('chat-suggestions');
  if (host) host.hidden = chatHistory.length > 0;
}

function updateChatCount() {
  const input = document.getElementById('chat-input');
  const count = document.getElementById('chat-count');
  if (!input || !count) return;
  count.textContent = `${input.value.length} / 500`;
  count.classList.toggle('is-near-limit', input.value.length >= 450);
}

function syncChatViewport() {
  const screen = document.getElementById('chatbot-screen');
  if (screen && window.visualViewport) screen.style.setProperty('--chat-vh', `${window.visualViewport.height}px`);
}

function renderChatbot() {
  const log = document.getElementById('chat-messages');
  const input = document.getElementById('chat-input');
  const send = document.getElementById('chat-send');
  if (!log) return;

  if (!log.childElementCount) {
    appendChatMessage('Hi, I am the CodeFlow Study Assistant. Ask about a concept, a keyword or an error message, or pick a question below.', 'bot');
  }

  renderChatSuggestions();
  hideChatSuggestionsIfStarted();
  updateChatCount();

  syncChatViewport();
  if (chatBound) return;
  chatBound = true;
  input?.addEventListener('input', updateChatCount);
  send?.addEventListener('click', sendChatMessage);
  // On phones the keyboard shrinks the visual viewport, not the layout one; follow it so the composer stays in view.
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', syncChatViewport);
    window.visualViewport.addEventListener('scroll', () => { if (getCurrentRoute() === 'chatbot' && window.scrollY) window.scrollTo(0, 0); });
  }
  input?.addEventListener('keydown', (event) => {
    // Enter that confirms an IME candidate (isComposing; keyCode 229 on Safari) must not send.
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing && event.keyCode !== 229) {
      event.preventDefault();
      sendChatMessage();
    }
  });
}

function answerFromKnowledgeBase(text) {
  if (typeof KNOWLEDGE_BASE === 'undefined' || typeof KNOWLEDGE_BASE.getResponse !== 'function') {
    return 'The knowledge base did not load, so I cannot answer right now. The rest of CodeFlow still works.';
  }
  try {
    // getResponse always ends in a non-empty default answer, so there is no empty case to handle.
    return KNOWLEDGE_BASE.getResponse(text);
  } catch (error) {
    console.error('[chat] knowledge base failed:', error);
    return 'Something went wrong while looking that up. Please try rephrasing.';
  }
}

function sendChatMessage() {
  const input = document.getElementById('chat-input');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;

  if (text.length > 500) {
    input.value = '';
    updateChatCount();
    appendChatMessage('That message is ' + text.length + ' characters. Please keep questions under 500 so the knowledge base can match an entry.', 'bot');
    return;
  }

  input.value = '';
  updateChatCount();
  appendChatMessage(text, 'user');
  chatHistory.push({ role: 'user', text });
  hideChatSuggestionsIfStarted();

  const answer = answerFromKnowledgeBase(text);
  appendChatMessage(answer, 'bot');
  chatHistory.push({ role: 'bot', text: answer });
  input.focus({ preventScroll: true });
}
