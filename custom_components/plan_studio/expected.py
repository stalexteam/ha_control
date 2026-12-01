"""Expected states of the entities Plan Studio commands ("our optimistic"). Must not import homeassistant.

Every command records the state it should bring; one record per entity, the latest command (a newer one replaces it;
an identical repeat, the same state from the same sender, continues it: the times count from its first send).
The first change of the entity to that state is Plan Studio's own whatever its context and delay (HA keeps a call's
context only ~5 s; a slow relay confirms later without it), and uses the record up. A change to another known state
drops the record (the device or a person went elsewhere). Without a confirmation the command is sent once more after
RETRY s and given up after EXPIRE s ("not confirmed"). The caller owns the clock and the timers.

A device that leaves the state of a command for another known state within BOUNCE s of confirming it (a real change,
arrived with keep) did not keep the command: a bounce, told once per confirmation by bounce(); no data in between ends
the window (a return is a fresh reading). The caller sends the command once more (sent with bounce = the re-send's
number: a fresh record, its RETRY / EXPIRE clock restarts, and the bounced state is hidden from the rules until the
entity changes again or, at the latest, the re-send's retry point: hidden(), reveal()).
The command episode counts its re-sends: after a re-send is confirmed the window is BOUNCE_AGAIN s, and a bounce is told
with the re-sends so far, so the caller re-sends up to BOUNCE_MAX times and delivers the next one as a change. A
different command (another state or sender) starts a new episode (no re-send, the BOUNCE window); an identical one
continues it."""

from __future__ import annotations

RETRY = 10  # s after the command without a confirmation: it is sent once more
EXPIRE = 60  # s after the command without a confirmation: given up, a command the device lost
# s after a confirmation: the device switching to another known state within it did not keep the command (bounces were
# seen 2-360 ms after the confirmation; a person cannot react within 1 s)
BOUNCE = 1
# s after the confirmation of a bounce's re-send: the device leaving the state again within it is a bounce again (a
# TS0502B dimmer was seen switching off a second time 2.9-3.0 s after the re-sent on)
BOUNCE_AGAIN = 5
BOUNCE_MAX = 3  # re-sends of a bounce per command episode; the next bounce is delivered as a change

# neither the confirmation nor another state: no data, or a valve on its way
_PASSING = (None, "unavailable", "unknown", "opening", "closing")
_NO_DATA = (None, "unavailable", "unknown")
_SWITCHED = ("light", "switch", "fan", "input_boolean", "virtual")  # virtual: the integration's own switches (virtual.py)
_VALVE = {"open_valve": "open", "close_valve": "closed"}


def passing(state: str | None) -> bool:
    """No data or a valve on its way: a state that neither confirms a command nor contradicts it."""
    return state in _PASSING


def expect(domain: str, service: str) -> str | None:
    """The state a service call should bring the entity to; None for a call that is not recorded."""
    if domain in _SWITCHED and service in ("turn_on", "turn_off"):
        return service[len("turn_"):]
    return _VALVE.get(service) if domain == "valve" else None


def service(domain: str, state: str) -> str | None:
    """The service that brings an entity of the domain to the state (the reverse of expect)."""
    if domain == "valve":
        return next((s for s, v in _VALVE.items() if v == state), None)
    return f"turn_{state}" if domain in _SWITCHED and state in ("on", "off") else None


class _Record:
    __slots__ = ("state", "at", "by", "retried", "lapsed", "resends", "hiding")

    def __init__(self, state: str, at: float, by: object, resends: int = 0, hiding: bool = False) -> None:
        self.state, self.at, self.by, self.retried = state, at, by, False
        self.lapsed = False  # the entity had no data since the first send
        self.resends = resends  # re-sends of a bounce in its episode so far
        self.hiding = hiding  # the re-send of a bounce: the bounced state is hidden until a change or reveal()


class _Kept:
    """A command the entity confirmed by a change, kept for bounce() until `until`: BOUNCE s after the confirmation,
    BOUNCE_AGAIN s once its episode had a re-send."""

    __slots__ = ("state", "by", "until", "resends")

    def __init__(self, state: str, by: object, at: float, resends: int) -> None:
        self.state, self.by, self.resends = state, by, resends
        self.until = at + (BOUNCE_AGAIN if resends else BOUNCE)


