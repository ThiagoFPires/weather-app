const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Endpoint para obter previsão do tempo
app.get('/api/weather/:city', async (req, res) => {
  try {
    const { city } = req.params;
    const apiKey = process.env.VISUAL_CROSSING_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: 'Chave da API não configurada. Configure a variável VISUAL_CROSSING_API_KEY no arquivo .env'
      });
    }

    // URL da API do Visual Crossing Weather
    const apiUrl = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${encodeURIComponent(city)}?key=${apiKey}&include=days&elements=datetime,tempmax,tempmin,conditions,icon,description`;

    const response = await axios.get(apiUrl);
    const weatherData = response.data;

    // Extrair apenas os próximos 3 dias
    const forecast = weatherData.days.slice(0, 3).map(day => ({
      date: day.datetime,
      tempMax: Math.round((day.tempmax - 32) * 5/9), // Converter Fahrenheit para Celsius
      tempMin: Math.round((day.tempmin - 32) * 5/9), // Converter Fahrenheit para Celsius
      conditions: day.conditions,
      icon: day.icon,
      description: day.description
    }));

    res.json({
      city: weatherData.resolvedAddress,
      forecast: forecast
    });

  } catch (error) {
    console.error('Erro ao buscar dados do tempo:', error.message);
    
    if (error.response) {
      // Erro da API do Visual Crossing
      if (error.response.status === 400) {
        return res.status(400).json({
          error: 'Cidade não encontrada. Verifique o nome da cidade e tente novamente.'
        });
      } else if (error.response.status === 401) {
        return res.status(401).json({
          error: 'Chave da API inválida ou expirada.'
        });
      } else if (error.response.status === 429) {
        return res.status(429).json({
          error: 'Limite de requisições excedido. Tente novamente mais tarde.'
        });
      }
    }

    res.status(500).json({
      error: 'Erro interno do servidor. Tente novamente mais tarde.'
    });
  }
});

// Endpoint de teste
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Servidor funcionando corretamente' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});

