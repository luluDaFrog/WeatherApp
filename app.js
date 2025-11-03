// ...existing code...
// Simple weather app using WeatherAPI (https://www.weatherapi.com/)
const form = document.getElementById('searchForm');
const input = document.getElementById('cityInput');
const card = document.getElementById('card');
const cityName = document.getElementById('cityName');
const desc = document.getElementById('desc');
const tempEl = document.getElementById('temp');
const hum = document.getElementById('hum');
const wind = document.getElementById('wind');
const icon = document.getElementById('icon');
const errorEl = document.getElementById('error');

// Replace with your WeatherAPI key
const API_KEY = '395ae97f8cbe4e3e81c15631250311';

// translation data (loaded from your JSON file)
let conditionTranslations = null;
loadConditionTranslations(); // start loading immediately

async function loadConditionTranslations() {
  try {
    const res = await fetch('weather-condition.json'); // adjust filename if different
    if (!res.ok) throw new Error('No translations file');
    conditionTranslations = await res.json();
  } catch {
    conditionTranslations = null;
  }
}

function translateCondition(text) {
  if (!text) return text;
  if (!conditionTranslations) return text;

  // If translations is an object map: { "Partly cloudy": "Có mây một phần", ... }
  if (!Array.isArray(conditionTranslations)) {
    return conditionTranslations[text] || conditionTranslations[text.toLowerCase()] || text;
  }

  // If translations is an array of objects (support common shapes)
  // Try exact matches against common keys used in such files
  const t = conditionTranslations.find(item =>
    item.day === text ||
    item.night === text ||
    item.text === text ||
    item.en === text ||
    (item.name && item.name === text) ||
    (item.condition && item.condition === text)
  );
  if (t) {
    // prefer explicit vietnamese fields if present
    return t.vi || t.vietnamese || t.dayt || t.nightt || t.translation || t.text_vi || t.t || text;
  }

  // fallback: try case-insensitive lookup by comparing lowercase versions
  const lower = text.toLowerCase();
  const t2 = conditionTranslations.find(item =>
    (item.day && item.day.toLowerCase() === lower) ||
    (item.night && item.night.toLowerCase() === lower) ||
    (item.en && item.en.toLowerCase() === lower) ||
    (item.text && item.text.toLowerCase() === lower)
  );
  if (t2) {
    return t2.vi || t2.vietnamese || t2.dayt || t2.nightt || t2.translation || text;
  }

  return text;
}

async function fetchWeather(city) {
  errorEl.textContent = '';
  try {
    const res = await fetch(`https://api.weatherapi.com/v1/current.json?key=${encodeURIComponent(API_KEY)}&q=${encodeURIComponent(city)}&aqi=no`);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error?.message || 'Unable to fetch weather');
    }
    const data = await res.json();
    return data;
  } catch (err) {
    throw err;
  }
}

function renderWeather(data) {
  cityName.textContent = `${data.location.name}, ${data.location.country}`;
  // use translated condition text when available
  desc.textContent = translateCondition(data.current.condition.text) || '';
  tempEl.textContent = Math.round(data.current.temp_c);
  hum.textContent = data.current.humidity;
  // WeatherAPI returns wind_kph; convert to m/s if you prefer (1 kph ≈ 0.27778 m/s)
  wind.textContent = `${data.current.wind_kph} km/h`;
  const iconUrl = data.current.condition.icon || '';
  icon.src = iconUrl.startsWith('//') ? 'https:' + iconUrl : iconUrl;
  icon.alt = data.current.condition.text || '';
  card.classList.remove('hidden');
}

function capitalize(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const city = input.value.trim();
  if (!city) return;
  try {
    const data = await fetchWeather(city);
    renderWeather(data);
  } catch (err) {
    card.classList.add('hidden');
    errorEl.textContent = err.message || 'Error';
  }
});
// ...existing code...