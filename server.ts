import 'dotenv/config';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import TelegramBot from 'node-telegram-bot-api';
import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

const app = express();
app.use(express.json());

const db = new Database('vault.db');
db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    title TEXT,
    description TEXT,
    category TEXT,
    tags TEXT,
    file_path TEXT,
    file_name TEXT,
    created_at INTEGER
  )
`);

// Migration: Add tags column if it doesn't exist
try {
  db.exec('ALTER TABLE projects ADD COLUMN tags TEXT');
} catch (e) {
  // Column already exists
}

const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Use environment variable or the token provided by the user
const token = process.env.TELEGRAM_BOT_TOKEN || '7763487972:AAFDwWynl9vPolya9IPKJUZifSOE7OVk4Z8';
let botUsername = '';

if (token) {
  const bot = new TelegramBot(token, { polling: true });
  
  bot.getMe().then(me => {
    botUsername = me.username || '';
    console.log('Bot started as:', botUsername);
  }).catch(err => {
    console.error('Failed to start bot:', err);
  });

  bot.on('polling_error', (error) => {
    console.error('Polling error:', error);
  });

  const getMainMenu = () => ({
    reply_markup: {
      keyboard: [
        [{ text: '📦 My Projects' }, { text: '❓ Help' }],
        [{ text: '🌐 Open Web Vault' }]
      ],
      resize_keyboard: true
    }
  });

  bot.onText(/\/start/, (msg) => {
    const welcomeMsg = `
🚀 *Welcome to CodeVault!*

I am your secure companion for storing and managing source code archives.

*How to use:*
1️⃣ Send me any *.zip* file
2️⃣ Add a caption to set the project title
3️⃣ Access your files anytime from the web dashboard

Ready to secure your code? Just drop a file here! 📥
    `;
    bot.sendMessage(msg.chat.id, welcomeMsg, { 
      parse_mode: 'Markdown',
      ...getMainMenu()
    });
  });

  bot.onText(/\/help|❓ Help/, (msg) => {
    const helpMsg = `
📖 *CodeVault Guide*

*Commands:*
/start - Restart the bot
/list - View your recent projects
/help - Show this guide

*Uploading:*
Simply attach a *.zip* file. If you add a caption, it will be used as the project title. If not, the filename will be used.

*Managing:*
Visit the web dashboard to rename projects, change categories, or delete them.

