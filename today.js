import { getWeather } from "./weather.js"
import { ICON_MAP } from "./iconmap.js"

navigator.geolocation.getCurrentPosition(positionSuccess, positionError)

function positionSuccess({ coords }) {
  getWeather(
    coords.latitude,
    coords.longitude,
    Intl.DateTimeFormat().resolvedOptions().timeZone
  )
    .then(({ current, hourly }) => {
      renderCurrentWeather(current)
      renderHourlyWeather(hourly)
      document.body.classList.remove("blurred")
    })
    .catch(e => {
      console.error(e)
      alert("Error getting weather.")
    })
}

function positionError() {
  alert("Location access denied. Can't show today's weather.")
}

function setValue(selector, value, { parent = document } = {}) {
  parent.querySelector(`[data-${selector}]`).textContent = value
}

function getIconUrl(iconCode) {
  return `/${ICON_MAP.get(iconCode)}.png`
}

function renderCurrentWeather(current) {
  document.querySelector("[data-current-icon]").src = getIconUrl(current.iconCode)
  setValue("current-temp", current.currentTemp)
  setValue("current-high", current.highTemp)
  setValue("current-low", current.lowTemp)
  setValue("current-fl-high", current.highFeelsLike)
  setValue("current-fl-low", current.lowFeelsLike)
  setValue("current-wind", current.windSpeed)
  setValue("current-precip", current.precip)
}

const HOUR_FORMATTER = new Intl.DateTimeFormat(undefined, { hour: "numeric" })
const DAY_FORMATTER = new Intl.DateTimeFormat(undefined, { weekday: "long" })

function renderHourlyWeather(hourly) {
  const hourlySection = document.querySelector("[data-hour-section]")
  const hourRowTemplate = document.getElementById("hour-row-template")

  hourlySection.innerHTML = "";
  const today = new Date().getDate()
  const todaysHours = hourly.filter(hour => {
    const hourDate = new Date(hour.timestamp).getDate()
    return hourDate === today
  })

  todaysHours.forEach(hour => {
    const element = hourRowTemplate.content.cloneNode(true)

    setValue("day", DAY_FORMATTER.format(hour.timestamp), { parent: element })
    setValue("time", HOUR_FORMATTER.format(hour.timestamp), { parent: element })
    element.querySelector("[data-icon]").src = getIconUrl(hour.iconCode)
    setValue("temp", hour.temp, { parent: element })
    setValue("fl-temp", hour.feelsLike, { parent: element })
    setValue("wind", hour.windSpeed, { parent: element })
    setValue("precip", hour.precip, { parent: element })

    hourlySection.append(element)
  })
}

document.getElementById("back-btn").addEventListener("click", () => {
    window.location.href = "index.html";
});
