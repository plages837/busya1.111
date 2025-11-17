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
    // Получаем тело запроса как Buffer
    const chunks = [];
    for await (const chunk of req) {
      chunks.push(chunk);
    }
    const buffer = Buffer.concat(chunks);
    
    const options = {
      hostname: 'stt.api.cloud.yandex.net',
      port: 443,
      path: '/speech/v1/stt:recognize',
      method: 'POST',
      headers: {
        'Authorization': `Api-Key ${process.env.YANDEX_API_KEY}`,
        'Content-Type': req.headers['content-type'] || 'audio/ogg',
        'Content-Length': buffer.length
      }
    };
    
    return new Promise((resolve, reject) => {
      const proxyReq = https.request(options, (proxyRes) => {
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
      });
      
      proxyReq.on('error', (error) => {
        console.error('Yandex STT proxy error:', error);
        res.status(500).json({ error: error.message });
        reject(error);
      });
      
      proxyReq.write(buffer);
      proxyReq.end();
    });
  } catch (error) {
    console.error('Yandex STT error:', error);
    return res.status(500).json({ error: error.message });
  }
};
