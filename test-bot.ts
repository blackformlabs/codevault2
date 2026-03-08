import TelegramBot from 'node-telegram-bot-api';
const token = '7763487972:AAFDwWynl9vPolya9IPKJUZifSOE7OVk4Z8';
const bot = new TelegramBot(token, { polling: false });
bot.getMe().then(me => {
  console.log('Bot works:', me.username);
}).catch(err => {
  console.error('Bot error:', err);
});