class Expected:
    def __init__(self) -> None:
        self._records: dict[str, _Record] = {}
        # (entity, state, by, expired at) of records an identical repeat replaced at or after their expiry: due() still
        # reports them, so the lost command shows "not confirmed"
        self._expired: list[tuple[str, str, object, float]] = []
        self._kept: dict[str, _Kept] = {}  # the latest confirmation per entity (its window checked when used)

    def sent(self, entity_id: str, state: str, now: float, by: object, bounce: int = 0) -> None:
        """A command to the entity was sent by `by` (opaque here); it replaces the entity's record. An identical repeat
        of the record (same state, same sender) keeps its first send time and its retried mark, so a command repeated
        every few seconds still fails after EXPIRE s; not after the entity had no data (the re-send when the device is
        back is a fresh send), and not at or after the record's expiry: the repeat is a fresh record (its late
        confirmation is ours) and the old one's expiry is still reported by due(). bounce: the number of this re-send
        of a bounce in its episode (1..; 0 for any other send), always a fresh record counting it and hiding the
        bounced state. A different command ends the entity's bounce window; an identical one keeps it and carries the
        episode's re-sends."""
        k = self._kept.get(entity_id)
        if k is not None and (k.state != state or k.by != by or now >= k.until):
            del self._kept[entity_id]
            k = None
        r = self._records.get(entity_id)
        if r is not None and (r.state != state or r.by != by):
            r = None  # another command: nothing carries over
        if r is not None and not bounce:
            if now >= r.at + EXPIRE:
                self._expired.append((entity_id, r.state, r.by, r.at + EXPIRE))
            elif not r.lapsed:
                return
        resends = bounce or max(0 if k is None else k.resends, 0 if r is None else r.resends)
        self._records[entity_id] = _Record(state, now, by, resends, hiding=bounce > 0)

    def arrived(self, entity_id: str, state: str | None, now: float, back: bool = False, keep: bool = False) -> bool:
        """One change of the entity's state: True when it is the expected one (the record is used up). Another known
        state drops the record, except back from no data (back: the state before was passing): that is a fresh
        reading of a device that has not applied the command yet, kept for the retry and the expiry. No data or a
        moving valve keeps the record; a record past EXPIRE is left to due(). Any change ends the hiding of a bounce.
        keep: a real change of the entity (not a silent confirmation): the confirmation opens its bounce window."""
        r = self._records.get(entity_id)
        if r is not None:
            r.hiding = False
            if state in _NO_DATA:
                r.lapsed = True
        if r is None or passing(state) or now >= r.at + EXPIRE:
            return False
        if state == r.state:
            del self._records[entity_id]
            if keep:
                self._kept[entity_id] = _Kept(r.state, r.by, now, r.resends)
            return True
        if not back:
            del self._records[entity_id]
        return False

    def bounce(self, entity_id: str, state: str | None, now: float) -> "tuple[str, object, int] | None":
        """One change of the entity's state, asked before arrived(): when it leaves the state of a command confirmed
        less than BOUNCE s ago (BOUNCE_AGAIN s for the confirmation of a re-send) for another known state, (the
        commanded state, its sender, the re-sends of its episode so far: BOUNCE_MAX or more = none left); told once
        (the window is used up). No data ends the window; a moving valve or the commanded state again keep it."""
        k = self._kept.get(entity_id)
        if k is None:
            return None
        if now >= k.until or state in _NO_DATA:
            del self._kept[entity_id]
            return None
        if passing(state) or state == k.state:
            return None
        del self._kept[entity_id]
        return k.state, k.by, k.resends

    def hidden(self, entity_id: str) -> str | None:
        """The commanded state while the entity's latest change was a bounce whose re-send has not arrived (no change
        since, not revealed): what the rules read instead of the bounced state."""
        r = self._records.get(entity_id)
        return r.state if r is not None and r.hiding else None

    def reveal(self, entity_id: str) -> str | None:
        """End the hiding of a bounce (the caller does at the re-send's retry point); the state that was hidden, None
        when nothing was."""
        r = self._records.get(entity_id)
        if r is None or not r.hiding:
            return None
        r.hiding = False
        return r.state

    def due(self, now: float) -> "list[tuple[str, str, object, str]]":
        """The records needing action, (entity id, state, by, "retry" | "expire"): a retry is reported once (the record
        stays), an expiry removes the record."""
        out: list[tuple[str, str, object, str]] = [(eid, state, by, "expire") for eid, state, by, _ in self._expired]
        self._expired = []
        for eid, r in list(self._records.items()):
            if now >= r.at + EXPIRE:
                del self._records[eid]
                out.append((eid, r.state, r.by, "expire"))
            elif not r.retried and now >= r.at + RETRY:
                r.retried = True
                out.append((eid, r.state, r.by, "retry"))
        return out

    def next_at(self) -> float | None:
        """When due() has something to report next; None without records."""
        times = [r.at + (EXPIRE if r.retried else RETRY) for r in self._records.values()]
        return min(times + [at for _, _, _, at in self._expired], default=None)
