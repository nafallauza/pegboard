# Pegboard

A calm, minimal wallpaper you can actually use: tasks with deadlines, a big clock with the weather, your Google Calendar agenda, a focus timer, a daily journal, and a cat asleep on the shelf until you click it.

Runs on **Windows** through [Lively Wallpaper](https://www.rocksdanister.com/lively/), on **Linux GNOME** through [Pixel Desktop](https://github.com/nafallauza/pixel-desktop), and in any modern browser. Light and dark follow your system.

![Pegboard, light](screenshots/pegboard-light.jpg)
![Pegboard, dark](screenshots/pegboard-dark.jpg)

## Features

- **To-do with deadlines**, sorted by what's due first, with a "done today" list
- **Clock and weather** from Open-Meteo (no API key)
- **Calendar** with Indonesian public holidays built in and today's agenda from Google Calendar
- **25-minute focus timer** with a soft chime
- **Journal** with one question a day
- Name, city, accent colour and light/dark mode in Settings or Lively's Customize panel

The interface is in Indonesian.

## Install

1. Download this repo as a zip (**Code → Download ZIP**) or grab `pegboard.zip` from [Releases](https://github.com/nafallauza/pegboard/releases).
2. In Lively, click **+** and pick the zip.
3. Turn on **Settings → Wallpaper → Wallpaper input → Mouse** (and Keyboard) so you can click and type on it.

On Linux with GNOME 50: install [Pixel Desktop](https://github.com/nafallauza/pixel-desktop). It puts Pegboard on your desktop and follows your external monitor.

No Lively? Open `index.html` in Chrome or Edge and press F11.

Full step-by-step guide, including Google Calendar: [PANDUAN.md](PANDUAN.md) (Indonesian).

## Google Calendar without a server

Browsers can't read Google Calendar feeds directly, so Pegboard talks to a tiny Google Apps Script that you deploy on your own account ([google-calendar.gs](google-calendar.gs)). It only reads events and returns them as JSON. Nothing passes through a third party, and the link stays on your computer.

## Under the hood

Plain HTML, CSS and JavaScript with no build step and no dependencies, so it loads from `file://` inside Lively. Everything you type is saved in local storage on your machine.

```
index.html  style.css  app.js     the wallpaper
holidays.js                       bundled public holidays (tools/holidays.mjs regenerates it)
google-calendar.gs                Apps Script bridge
LivelyInfo.json  LivelyProperties.json   Lively package and Customize panel
```

## License

Free to use, modify and share, but not to sell: [PolyForm Noncommercial 1.0.0](LICENSE). Geist and Geist Mono fonts are under the SIL Open Font License.

Made by [nafallauza](https://github.com/nafallauza). Its sibling is [Pixel Desktop](https://github.com/nafallauza/pixel-desktop), a pixel-art room for GNOME that can also show Pegboard.
