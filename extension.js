import Clutter from 'gi://Clutter';
import St from 'gi://St';
import UPower from 'gi://UPowerGlib';

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';

export default class BatteryTimeRemainingExtension extends Extension {
    enable() {
        this._signalIds = [];
        this._upower = UPower.Client.new();
        this._device = this._upower.get_display_device();

        this._indicator = new PanelMenu.Button(0.0, this.metadata.name, false);

        this._label = new St.Label({
            text: '',
            y_align: Clutter.ActorAlign.CENTER,
        });
        this._indicator.add_child(this._label);

        this._statusItem = new PopupMenu.PopupMenuItem('', {reactive: false});
        this._rateItem = new PopupMenu.PopupMenuItem('', {reactive: false});
        this._indicator.menu.addMenuItem(this._statusItem);
        this._indicator.menu.addMenuItem(this._rateItem);

        // Place at the far right of the top bar, right next to battery percentage.
        Main.panel.addToStatusArea(this.uuid, this._indicator, -1, 'right');

        const props = [
            'notify::state',
            'notify::time-to-empty',
            'notify::time-to-full',
            'notify::energy-rate',
            'notify::percentage',
        ];
        for (const sig of props) {
            this._signalIds.push(this._device.connect(sig, () => this._update()));
        }

        this._update();
    }

    _formatTime(seconds) {
        const totalMinutes = Math.round(seconds / 60);
        const hours = Math.floor(totalMinutes / 60);
        const mins = totalMinutes % 60;
        if (hours > 0)
            return `${hours}h ${String(mins).padStart(2, '0')}m`;
        return `${mins}m`;
    }

    _update() {
        if (!this._device || !this._indicator)
            return;

        const state = this._device.state;
        const tte = this._device.time_to_empty;
        const ttf = this._device.time_to_full;
        const rate = this._device.energy_rate;
        const pct = Math.round(this._device.percentage);

        if (state === UPower.DeviceState.DISCHARGING) {
            if (tte > 0) {
                const formatted = this._formatTime(tte);
                this._label.set_text(formatted);
                this._statusItem.label.set_text(`Battery: ${pct}% (${formatted} left)`);
            } else {
                this._label.set_text('…');
                this._statusItem.label.set_text(`Battery: ${pct}% (Estimating…)`);
            }
            this._rateItem.label.set_text(
                rate > 0 ? `Discharge rate: ${rate.toFixed(1)} W` : 'Discharge rate: Estimating…'
            );
            this._indicator.visible = true;
        } else if (state === UPower.DeviceState.CHARGING) {
            if (ttf > 0) {
                const formatted = this._formatTime(ttf);
                this._label.set_text(`⚡ ${formatted}`);
                this._statusItem.label.set_text(`Charging: ${pct}% (${formatted} to full)`);
            } else {
                this._label.set_text('⚡ …');
                this._statusItem.label.set_text(`Charging: ${pct}% (Estimating…)`);
            }
            this._rateItem.label.set_text(
                rate > 0 ? `Charge rate: ${rate.toFixed(1)} W` : 'Charge rate: Estimating…'
            );
            this._indicator.visible = true;
        } else {
            this._indicator.visible = false;
        }
    }

    disable() {
        if (this._device && this._signalIds) {
            for (const id of this._signalIds)
                this._device.disconnect(id);
        }
        this._signalIds = null;
        this._device = null;
        this._upower = null;

        this._indicator?.destroy();
        this._indicator = null;
        this._label = null;
        this._statusItem = null;
        this._rateItem = null;
    }
}
