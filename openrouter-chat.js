const https = require('https');

module.exports = async (req, res) => {
  // CORS заголовки
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const requestData = req.body;
    const postData = JSON.stringify(requestData);
    
    const options = {
      hostname: 'openrouter.ai',
      port: 443,
      path: '/api/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'HTTP-Referer': req.headers.referer || 'https://busya-ai.vercel.app',
        'X-Title': 'Busya AI',
        'Content-Length': Buffer.byteLength(postData)
      }
    };
    
    return new Promise((resolve, reject) => {
      const proxyReq = https.request(options, (proxyRes) => {
        // Если это стриминг, передаем заголовки для SSE
        if (requestData.stream) {
          res.setHeader('Content-Type', 'text/event-stream');
          res.setHeader('Cache-Control', 'no-cache');
          res.setHeader('Connection', 'keep-alive');
          res.status(proxyRes.statusCode);
          proxyRes.pipe(res);
          proxyRes.on('end', resolve);
        } else {
          let data = '';
          
          proxyRes.on('data', chunk => {
            data += chunk;
          });
          
          proxyRes.on('end', () => {
            try {
              const jsonData = JSON.parse(data);
              res.status(proxyRes.statusCode).json(jsonData);
              resolve();
            } catch (error) {
              res.status(500).json({ error: 'Failed to parse response' });
              resolve();
            }
          });
        }
      });
      
      proxyReq.on('error', (error) => {
        console.error('OpenRouter proxy error:', error);
        res.status(500).json({ error: error.message });
        reject(error);
      });
      
      proxyReq.write(postData);
      proxyReq.end();
    });
  } catch (error) {
    console.error('OpenRouter error:', error);
    return res.status(500).json({ error: error.message });
  }
};
