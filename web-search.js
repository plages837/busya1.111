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
    const query = requestData.query || '';
    
    if (!query) {
      return res.status(400).json({ error: 'Query parameter is required' });
    }
    
    const postData = JSON.stringify({
      q: query,
      num: requestData.num || 10,
      gl: requestData.gl || 'ru',
      hl: requestData.hl || 'ru'
    });
    
    const options = {
      hostname: 'google.serper.dev',
      port: 443,
      path: '/search',
      method: 'POST',
      headers: {
        'X-API-KEY': process.env.SERPER_API_KEY,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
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
            const searchResults = JSON.parse(data);
            
            // Форматируем результаты для удобного использования
            const formattedResults = {
              query: query,
              results: (searchResults.organic || []).map(result => ({
                title: result.title,
                link: result.link,
                snippet: result.snippet,
                position: result.position
              })),
              answerBox: searchResults.answerBox || null,
              knowledgeGraph: searchResults.knowledgeGraph || null
            };
            
            res.status(200).json(formattedResults);
            resolve();
          } catch (error) {
            console.error('Error parsing search results:', error);
            res.status(500).json({ error: 'Failed to parse search results' });
            resolve();
          }
        });
      });
      
      proxyReq.on('error', (error) => {
        console.error('Web Search proxy error:', error);
        res.status(500).json({ error: error.message });
        reject(error);
      });
      
      proxyReq.write(postData);
      proxyReq.end();
    });
  } catch (error) {
    console.error('Web Search error:', error);
    return res.status(500).json({ error: error.message });
  }
};
