"""One calendar event per broadcast, including repeated titles."""
from homeassistant.components.calendar import CalendarEntity, CalendarEvent
from homeassistant.core import callback
from homeassistant.helpers.event import async_track_point_in_utc_time
from homeassistant.helpers.update_coordinator import CoordinatorEntity
from homeassistant.util import dt as dt_util


async def async_setup_entry(hass, entry, async_add_entities):
    async_add_entities([TrojkaCalendar(entry.runtime_data)])


def event_for(row):
    return CalendarEvent(
        start=row.start, end=row.end, summary=row.title,
        description=row.presenters or None, uid=f"trojka-{int(row.start.timestamp())}",
    )


class TrojkaCalendar(CoordinatorEntity, CalendarEntity):
    _attr_name = "Trójka Ramówka"
    _attr_unique_id = "trojka_radio_schedule"
    _attr_icon = "mdi:radio"
    _cancel = None

    @property
    def event(self):
        now = dt_util.utcnow()
        return next((event_for(row) for row in self.coordinator.data if row.end > now), None)

    async def async_get_events(self, hass, start_date, end_date):
        return [event_for(row) for row in self.coordinator.data
                if row.start < end_date and row.end > start_date]

    async def async_added_to_hass(self):
        await super().async_added_to_hass()
        self.async_on_remove(self._clear_timer)
        self._set_timer()

    @callback
    def _clear_timer(self):
        if self._cancel:
            self._cancel()
            self._cancel = None

    @callback
    def _set_timer(self):
        self._clear_timer()
        current = self.event
        if current:
            when = current.start if current.start > dt_util.utcnow() else current.end
            self._cancel = async_track_point_in_utc_time(self.hass, self._tick, when)

    @callback
    def _tick(self, now):
        self._cancel = None
        self._handle_coordinator_update()

    @callback
    def _handle_coordinator_update(self):
        self._set_timer()
        super()._handle_coordinator_update()
