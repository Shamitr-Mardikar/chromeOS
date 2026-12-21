# chromeOS

A desktop-style new tab page for Chrome, with a matching dark theme.

## Features

- **Landscape** – a moon and mountain scene that shifts with the time of day
- **Search** – uses your default Chrome search engine, or opens a web address directly, with suggestions as you type
- **Pinned apps** – one-click links to the sites I use most
- **Notes** – a scratchpad that saves as you type
- **Focus timer** – 25 minute focus and 5 minute break timer that keeps running when the tab is closed
- **Claude usage** – 5-hour and weekly usage at a glance
- **Movable widgets** – drag Notes and the timer by their title bars, or use Reset layout to put them back

Plain HTML, CSS and JavaScript. No dependencies and no build step.

## Install

1. Clone the repo:

   ```bash
   git clone https://github.com/Shamitr-Mardikar/chromeOS.git
   ```

2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the `home` folder. It appears as **Shamitr OS**.
4. Optional: click **Load unpacked** again and select the `theme` folder for the matching window colours.
5. Open a new tab.

## Customise

| What | Where |
| --- | --- |
| Greeting name | `<h1>` in `home/index.html` |
| Pinned apps | `<nav id="apps">` in `home/index.html` |
| Timer lengths | `LENGTH` in `home/app.js` |
| Sky colours | `SKY` in `home/app.js` |
| Fonts and colours | `:root` in `home/style.css` |

Reload the extension from `chrome://extensions` after changing `manifest.json`.

## Privacy

Notes, timer state and widget positions are stored in the browser's local storage. Searches go to your default search engine. Text typed in the search box is sent to Google for suggestions, without cookies. The only other background requests go to `claude.ai`, using your existing sign-in, to read your usage. That endpoint isn't a documented API, so the tracker shows "Usage unavailable" if it changes.

## Structure

```
home/    new tab extension
theme/   Chrome theme
```
