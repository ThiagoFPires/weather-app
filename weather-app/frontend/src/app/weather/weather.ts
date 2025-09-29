import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';

interface WeatherDay {
  date: string;
  tempMax: number;
  tempMin: number;
  conditions: string;
  icon: string;
  description: string;
}

interface WeatherResponse {
  city: string;
  forecast: WeatherDay[];
}

@Component({
  selector: 'app-weather',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './weather.html',
  styleUrls: ['./weather.css']
})
export class WeatherComponent {
  city: string = '';
  weatherData: WeatherResponse | null = null;
  loading: boolean = false;
  error: string = '';

  constructor(private http: HttpClient) {}

  searchWeather() {
    if (!this.city.trim()) {
      this.error = 'Por favor, digite o nome de uma cidade.';
      return;
    }

    this.loading = true;
    this.error = '';
    this.weatherData = null;

    this.http.get<WeatherResponse>(`http://localhost:3000/api/weather/${encodeURIComponent(this.city)}`)
      .subscribe({
        next: (data) => {
          this.weatherData = data;
          this.loading = false;
        },
        error: (err) => {
          this.loading = false;
          if (err.error && err.error.error) {
            this.error = err.error.error;
          } else {
            this.error = 'Erro ao buscar dados do tempo. Tente novamente.';
          }
        }
      });
  }

  getWeatherIcon(icon: string): string {
    // Mapear ícones do Visual Crossing para emojis
    const iconMap: { [key: string]: string } = {
      'clear-day': '☀️',
      'clear-night': '🌙',
      'partly-cloudy-day': '⛅',
      'partly-cloudy-night': '☁️',
      'cloudy': '☁️',
      'rain': '🌧️',
      'snow': '❄️',
      'wind': '💨',
      'fog': '🌫️',
      'thunder': '⛈️'
    };
    return iconMap[icon] || '🌤️';
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    });
  }
}
