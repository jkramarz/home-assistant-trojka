"""Live schedule and persistent per-broadcast choices."""
import asyncio
import json
from pathlib import Path

from homeassistant.components.sensor import SensorEntity
from homeassistant.core import callback
from homeassistant.exceptions import HomeAssistantError, PlatformNotReady
from homeassistant.helpers.storage import Store
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from . import DOMAIN
from .schedule import WARSAW

LEGACY = "input_text.trojka_wybor_audycji"


def _migrate(state):
    path = Path(__file__).with_name("migration.json")
    if not path.exists():
        return []
    choices = json.loads(path.read_text(encoding="utf-8"))
    return [row for i, row in enumerate(choices)
            if int(state[1+i//4:2+i//4] or "0", 16) & (1 << (i % 4))]


def _listing(rows):
    result = {}
    for item in rows:
        start = item.start.astimezone(WARSAW)
        end = item.end.astimezone(WARSAW)
        a = start.hour * 100 + start.minute
        b = end.hour * 100 + end.minute if end.date() == start.date() else 2400
        result.setdefault(start.date().isoformat(), []).append(
            [start.weekday(), a, b, item.title]
        )
    return result


async def async_setup_entry(hass, entry, async_add_entities):
    store = Store(hass, 1, DOMAIN + ".choices")
    picks = await store.async_load()
    if picks is None:
        old = hass.states.get(LEGACY)
        if old and old.state in ("unknown", "unavailable"):
            raise PlatformNotReady("Waiting for saved radio choices")
        picks = await hass.async_add_executor_job(_migrate, old.state if old else "-")
        if old:
            await store.async_save(picks)
    async_add_entities([LiveSchedule(entry.runtime_data, store, picks)])


class LiveSchedule(CoordinatorEntity, SensorEntity):
    _attr_name = "Trojka Radio Live"
    _attr_unique_id = "trojka_radio_live"
    _attr_icon = "mdi:calendar-clock"
    _unrecorded_attributes = frozenset({"days", "choices"})

    def __init__(self, coordinator, store, picks):
        super().__init__(coordinator)
        self.store = store
        self.picks = picks
        self.lock = asyncio.Lock()
        self.days = _listing(coordinator.data)

    @property
    def native_value(self):
        return len(self.picks)

    @property
    def extra_state_attributes(self):
        return {"days": self.days, "choices": self.picks}

    @callback
    def _handle_coordinator_update(self):
        self.days = _listing(self.coordinator.data)
        super()._handle_coordinator_update()

    async def async_added_to_hass(self):
        await super().async_added_to_hass()
        self.hass.services.async_register(DOMAIN, "select_broadcast", self._select)
        self.async_on_remove(
            lambda: self.hass.services.async_remove(DOMAIN, "select_broadcast")
        )

    async def _select(self, call):
        row = call.data.get("broadcast")
        enabled = call.data.get("enabled")
        async with self.lock:
            if not isinstance(enabled, bool) or not isinstance(row, list):
                raise HomeAssistantError("Invalid broadcast selection")
            if enabled and not any(row in rows for rows in self.days.values()):
                raise HomeAssistantError("Broadcast no longer listed")
            updated = [item for item in self.picks if item != row]
            if enabled:
                updated.append(row)
            await self.store.async_save(updated)
            self.picks = updated
            self.async_write_ha_state()
