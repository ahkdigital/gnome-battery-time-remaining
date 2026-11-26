# Battery Time Remaining (GNOME Shell Extension)

A lightweight, event-driven (zero-polling) GNOME Shell extension that displays remaining battery time on the far right of the top bar—right next to GNOME's built-in battery icon and percentage.

<img width="2559" height="1599" alt="battery" src="https://github.com/user-attachments/assets/b377e882-1c85-401f-905a-f4902d85dbf0" />
<img width="2559" height="1599" alt="charging" src="https://github.com/user-attachments/assets/34607a7a-c0fc-4ba3-be41-e39331ee8ba7" />

## Features

* **Event-driven (`UPowerGlib`):** Reacts directly to UPower `DisplayDevice` property signals with zero background polling.
* **Discharging:** Displays estimated time remaining (e.g., `4h 52m` or `42m`).
* **Charging:** Displays estimated time to full (e.g., `⚡ 1h 15m`).
* **Plugged in & idle / at charge threshold:** Automatically hides itself so the top bar stays uncluttered.
* **Click popup:** Shows battery percentage, remaining time, and live charge/discharge rate in watts (`W`).

## Compatibility

* GNOME Shell **50, 51, 52** (ESM extension format)
* Requires `UPowerGlib` (`upower` / `UPowerGlib-1.0.typelib`, installed by default on Fedora/GNOME)

## Installation

```bash
git clone https://github.com/ahkdigital/gnome-battery-time-remaining.git
cd gnome-battery-time-remaining
gnome-extensions pack --force --out-dir=/tmp .
gnome-extensions install --force /tmp/battery-time-remaining@local.shell-extension.zip
```

Then **log out and log back in** (required on Wayland for GNOME Shell to discover a newly installed extension) and enable it:

```bash
gnome-extensions enable battery-time-remaining@local
```

## Uninstall

```bash
gnome-extensions disable battery-time-remaining@local
gnome-extensions uninstall battery-time-remaining@local
```
