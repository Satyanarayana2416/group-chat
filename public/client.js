const socket = io();
const messages = document.getElementById('messages');
const form = document.getElementById('form');
const input = document.getElementById('input');
const usernameInput = document.getElementById('username');
const joinBtn = document.getElementById('joinBtn');
const namePrompt = document.getElementById('namePrompt');
const chatUI = document.getElementById('chatUI');
const typingIndicator = document.getElementById('typingIndicator');
const emojiPicker = document.getElementById('emojiPicker');

let username = '';
let typingTimeout;

function addMessage(msg) {
  const div = document.createElement('div');
  div.classList.add('message');
  if (msg.user === 'System') div.classList.add('system');
  else if (msg.user === username) div.classList.add('user');
  else div.classList.add('other');

  div.innerHTML = `<strong>${msg.user}</strong>: ${msg.message} <span class="timestamp">${new Date(msg.timestamp).toLocaleTimeString()}</span>`;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}

joinBtn.addEventListener('click', () => {
  const name = usernameInput.value.trim();
  if (!name) return alert('Please enter your name!');
  username = name;
  namePrompt.style.display = 'none';
  chatUI.style.display = 'flex';
});

// Emoji picker
emojiPicker.querySelectorAll('span').forEach(emoji => {
  emoji.addEventListener('click', () => {
    input.value += emoji.textContent;
    input.focus();
  });
});

socket.on("chat history", msgs => {
  messages.innerHTML = '';
  msgs.forEach(addMessage);
});

socket.on("chat message", addMessage);

socket.on('typing', data => {
  if (data.user !== username) {
    typingIndicator.textContent = `${data.user} is typing...`;
    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => typingIndicator.textContent = '', 1500);
  }
});

form.addEventListener('submit', e => {
  e.preventDefault();
  if (!input.value || !username) return;
  const msg = { user: username, message: input.value, timestamp: new Date() };
  socket.emit('chat message', msg);
  input.value = '';
  input.focus();
});

input.addEventListener('input', () => {
  if (!username) return;
  socket.emit('typing', { user: username });
});
