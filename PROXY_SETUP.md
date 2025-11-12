# Telegram Proxy Setup Guide

If your VPN or network blocks Telegram API access, you can use a proxy server to bypass the restriction.

## 🌐 Option 1: Use a Public Proxy Service

### Cloudflare Workers (Free)

1. **Create a Cloudflare Workers account** at https://workers.cloudflare.com
2. **Create a new Worker** with this code:

```javascript
export default {
  async fetch(request) {
    const url = new URL(request.url);
    
    // Extract the path (everything after your worker domain)
    const telegramPath = url.pathname;
    
    // Build the Telegram API URL
    const telegramUrl = `https://api.telegram.org${telegramPath}`;
    
    // Forward the request to Telegram
    const telegramRequest = new Request(telegramUrl, {
      method: request.method,
      headers: request.headers,
      body: request.body
    });
    
    // Get response from Telegram
    const response = await fetch(telegramRequest);
    
    // Add CORS headers
    const newResponse = new Response(response.body, response);
    newResponse.headers.set('Access-Control-Allow-Origin', '*');
    
    return newResponse;
  }
};
```

3. **Deploy the Worker**
4. **Get your Worker URL**: `https://your-worker.your-subdomain.workers.dev`
5. **In the extension**, enter: `https://your-worker.your-subdomain.workers.dev`

## 🖥️ Option 2: Run Your Own Proxy Server

### Node.js Proxy (Simple)

1. **Create a file** `telegram-proxy.js`:

```javascript
const express = require('express');
const fetch = require('node-fetch');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Proxy all Telegram API requests
app.all('/bot*', async (req, res) => {
  try {
    const telegramUrl = `https://api.telegram.org${req.path}`;
    
    // Forward the request
    const response = await fetch(telegramUrl, {
      method: req.method,
      headers: {
        'Content-Type': req.headers['content-type']
      },
      body: req.method !== 'GET' ? JSON.stringify(req.body) : undefined
    });
    
    const data = await response.json();
    res.json(data);
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Telegram proxy running on http://localhost:${PORT}`);
});
```

2. **Install dependencies**:
```bash
npm install express node-fetch@2
```

3. **Run the proxy**:
```bash
node telegram-proxy.js
```

4. **In the extension**, enter: `http://localhost:3000`

### Python Flask Proxy

1. **Create** `telegram_proxy.py`:

```python
from flask import Flask, request, jsonify
import requests

app = Flask(__name__)

@app.route('/bot<path:path>', methods=['GET', 'POST'])
def proxy(path):
    url = f'https://api.telegram.org/bot{path}'
    
    if request.method == 'POST':
        response = requests.post(url, data=request.form)
    else:
        response = requests.get(url, params=request.args)
    
    return response.json()

if __name__ == '__main__':
    app.run(port=3000)
```

2. **Install Flask**:
```bash
pip install flask requests
```

3. **Run**:
```bash
python telegram_proxy.py
```

4. **In the extension**, enter: `http://localhost:3000`

## 🔐 Option 3: Use SSH Tunnel

If you have a server with Telegram access:

```bash
ssh -L 3000:api.telegram.org:443 user@your-server.com
```

Then use `http://localhost:3000` as proxy.

## ⚙️ Configure Extension

1. **Open extension popup**
2. **Find "Telegram Proxy (Optional)"** field
3. **Enter your proxy URL**:
   - Cloudflare: `https://your-worker.workers.dev`
   - Local: `http://localhost:3000`
   - Server: `https://your-proxy-server.com`
4. **Click "Save Settings"**
5. **Test** with "Test Telegram Connection" button

## 🧪 Testing Your Proxy

Test your proxy with curl:

```bash
# Replace YOUR_PROXY_URL with your actual proxy
curl -X POST \
  -F chat_id=7481802428 \
  -F text="Test from proxy" \
  YOUR_PROXY_URL/bot8494093426:AAHFZD5bOugK8Ldgxx7MEGAUK2MQ2pYRQss/sendMessage
```

## 📝 How It Works

1. **Without Proxy**: Extension → Telegram API (blocked by VPN)
2. **With Proxy**: Extension → Your Proxy → Telegram API (works!)

Your proxy acts as a middleman that can reach Telegram even when your VPN blocks it.

## 🚨 Troubleshooting

### "Connection refused" error
- Make sure proxy server is running
- Check the port is correct
- For localhost: ensure `http://` (not `https://`)

### "CORS error"
- Your proxy needs to set CORS headers
- See Cloudflare Workers example above

### Still not working
1. Test proxy with curl first
2. Check extension console for errors (right-click popup → Inspect)
3. Verify proxy URL has no trailing slash
4. Try clearing extension and reloading

## 🎯 Recommended Solution

**For ease of use**: Cloudflare Workers (free, always available, no server needed)

**For privacy**: Run your own local proxy (full control, no third party)

---

**Note**: Leave proxy field empty to use Telegram API directly (when VPN is off).

