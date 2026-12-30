# Indevolt Energy 1.0 Beta – Community Flex

**Sprache / Language / Langue / Taal:** [Deutsch](README.md) · [English](README.en.md) · [Français](README.fr.md) · [Nederlands](README.nl.md)

Unofficial, standalone Lovelace card for Home Assistant. Derived from the Zendure Energy Community Flex card, with its own card type and device profiles. The existing Zendure dashboard remains unchanged. Read-only display of existing HA entities; no device control commands.

**Current development version: [1.0.0 Beta 11](https://github.com/Halo1344/indevolt-energy-community-flex/releases/tag/v1.0.0-beta.11).**

## What's new? Beta 1 to Beta 11

- **Beta 1:** Standalone card with seven device profiles, energy flow, storage, statistics and custom photos.
- **Beta 2:** Stable scroll position during live updates. Installation, scrolling, main and additional batteries tested on an SF3000 Hybrid Pro with iPhone.
- **Beta 3:** Automatic estimate of remaining dischargeable capacity based on the discharge limit; display tested in a real installation. Instructions for enabling the main battery SOC sensor added.
- **Beta 4:** Meter selection for Shelly, Indevolt Smartmeter, Ecotracker and Solarman IR. Shelly Pro 3EM tested in a real installation for import, three phases and daily statistics.
- **Beta 5:** Automatic household consumption calculation from the AC power balance, with priority for an existing valid measurement sensor. Displayed in subsequent real tests during grid import and active AC output and checked against the displayed readings.
- **Beta 6:** Custom solar background images without additional darkening; appearance checked on iPhone.
- **Beta 7:** Optional beginner setup wizard with device-specific sensor suggestions; tested locally with a simulated device registry.
- **Beta 8:** Battery and AC power separated; discharge animation stops at confirmed 0 W AC output. Temporary residual battery readings were still observed in device testing.
- **Beta 9:** Operating state considered for each storage unit; active discharge display shows 0 W when AC output is 0 W, while differing battery readings remain visible as diagnostics. Behavior after stopping discharge tested on the SF3000 Hybrid Pro.
- **Beta 10:** Compact live energy flow without permanent explanatory text. Technical notes remain in the guide; layout and standby display checked on iPhone.
- **Beta 11:** Optional independent phase source (e.g. Ecotracker for grid power and import/export counters, Shelly Pro 3EM for L1–L3). Separate polarity, source label and setup wizard; tested locally with simulated readings.

Real-world tests cover one installation with an SF3000 Hybrid Pro, main and additional batteries and a Shelly Pro 3EM. Other device profiles, meter types, smart-meter export and the setup wizard still require real-world testing. Calculated values have not been independently measured. The combined meter selection in Beta 11 has not yet been tested in a real HA installation.

All changes are listed in the [CHANGELOG](CHANGELOG.md) and [Releases](https://github.com/Halo1344/indevolt-energy-community-flex/releases).

## Supported configuration profiles

| Model | Direct MPPT/PV inputs | Profile |
|---|---|---|
| SF2000 (SolidFlex 2000) | Yes | PV |
| SF3000 Hybrid Pro (SolidFlex 3000 Hybrid Pro) | Yes | PV |
| SF3000 AC (also called SF3000 Hybrid AC) | No | AC |
| PF2000 (PowerFlex 2000) | Yes | PV |
| SF1200 (SolidFlex 1200) | Yes | PV |
| SF2000 ECO | No | AC |
| PF2000 ECO | No | AC |

All seven profiles are **configurable in the card**, not confirmed hardware integrations. The official HA integration lists SF1200, SF2000/PF2000 and SF3000/PF3000 as supported device families; exact variants, firmware, entity names and available sensors must be checked on the actual device. The manufacturer's documentation lists AC/ECO variants without direct PV input. The card hides MPPT fields for these profiles and hides the solar view in AC/ECO-only systems. In mixed systems, only PV models contribute to direct PV values. External balcony or rooftop solar systems are not automatically included. Four MPPT entries are merely an editable starting configuration for known PV profiles; check the actual inputs. Battery count and capacity are not inferred from the model.

Sources: [Home Assistant – Indevolt](https://www.home-assistant.io/integrations/indevolt/) · [Indevolt product models](https://docs.indevolt.com/de/docs/hardware/overview/product-models/) · [Indevolt quick start](https://docs.indevolt.com/de/docs/hardware/quick-start/) · [PG3000 firmware](https://docs.indevolt.com/de/docs/hardware/firmware/pg3000series/).

## Try without a device

Download the [demo file](vorschau.html) and open it in a browser. The HTML contains the installable card and simulated readings. All seven device profiles and mixed systems can be selected. Capacities and readings shown are fictional, not manufacturer specifications. Photo selection and configuration remain in the running preview; reloading or changing systems resets the demo. Do not use the preview file as an HA resource.

## Manual installation in Home Assistant

1. Integrate Indevolt into Home Assistant: put the device and HA on the same local network; enable the local HTTP API according to the official instructions. Add the existing integration in HA under Settings > Devices & services. The card does not replace this integration.
2. Extract the ZIP and copy `indevolt-energy-community-flex.js` to `/config/www/`. In HA, go to Settings > Dashboards > Resources (advanced mode may be required), and add `/local/indevolt-energy-community-flex.js` as a JavaScript module. Reload the HA interface.
3. Edit your dashboard and select the custom card `Indevolt Energy 1.0 Beta – Community Flex`, or copy [beispiel-ein-geraet.yaml](beispiel-ein-geraet.yaml) or [kartenkonfiguration.yaml](kartenkonfiguration.yaml) into a manual card. YAML type: `custom:indevolt-energy-community-flex`.
4. Add devices in the card editor, choose the model, and assign entities according to their actual units and meaning. Add additional battery packs as needed.

## Installation via Home Assistant Marketplace (2026.11 or later)

Marketplace is part of Home Assistant and replaces HACS as of version 2026.11. This project is not yet listed in the catalog, so a connected GitHub account is required. Authorize the connection on GitHub using the device code; do not enter your GitHub password in HA. Manual installation from the [release](https://github.com/Halo1344/indevolt-energy-community-flex/releases) does not require a GitHub account.

1. As an administrator, open **Settings > Marketplace** in Home Assistant.
2. Choose **Add from link** at the top right. If prompted to connect GitHub, authorize the displayed code on GitHub and return to HA.
3. Enter `https://github.com/Halo1344/indevolt-energy-community-flex` and add it. Select **Dashboard** if asked for the content type.
4. Open **Indevolt Energy 1.0 Beta – Community Flex** and install. Check the version shown. If needed, use **Install another version** in the three-dot menu and select `v1.0.0-beta.10` if available. If the beta cannot be selected, use the manual installation above.
5. Reload the HA interface. The resource is normally registered automatically; if you manage resources in YAML, add the resource displayed in the installation dialog. Add the card to your dashboard and configure it as described above.

For future pre-releases, open the repository's Marketplace device under Settings > Devices & services > Marketplace, enable the disabled-by-default **Pre-release** entity and turn on its switch.

**Beta: not in the default catalog. Marketplace installation and the update to Beta 2 were tested in a real HA installation.** Fictional demo readings are not transferred to HA. The technical metadata file retains its name, `hacs.json`.

Official guide: [Home Assistant – Marketplace](https://www.home-assistant.io/integrations/marketplace/).

## Beginner setup wizard (Beta 7)

1. Add the card to the dashboard and select **Einrichtungsassistent starten** (start setup wizard) at the top of the editor.
2. Select detected Indevolt storage devices. Check the models and battery power sign.
3. Optionally select an already integrated smart meter: Shelly, Indevolt Smartmeter, Ecotracker or Solarman IR meter reader. Check the grid power sign. From Beta 11, optionally choose a second HA device for L1–L3 under **Phasenquelle (optional)** (phase source), with its own sign.
4. Select **Sensoren vorschlagen** (suggest sensors). The wizard proposes entities belonging to each HA device, including available MPPT inputs and battery packs, when names and units match unambiguously.
5. Read the notices, expand each device and check the mappings. Missing or ambiguous sensors remain empty. If main battery SOC is disabled, enable it in the Indevolt integration (see below) and search again.
6. Select **Zuordnung übernehmen** (apply mapping). Optionally add photos and further sensors in expert mode, then select **Speichern** (save).

Existing mappings, photos and options are preserved; only empty fields are filled for matching existing devices. If a device cannot be matched to an existing configuration, it is proposed as a new device; check for duplicates before saving. Conflicting meter mappings require expert mode. The wizard neither installs integrations nor enables entities. Administrator access may be required for the full device/entity registry. Unknown names, other languages or devices can still be mapped manually. The demo has a simulated registry. Beta 7 has been locally tested with simulated registries; live HA testing is pending.

## Sensor mapping

Internal YAML keys are not HA entity IDs. Select real IDs manually in the local HA editor. No private data or invented production entity IDs are included.

| Card field | Suitable HA sensor (conceptually) | Unit |
|---|---|---|
| `electric_level` | Battery SOC (total storage per device) | % |
| `total_kwh` | Total device capacity including connected packs | kWh |
| `available_kwh` | Remaining dischargeable capacity, if a suitable measured sensor exists | kWh |
| `discharge_limit` | Discharge limit (automatic for unambiguous default IDs or manually mapped) | % |
| `battery_power` | Signed battery power | W |
| `battery_state` | Battery charge/discharge state (auto-detected or manually mapped) | Text status |
| `output_pack_power` / `pack_input_power` | Separate charge/discharge power, if available; takes precedence over signed sensor | W, positive |
| `output_home_power` | Total AC output power | W, positive |
| `ac_input_power` | Total AC input power | W, positive |
| `pv_inputs[].power` | DC input power per MPPT | W |
| `solar_input_power` | Total DC input power, or complete sum of configured PV inputs | W |
| `daily_production` / `aggr_solar` | Daily production / cumulative production (direct PV, if applicable) | kWh |
| `aggr_charge` / `aggr_discharge` | Cumulative battery charge/discharge energy | kWh |
| `aggr_ac_input` / `aggr_output_home` | Cumulative AC input/output energy | kWh |
| `grid_voltage` / `grid_frequency` | Grid voltage/frequency | V / Hz |
| `remaining_time` | Remaining charge/discharge time | min |
| `hyper_tmp` | Suitable device temperature (e.g. transformer) | °C |
| `packs[].entities` | Main or expansion battery sensors: SOC, temperature, cycles, voltage, current, MOS temperature, optional heating | As specified in the editor |
| `netz_leistung` | Smart meter power at the grid connection (import positive, export negative) | W |
| `house_power` | Existing separate household consumption sensor | W |
| `eco_netzbezug` / `eco_einspeisung` | Cumulative grid import/export meters | Wh/kWh/MWh |

**Sign convention:** the card editor lets you choose positive = charging (default assumption) or positive = discharging per device. Verify against actual charging/discharging before production use. Missing sensors are shown as “—”. The card does not generate readings. Optional values not supplied by the integration remain empty, except the labelled estimated dischargeable capacity and calculated household power; suitable helpers or additional sensors may be added later. Depending on the sensor, device power may include backup/bypass flows; grid power requires measurement at the grid connection; calculated household power requires complete and appropriate AC measurements. Combined SOC is capacity-weighted only when all required values are assigned.

**Discharge display (Beta 9):** The battery charge/discharge state is read per device (unambiguous standard Indevolt entity ID or manual mapping in Device entities → charge/discharge state; not energy mode). A reported standby state with confirmed zero AC input, AC output and PV power displays standby and 0 W active charge/discharge. Without a recognised status, zero AC output only means no AC output, not necessarily standby; AC-active discharge is shown as 0 W. Contradictory AC/PV power prevents a standby override. Differing battery measurements remain visible separately for diagnostics, including 31 or 17 W. No blanket watt threshold; HA readings and configured polarity remain unchanged. Unknown status values are not interpreted as standby.

Since Beta 10, these technical notes are documented in the installation guide instead of permanently displayed below the live energy flow. Deviating battery readings remain visible there as diagnostics when relevant.

### Enable the main battery SOC

1. Open **Settings > Devices & services > Indevolt > device**.
2. Show hidden/disabled entities on the device page and open **Main battery SOC** (German: Haupt-Ladestand). In its settings, turn on **Enabled** and **Visible** if needed, save and wait for a valid reading.
3. Copy the entity ID. In the card editor enter it under **Device > Battery packs > Main battery > State of charge (%)**. Keep the aggregate device SOC unchanged; map additional batteries separately.

Example from a German installation: `sensor.indevolt_cms_sf2000_haupt_ladestand`. The actual entity ID may differ; names depend on the language.

### Remaining dischargeable capacity (from Beta 3)

A valid measured `available_kwh` takes precedence. Otherwise, each device is estimated as **capacity × max(0, device SOC − discharge limit) / 100**. Example: 5.60 kWh × (99 − 10) / 100 = 4.98 kWh. A valid total capacity, device SOC and current discharge limit (percent) are required. The limit is detected for unambiguous German/English default Indevolt entity IDs sharing the same device prefix. For renamed, different or ambiguous IDs, map it manually under **Device entities > Discharge limit (%)**. No default limit is assumed; missing required values display “—”. Multiple devices are summed only when all values are available; a valid manager measurement takes precedence for the total. Estimates are labelled “Entladbar (geschätzt)” (dischargeable, estimated). Rated capacity, rounding, ageing, temperature and losses may affect usable energy. The card does not change device settings.

### Smart meter selection (from Beta 4)

1. Integrate the meter into Home Assistant first. The card does not connect directly to devices.
2. In the card editor open **Smart Meter / Zählerauswahl** (meter selection) and choose **Shelly**, **Indevolt Smartmeter**, **Ecotracker** or **Solarman IR Zählerleser** (IR meter reader). One main meter supplies grid power and both energy counters. From Beta 11 a second profile can optionally supply phase readings only. Existing mappings remain in “Bisherige Zuordnung (manuell)” (previous/manual mapping). A button can copy these mappings into empty fields of a new profile.
3. Assign signed total grid power at the grid connection (W/kW). Verify the sign against actual import/export. If no total sensor is assigned, the complete sum of three distinct phase sensors can be used. Phases are optional; leave them empty for an IR reader without phase sensors. No fallback to another profile.
4. For statistics assign separate cumulative total import and export counters in Wh/kWh/MWh. If only per-phase energy counters exist, use suitable HA helpers if necessary and verify that they reflect billing meter readings. An independent household consumption sensor under **Manager und Hausverbrauch** is optional.

Each profile stores its own entities and supplies the selected grid power to the live energy flow and meter monitor. Missing/unavailable readings or incompatible units do not produce invented values. Entity IDs vary by installation. Shelly Pro 3EM was tested in actual Home Assistant in Beta 4 for grid import, three phases and daily statistics. Export direction and the other three meter profiles still need real-world testing.

### Combine two meters (from Beta 11)

Example: **Ecotracker + Shelly Pro 3EM** at the same grid connection (no double counting of energy).

1. In the card editor under **Smart Meter / Zählerauswahl → Zählertyp (Hauptzähler)** (main meter), choose Ecotracker. Assign total grid power and cumulative counters **1.8.0 (import)** and **2.8.0 (export)**. The main meter supplies live energy flow, household balance, statistics and electricity costs.
2. Under **Phasenquelle (optional)** (phase source), choose Shelly. Assign L1, L2 and L3 (W/kW). If already configured in the stored Shelly meter profile, select **Phasen des gespeicherten Zählerprofils in leere Felder übernehmen** (copy phases from stored meter profile into empty fields). Optionally enter “Shelly Pro 3EM” as display name. Check this second meter’s polarity separately.
3. Alternatively, in the setup wizard choose Ecotracker for grid power and energy counters and Shelly for the phase source. Review suggestions before applying, then save.

The phase source supplies only phase readings and is labelled in the monitor. Its energy counters are not used. Missing or unavailable main-meter readings never fall back to the secondary meter’s phases. Small differences between total grid power and the sum of phases may arise from measurement or update timing. Day/month/year/multi-year totals require HA long-term statistics for the main meter; current intervals may be missing. For a single meter, select **Hauptzähler verwenden (Standard)** (use main meter, default) or disable phases. Existing configurations retain their behavior. Demo scenario “SF3000 Hybrid Pro · Ecotracker + Shelly”. Combination tested locally with simulated data; real-world test pending.

### Household consumption in the live flow (from Beta 5)

A valid dedicated household consumption sensor takes precedence. Otherwise, total household consumption is calculated from signed grid power plus all configured devices’ AC output power minus all AC input power. Example: 132 W grid import and 0 W AC input/output give 132 W household consumption. PV and battery power are not added again. The display is labelled “Gesamt · berechnet” (total · calculated) and refers to the entire home even in the individual device view. Missing, invalid or negative balances show “—”. The calculation assumes appropriate AC metering points and all power sources/storage are accounted for. Other active unmetered sources/storage or different backup/bypass measurement points may distort it. In this case, assign an appropriate consumption sensor or disable automatic calculation under **Manager und Hausverbrauch**.

## Statistics and photos

- Solar (PV profiles only), charge, discharge, AC import and AC output statistics. Day/week/month/year, total and individual devices. Requires cumulative energy meters in Wh/kWh/MWh with long-term statistics. Solar uses the total meter first, otherwise all assigned PV channel meters. Missing or incomplete intervals remain empty; period totals may be incomplete. No PV statistics for AC/ECO-only systems.
- Optional smart meter view with grid import, export, phases (if available) and costs excluding fixed charges. Do not confuse this with the AC input of an individual storage unit.
- In the editor under **Eigene Hintergrundbilder** (custom background images), choose two optional photos for solar and energy flow, or use `/local/datei.jpg`. Images are resized locally (max. 1200 px, 20 MB input, 600,000 characters after processing). Embedded images form part of the card configuration; sharing it also shares the photo. No external image services. Neutral default background. From Beta 6, custom solar photos retain their original brightness, including at night.
- Automatic/phone/tablet/desktop based on available card width. A wide HA panel view is recommended for desktop. The layout does not override the HA view width.

## Tests

`node pruefen.mjs && node fotofunktion-test.mjs && node profile-test.mjs && node dom-update-test.mjs && node capacity-test.mjs && node meter-test.mjs && node wizard-test.mjs && node flow-test.mjs`

Tests: syntax, demo/card code equality, Marketplace metadata (`hacs.json`), photo processing in a simulated browser, seven device profiles, AC/ECO without MPPT, mixed devices, sign conventions, missing values, rendered views, simulated statistics, editor model changes, remaining capacity and measurement precedence, meter profiles and household power balance, setup wizard, charge/discharge transitions and compact display. Local Node tests through Beta 11 including independent meter/phase profiles, OBIS mapping, statistics/costs, separate signs, outages and existing mapping protection. Browser and real HA tests of the combination are pending. Confirmed real-world tests and outstanding checks are described above; these do not constitute validation of every device or operating state.

## License

The derived code, like the original project, is MIT-licensed (see [LICENSE](LICENSE)). Indevolt and Home Assistant are trademarks of their respective owners. This is not an official manufacturer project. Report bugs without serial numbers, credentials, IP addresses or private photos.

## Report issues and contribute

Open a [GitHub issue](https://github.com/Halo1344/indevolt-energy-community-flex/issues) with your device profile, HA and card versions, expected and actual display, and only the necessary anonymized sensor names and units. Do not publish credentials, IP addresses or serial numbers.
