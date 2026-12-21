"""Trójka schedule for Home Assistant."""
from datetime import datetime, timedelta
import logging

from aiohttp import ClientError
from homeassistant.const import CONF_API_KEY, Platform
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .schedule import InvalidKey, ScheduleError, WARSAW, fetch_day

DOMAIN = "trojka_radio"
PLATFORMS = [Platform.CALENDAR, Platform.SENSOR]


async def async_setup_entry(hass, entry):
    session = async_get_clientsession(hass)
    cache = {}

    async def fetch():
        today = datetime.now(WARSAW).date()
        days = [today + timedelta(days=n) for n in range(7)]
        for old in set(cache).difference(days):
            del cache[old]
        for day in days:
            try:
                rows = await fetch_day(session, entry.data[CONF_API_KEY], day)
                if not rows and day == today:
                    raise ScheduleError("No broadcasts for today")
                cache[day] = rows
            except InvalidKey:
                raise ConfigEntryAuthFailed("Schedule API key rejected") from None
            except (ClientError, TimeoutError, ScheduleError) as err:
                if day == today:
                    raise UpdateFailed("Could not load today's Trójka schedule") from err
                # Preserve earlier successful future listings on transient errors.
                break
        return tuple(sorted({row for rows in cache.values() for row in rows}))

    coordinator = DataUpdateCoordinator(
        hass, logging.getLogger(__name__), name=DOMAIN, config_entry=entry,
        update_method=fetch, update_interval=timedelta(hours=3), always_update=False,
    )
    await coordinator.async_config_entry_first_refresh()
    entry.runtime_data = coordinator
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def async_unload_entry(hass, entry):
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
