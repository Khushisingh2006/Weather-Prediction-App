
import { getWeather } from "./weather.js"
import { ICON_MAP } from "./iconmap.js"

navigator.geolocation.getCurrentPosition(positionSuccess, positionError)

function positionSuccess({coords}){
    getWeather(coords.latitude, 
        coords.longitude, 
        Intl.DateTimeFormat().resolvedOptions().timeZone)
    .then(renderWeather)
    .catch(e => {
      console.error(e)
      alert("Error getting weather.")
    })
}


function positionError() {
  alert(
    "There was an error getting your location. Please allow us to use your location and refresh the page."
  )
}

function renderWeather({ current, daily, hourly }) {
  renderCurrentWeather(current)
  renderDailyWeather(daily)
  renderHourlyWeather(hourly)
  document.body.classList.remove("blurred")
}

function setValue(selector, value, { parent = document } = {}) {
  parent.querySelector(`[data-${selector}]`).textContent = value
}

function getIconUrl(iconCode) {
   return `/${ICON_MAP.get(iconCode)}.png`
 }

const currentIcon = document.querySelector("[data-current-icon]")
function renderCurrentWeather(current) {
  currentIcon.src = getIconUrl(current.iconCode)
  setValue("current-temp", current.currentTemp)
  setValue("current-high", current.highTemp)
  setValue("current-low", current.lowTemp)
  setValue("current-fl-high", current.highFeelsLike)
  setValue("current-fl-low", current.lowFeelsLike)
  setValue("current-wind", current.windSpeed)
  setValue("current-precip", current.precip)
}

const DAY_FORMATTER = new Intl.DateTimeFormat(undefined, { weekday: "long" })
const dailySection = document.querySelector("[data-day-section]")
const dayCardTemplate = document.getElementById("day-card-template")
function renderDailyWeather(daily) {
  dailySection.innerHTML = ""
  daily.forEach(day => {
    const element = dayCardTemplate.content.cloneNode(true)
    setValue("temp", day.minTemp, { parent: element })
    setValue("date", DAY_FORMATTER.format(day.timestamp), { parent: element })
    element.querySelector("[data-icon]").src = getIconUrl(day.iconCode)
    dailySection.append(element)
  })
}

const HOUR_FORMATTER = new Intl.DateTimeFormat(undefined, { hour: "numeric" })
const hourlySection = document.querySelector("[data-hour-section]")
const hourRowTemplate = document.getElementById("hour-row-template")
function renderHourlyWeather(hourly) {
  hourlySection.innerHTML = ""
  hourly.forEach(hour => {
    const element = hourRowTemplate.content.cloneNode(true)
    setValue("temp", hour.temp, { parent: element })
    setValue("fl-temp", hour.feelsLike, { parent: element })
    setValue("wind", hour.windSpeed, { parent: element })
    setValue("precip", hour.precip, { parent: element })
    setValue("day", DAY_FORMATTER.format(hour.timestamp), { parent: element })
    setValue("time", HOUR_FORMATTER.format(hour.timestamp), { parent: element })
    element.querySelector("[data-icon]").src = getIconUrl(hour.iconCode)
    hourlySection.append(element)
  })
}

document.getElementById("today-btn").addEventListener("click", () => {
  const temp = document.querySelector("[data-current-temp]").textContent;
  window.location.href = "today.html";
  console.log(document.getElementById("temp-display"));
  document.getElementById("temp-display").textContent = `Today temperature: ${temp}°C`;
});

document.getElementById("tomorrow-btn").addEventListener("click", () => {
  const tomorrowCard = document.querySelectorAll(".day-card")[1]; // Tuesday
  const temp = tomorrowCard ? tomorrowCard.querySelector("div:nth-child(3)").textContent : "N/A";
  window.location.href = "tomorrow.html";
  document.getElementById("temp-display").textContent = `Tommorow temperature: ${temp}`;
});

document.getElementById("week-btn").addEventListener("click", () => {
  const cards = document.querySelectorAll("[data-day-section] .day-card");

  if (cards.length === 0) {
    document.getElementById("temp-display").textContent = "No weekly forecast available.";
    return;
  }

  const temps = Array.from(cards).map(card => {
    const day = card.querySelector(".day-card-day")?.textContent.trim();
    const temp = card.querySelector("div:nth-child(3)")?.textContent.trim();
    return `${day}: ${temp}`;
  });

  document.getElementById("temp-display").textContent = `Weekly Forecast:\n${temps.join(" | ")}`;
});


document.addEventListener("DOMContentLoaded", function () {
  const todayBtn = document.getElementById("today-btn");
  const tomorrowBtn = document.getElementById("tomorrow-btn");

  if (todayBtn) {
    todayBtn.addEventListener("click", function () {
      window.location.href = "today.html";
    });
  }

  if (tomorrowBtn) {
    tomorrowBtn.addEventListener("click", function () {
      window.location.href = "tomorrow.html";
    });
  }
});
