# Trójka Radio for Home Assistant

Browse the live Polskie Radio Trójka schedule and choose which broadcasts should interrupt Classic FM. The integration fetches the next seven days from the OnNetwork API and refreshes every three hours. Each selection is saved by day of week, start time, end time, and title. Two broadcasts with the same title can be selected independently.

## Install the integration

### HACS custom repository

[![Install Trójka Radio with HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=jkramarz&repository=home-assistant-trojka&category=integration)

Use the button to open the repository in HACS, then choose **Download** and restart Home Assistant. If you prefer to add it by URL, follow these steps.

1. Open **HACS** in Home Assistant and select **⋮ → Custom repositories**.
2. Enter `https://github.com/jkramarz/home-assistant-trojka` as the repository URL, select **Integration** as the type, and click **Add**.
3. Open **Trójka Radio** in HACS and click **Download**. Select the default branch if HACS asks for a version.
4. Restart Home Assistant, then follow the setup steps below. [HACS custom repository guide](https://www.hacs.xyz/docs/faq/custom_repositories/)

### Manual installation

1. [Download the ZIP](https://github.com/jkramarz/home-assistant-trojka/archive/refs/heads/master.zip) and extract it, or clone the public repository with `git clone https://github.com/jkramarz/home-assistant-trojka.git`.
2. Copy `custom_components/trojka_radio` into `/config/custom_components/` on your Home Assistant host. The manifest should be at `/config/custom_components/trojka_radio/manifest.json`.
3. Restart Home Assistant.

### Set up Trójka Radio

1. Go to **Settings → Devices & services → Add integration** and search for **Trójka Radio**.
2. Enter your own OnNetwork API key with access to the schedule endpoint. The setup form validates the key against today's schedule. To replace it later, use **Reconfigure** on the integration.

The integration creates a calendar, typically `calendar.trojka_ramowka`, and a schedule sensor, typically `sensor.trojka_radio_live`. Check the integration's entity list for the IDs assigned on your installation. The calendar works independently of the examples below.

HACS installs the integration files. Follow the sections below if you also want the Radio dashboard or playback automations.

## Install the example Radio dashboard

1. Copy [trojka-radio-player.js](examples/trojka-radio-player.js) to `/config/www/trojka-radio-player.js`.
2. In **Settings → Dashboards → Resources**, add `/local/trojka-radio-player.js` as a **JavaScript module**. Enable **Advanced mode** in your Home Assistant profile if the Resources menu is hidden. Restart Home Assistant if you just created the `www` directory. [Dashboard resources](https://www.home-assistant.io/dashboards/dashboards/)
3. Create a dashboard, open its **Raw configuration editor**, and paste [radio-dashboard.yaml](examples/radio-dashboard.yaml). To add the Radio view to an existing dashboard, append its view under the existing `views` list.
4. Replace `media_player.your_radio` with the entity ID of a speaker that accepts the supplied MP3 and HLS streams, such as a Chromecast. Update `schedule_entity` and `calendar_entity` if Home Assistant assigned different IDs. Reload the page after registering the resource.

The dashboard provides station presets, playback controls, and a seven-day programme guide. Check a broadcast to select it and use **Wybrane** to review or remove selections. A saved broadcast missing from the current schedule stays selected for the next matching broadcast.

## Enable the example automations

1. Copy [radio-automations.yaml](examples/radio-automations.yaml) to `/config/packages/trojka_radio.yaml`.
2. In that package, replace every `media_player.your_radio` with your speaker ID and update `sensor.trojka_radio_live` if needed. The time-based examples assume the Home Assistant time zone is `Europe/Warsaw`.
3. If packages are new to your installation, add the following under your existing `homeassistant` section in `configuration.yaml`.

   ```yaml
   homeassistant:
     packages: !include_dir_named packages
   ```

4. Check the configuration and restart Home Assistant. Confirm that the schedule automation is enabled and set the dashboard card's `automation_entity` to its actual entity ID if it differs from `automation.trojka_selected_broadcasts`. [Home Assistant packages](https://www.home-assistant.io/docs/configuration/packages/)

The package includes three automations that can be enabled or disabled individually.

| Automation | Behaviour |
| --- | --- |
| Trójka start Classic FM | Starts Classic FM at 08:00 on weekdays and 09:00 on weekends. Disable this automation if you prefer to start playback manually. |
| Trójka selected broadcasts | Switches an already playing Classic FM stream to Trójka during a saved broadcast. Returns to Classic FM when selected coverage ends if the automation still owns playback. |
| Trójka evening shutoff | Stops playback at 23:00 unless Trójka is currently playing a selected broadcast. When it skips the shutoff, normal schedule switching continues. |

## Test the API client

Run `python3 tests/test_trojka_api.py` from the repository root. The offline tests require Python 3.11 or newer and the `Europe/Warsaw` time-zone database.