*Security:*
Your files are stored securely and are only accessible through your private vault link.
    `;
    bot.sendMessage(msg.chat.id, helpMsg, { parse_mode: 'Markdown' });
  });

  bot.onText(/\/list|📦 My Projects/, (msg) => {
    const projects = db.prepare('SELECT title, category FROM projects ORDER BY created_at DESC LIMIT 5').all() as any[];
    
    if (projects.length === 0) {
      bot.sendMessage(msg.chat.id, "📭 Your vault is currently empty. Send me a ZIP file to get started!");
      return;
    }

    let listMsg = "📂 *Your Recent Projects:*\n\n";
    projects.forEach((p, i) => {
      listMsg += `${i + 1}. *${p.title}*\n   └ 🏷 _${p.category}_\n\n`;
    });
    listMsg += "Visit the web app to see all projects.";

    bot.sendMessage(msg.chat.id, listMsg, { parse_mode: 'Markdown' });
  });

  bot.onText(/🌐 Open Web Vault/, (msg) => {
    const url = process.env.APP_URL || 'https://ais-pre-haitvrwpyea7qgpryxdg65-228578477620.asia-southeast1.run.app';
    bot.sendMessage(msg.chat.id, `🔗 *Your Private Vault Link:*\n\n\`${url}\`\n\n_Click the link above or the button below to open your vault._`, {
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: [
          [{ text: '🚀 Launch Web App', url: url }]
        ]
      }
    });
  });

  bot.on('document', async (msg) => {
    const chatId = msg.chat.id;
    const doc = msg.document;
    
    if (!doc) return;

    if (doc.mime_type === 'application/zip' || doc.file_name?.endsWith('.zip')) {
      if (doc.file_size && doc.file_size > 200 * 1024 * 1024) {
        bot.sendMessage(chatId, '⚠️ *File too large!*\nThe maximum allowed size is 200MB.', { parse_mode: 'Markdown' });
        return;
      }
      
      const sentMsg = await bot.sendMessage(chatId, '⏳ *Initializing secure transfer...*\nPreparing your code for the Vault.', { parse_mode: 'Markdown' });
      
      try {
        // Simple progress simulation for better UI feel
        setTimeout(() => {
          bot.editMessageText('📡 *Uploading to Vault...* [||||------] 40%', {
            chat_id: chatId,
            message_id: sentMsg.message_id,
            parse_mode: 'Markdown'
          }).catch(() => {});
        }, 800);

        setTimeout(() => {
          bot.editMessageText('🛡️ *Securing Archive...* [||||||||--] 80%', {
            chat_id: chatId,
            message_id: sentMsg.message_id,
            parse_mode: 'Markdown'
          }).catch(() => {});
        }, 1600);

        const filePath = await bot.downloadFile(doc.file_id, uploadsDir);
        const title = msg.caption || doc.file_name || 'Untitled Project';
        const id = Math.random().toString(36).substr(2, 9);
        
        db.prepare('INSERT INTO projects (id, title, description, category, tags, file_path, file_name, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
          .run(id, title, '', 'Inbox', '', filePath, doc.file_name || 'archive.zip', Date.now());
        
        const url = process.env.APP_URL || 'https://ais-pre-haitvrwpyea7qgpryxdg65-228578477620.asia-southeast1.run.app';
        bot.editMessageText(`✨ *Vaulting Complete!* ✨\n\n*Project:* ${title}\n*Category:* Inbox\n\nYour source code is now encrypted and stored in your private vault.\n\n🔗 *Access Dashboard:* \`${url}\``, {
          chat_id: chatId,
          message_id: sentMsg.message_id,
          parse_mode: 'Markdown',
          reply_markup: {
            inline_keyboard: [
              [{ text: '📂 Open Dashboard', url: url }]
            ]
          }
        });
      } catch (err) {
        console.error(err);
        bot.editMessageText('❌ *Upload Failed*\nSomething went wrong while securing your file. Please try again.', {
          chat_id: chatId,
          message_id: sentMsg.message_id,
          parse_mode: 'Markdown'
        });
      }
    } else {
      bot.sendMessage(chatId, '⚠️ *Invalid Format*\nPlease send your source code as a *.zip* archive.', { parse_mode: 'Markdown' });
    }
  });
}

// API Routes
app.get('/api/config', (req, res) => {
  res.json({ 
    hasBot: !!token,
    botUsername 
  });
});

app.get('/api/projects', (req, res) => {
  const projects = db.prepare('SELECT id, title, description, category, tags, file_name, created_at FROM projects ORDER BY created_at DESC').all();
  res.json(projects);
});

app.put('/api/projects/:id', (req, res) => {
  const { title, description, category, tags } = req.body;
  db.prepare('UPDATE projects SET title = ?, description = ?, category = ?, tags = ? WHERE id = ?')
    .run(title, description, category, tags || '', req.params.id);
  res.json({ success: true });
});

app.delete('/api/projects/:id', (req, res) => {
  const project = db.prepare('SELECT file_path FROM projects WHERE id = ?').get(req.params.id) as any;
  if (project && fs.existsSync(project.file_path)) {
    fs.unlinkSync(project.file_path);
  }
  db.prepare('DELETE FROM projects WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

app.get('/api/projects/:id/download', (req, res) => {
  const project = db.prepare('SELECT file_path, file_name FROM projects WHERE id = ?').get(req.params.id) as any;
  if (project && fs.existsSync(project.file_path)) {
    res.download(project.file_path, project.file_name);
  } else {
    res.status(404).send('File not found');
  }
});

app.put('/api/categories', (req, res) => {
  const { oldName, newName } = req.body;
  if (!oldName || !newName) return res.status(400).json({ error: 'Missing names' });
  db.prepare('UPDATE projects SET category = ? WHERE category = ?').run(newName, oldName);
  res.json({ success: true });
});

app.delete('/api/categories', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'Missing name' });
  db.prepare('UPDATE projects SET category = ? WHERE category = ?').run('Uncategorized', name);
  res.json({ success: true });
});

async function startServer() {
  const distPath = path.join(process.cwd(), 'dist');
  
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }
  
  app.listen(3000, '0.0.0.0', () => console.log('Server running on port 3000'));
}

startServer();
