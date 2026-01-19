import { getWeather } from "./weather.js"
import { ICON_MAP } from "./iconmap.js"

navigator.geolocation.getCurrentPosition(positionSuccess, positionError)

function positionSuccess({ coords }) {
  getWeather(
    coords.latitude,
    coords.longitude,
    Intl.DateTimeFormat().resolvedOptions().timeZone
  )
    .then(({ current, daily, hourly }) => {
      renderCurrentWeather(daily[1])
      renderHourlyWeather(hourly.filter(h =>
        new Date(h.timestamp).getDate() === new Date(daily[1].timestamp).getDate()
      ))
      document.body.classList.remove("blurred")
    })
    .catch(e => {
      console.error(e)
      alert("Error getting weather.")
    })
}

function positionError() {
  alert("Can't get your location. Please allow location access and refresh.")
}

function setValue(selector, value, { parent = document } = {}) {
  parent.querySelector(`[data-${selector}]`).textContent = value
}

function getIconUrl(iconCode) {
  return `/${ICON_MAP.get(iconCode)}.png`
}

const currentIcon = document.querySelector("[data-current-icon]")
function renderCurrentWeather(day) {
  currentIcon.src = getIconUrl(day.iconCode)
  setValue("current-temp", day.maxTemp)
  setValue("current-high", day.maxTemp)
  setValue("current-low", day.minTemp)
  setValue("current-fl-high", day.highFeelsLike || "--")
  setValue("current-fl-low", day.lowFeelsLike || "--")
  setValue("current-wind", day.windSpeed) // daily data doesn't include wind
  setValue("current-precip", day.precip)
}

const DAY_FORMATTER = new Intl.DateTimeFormat(undefined, { weekday: "long" })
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

document.getElementById("back-btn").addEventListener("click", () => {
    window.location.href = "index.html";
});