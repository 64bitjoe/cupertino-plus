/**
 * The README's screenshots, as a page a camera can be pointed at.
 *
 * `dev/screenshots.mjs` serves this, freezes the clock, and clips one PNG per entry in
 * `SHOTS` below. So this file is the gallery's edit surface: to change what the README
 * shows, change the list and re-run `pnpm shots`. Nothing else needs touching, and in
 * particular the images are not hand-cropped: a hand-cropped screenshot is a screenshot
 * nobody can reproduce.
 *
 * Deliberately NOT the showcase site. That page exists to be used: navigation, a settings
 * column, a label over every card, four more footprints in its Advanced section. This one
 * renders each card once, in a box the sections grid would have given it, with a margin of
 * dashboard around it and no chrome at all.
 *
 * Three rules for anything added here:
 *
 *  - **Only fixtures that read like somebody's real week.** Several scenarios in
 *    `demo-data.ts` exist to probe one layout branch (two events, three events, an
 *    all-day entry on its own), and a day assembled to hit a branch reads as assembled
 *    however plausible its rows are. Those are the right fixtures for the harness and the
 *    wrong ones for a shop window.
 *  - **Only behaviour that actually works.** The rule that kept reminders out of the
 *    gallery while nothing fed them; they come off `todo` entities now, so a shot led by
 *    them would be advertising a feature the card has. It still applies to anything else
 *    the fixtures can draw and the card cannot yet fill.
 *  - **Only the two footprints**, 6×4 and 12×4 — with two deliberate exceptions, one in
 *    each direction, and both of them a card whose own shape cannot be photographed inside
 *    4 rows. Every card up to the weather one only ever draws `small` or `medium`, both of
 *    which fit inside 4 rows, so those were the only two shapes worth a picture. The
 *    weather card's `large` layout (`core/size.ts`'s `LARGE_HEIGHT_THRESHOLD`) needs a box
 *    taller than 4 rows can ever measure — no combination of 6×4/12×4 can reach it — so
 *    `Shot.rows` also allows `8`, purely for that one layout. It is still not a
 *    free-for-all: 7 rows is already tall enough to cross the threshold, but `packFor`
 *    only fits 6 daily rows in it; `8` is the shortest count that fits every day of a
 *    seven-day fixture, which is the shape worth showing — the whole point of this shot is
 *    a full week's worth of bars next to each other.
 *
 *    The chips card is the exception the other way, and `2` and `3` were added for it.
 *    It draws a Lock Screen strip rather than a Home Screen square: one line of chips is 44
 *    design units of content inside a 16-unit inset, which `chips/layout.ts` floors at two
 *    grid rows, and two lines at three. Photographed in a 4-row box it would ship a picture
 *    that is mostly empty dashboard, and imply a card somebody is meant to drag that tall.
 *    So each chips shot below is taken at the shortest box its own floor allows, which is
 *    the footprint that card actually wants.
 *
 *    The tiles card is the same case and takes the same exception: one line of 88-unit tiles
 *    is two grid rows on glass, so its shots are framed at two rather than at a 4-row box
 *    that would be half empty dashboard.
 *
 *    The reminders card has a third shape that is taller rather than wider, so its large
 *    shot is `6` rows. See `Shot.columns` and `Shot.rows` below.
 */

import '../src/index'
import './ha-theme.css'
import './shots.css'

import type { LitElement } from 'lit'

import {
  BATTERY_CARD_TAG,
  CALENDAR_CARD_TAG,
  CHIPS_CARD_TAG,
  CLOCK_CARD_TAG,
  COMPLICATION_CARD_TAG,
  COMPLICATIONS_CARD_TAG,
  CONTROLS_CARD_TAG,
  REMINDERS_CARD_TAG,
  TILES_CARD_TAG,
  WEATHER_CARD_TAG,
} from '../src/index'
import { columnsToPx, layoutFromBox, rowsToPx } from '../src/core/size'
import type { LovelaceCard, LovelaceCardConfig } from '../src/core/types/ha'
import { deviceSet } from './battery-devices'
import { chipSet } from './chip-fixtures'
import {
  EV_CHARGER,
  LOUNGE_HUMIDITY,
  LOUNGE_TEMPERATURE,
  PHONE_BATTERY,
  PRESSURE,
  WATER_TANK,
} from './complication-entities'
import { COMPLICATION_SETS, COMPLICATION_WEATHER } from './complications-entities'
import { CONTROL_STATES } from './control-entities'
import { defineHaStubs } from './ha-stubs'
import { tileSet } from './tile-fixtures'
import { createMockHass } from './mock-hass'
import { WEATHER_CABIN, WEATHER_HOME } from './weather-fixtures'
import { reminderList } from './reminders-lists'

defineHaStubs()

/**
 * The width of the dashboard section the cards are being boxed in.
 *
 * 500 is the usual figure for a section on a desktop dashboard, and it is what makes the
 * footprints below come out at the two shapes Apple's widgets have: 12 columns of it is
 * 500px and 6 is 246px, against a 4-row height of 248px. So `medium` lands on the 2:1
 * and `small` on the square, which is the pairing the README is trying to show.
 */
const SECTION_WIDTH = 500

/** Dashboard left visible around the card, so its rounded corners have something to sit on. */
const SHOT_MARGIN = 20

interface Shot {
  /** File stem under `docs/images/`. */
  name: string
  /** Printed beside the frame on this page. Never inside it: see `shots.css`. */
  caption: string
  /** The card to draw. */
  tag: string
  /**
   * What to draw it with, over the top of its `type`.
   *
   * Whatever the card's own data door is, which is not the same door twice: the calendar
   * takes a `demo_scenario`, because its rows only exist on the far side of a websocket
   * mapper, while the battery card takes plain `entities` pointing at the mock
   * installation's sensors. So this is a config rather than a fixture name, and the shot is
   * as close to a real dashboard's card as the harness can get.
   */
  config: Partial<LovelaceCardConfig>
  /**
   * The footprint, in the Layout tab's own units, and **only ever a shape a card was
   * designed at.**
   *
   * 6×4 is the square and 12×4 is the 2:1, which are the two the whole library is laid out
   * for. Everything between them lays out perfectly well, which is the point of measuring
   * the box rather than reading a preset, but the in-between footprints are the flexibility
   * rather than the design: shipping one in the README would present a shape nobody was
   * aiming for as the shape to aim for.
   *
   * 12×6 is the reminders card's tall panel: it is where that card
   * puts its heading over the rows instead of beside them, which is a drawing nobody sees
   * at either of the other two and is not a variation on them.
   * `docs/reminders-widget-rules.md` §7 has why the line falls there.
   *
   * 12×8 is the calendar's large square. Its single column puts the dates above a
   * full-width list and the event times on the right; 12×6 retains the two-column view.
   */
  columns: 6 | 12
  /**
   * See the module comment: `8` is for the weather and calendar cards' tall layouts, `6` for
   * the reminders card's, and `2`/`3` only for the chips and tiles cards' much shorter ones.
   */
  rows: 2 | 3 | 4 | 6 | 8
  theme: 'light' | 'dark'
  /**
   * A wallpaper behind the card instead of the theme's flat dashboard colour, for the
   * `*-glass` shots and only for them. Every card is glass by default now, but glass over one
   * flat colour photographs as a slightly different flat colour, which is a picture of
   * nothing; the gradient is what lets the README show that the panel is translucent. See `.frame.wallpaper` in `shots.css`.
   */
  wallpaper?: boolean
}

const calendarShot = (scenario: string): Partial<LovelaceCardConfig> => ({
  demo_scenario: scenario,
})

const batteryShot = (set: string): Partial<LovelaceCardConfig> => ({
  entities: [...deviceSet(set)],
})

/**
 * Not routed through `entitySet`, unlike the showcase's own catalog entry: a shot picks
 * exactly the entities its one frame needs to make its point, which is not always one of
 * the named sets `dev/site/catalog.ts` offers a visitor to choose between.
 */
const complicationShot = (
  entities: readonly string[],
  style: string,
): Partial<LovelaceCardConfig> => ({ entities: [...entities], style })

const weatherShot = (entityId: string): Partial<LovelaceCardConfig> => ({ entity: entityId })

/**
 * Routed through `chipSet`, unlike the complication card's own helper: a chips fixture is
 * already chosen for the branch it lands on rather than for a household, so the set the
 * showcase offers a visitor is exactly the set a shot wants to photograph.
 */
const chipsShot = (
  set: string,
  over: Record<string, unknown> = {},
): Partial<LovelaceCardConfig> => ({ entities: [...chipSet(set)], ...over })

/** Routed through `tileSet`, for `chipsShot`'s reason. */
const tilesShot = (
  set: string,
  over: Record<string, unknown> = {},
): Partial<LovelaceCardConfig> => ({ tiles: [...tileSet(set)], ...over })

const remindersShot = (list: string): Partial<LovelaceCardConfig> => ({
  entity: reminderList(list),
})

const SHOTS: readonly Shot[] = [
  {
    name: 'calendar-medium',
    caption: 'medium: a full day, and what follows it',
    tag: CALENDAR_CARD_TAG,
    config: calendarShot('default'),
    columns: 12,
    rows: 4,
    theme: 'light',
  },
  {
    name: 'calendar-small',
    caption: 'small: today only, led by an all-day event',
    tag: CALENDAR_CARD_TAG,
    config: calendarShot('all-day-busy'),
    columns: 6,
    rows: 4,
    theme: 'light',
  },
  {
    name: 'calendar-empty-today',
    caption: 'medium: nothing today, so the flow starts in the second column',
    tag: CALENDAR_CARD_TAG,
    config: calendarShot('today-empty'),
    columns: 12,
    rows: 4,
    theme: 'light',
  },
  {
    name: 'calendar-dark',
    caption: 'medium, dark: tomorrow is empty and gets skipped',
    tag: CALENDAR_CARD_TAG,
    config: calendarShot('skip-empty-day'),
    columns: 12,
    rows: 4,
    theme: 'dark',
  },
  {
    name: 'calendar-single-column',
    caption: 'large: one column, full dates and event times on the right',
    tag: CALENDAR_CARD_TAG,
    config: { ...calendarShot('default'), single_column: true },
    columns: 12,
    rows: 8,
    theme: 'light',
  },
  {
    name: 'battery-medium',
    caption: 'medium: four devices, so the rings keep their percentages',
    tag: BATTERY_CARD_TAG,
    config: batteryShot('four'),
    columns: 12,
    rows: 4,
    theme: 'light',
  },
  {
    name: 'battery-small',
    caption: 'small: two devices, the left half of the medium card',
    tag: BATTERY_CARD_TAG,
    config: batteryShot('two'),
    columns: 6,
    rows: 4,
    theme: 'light',
  },
  {
    name: 'battery-compact',
    caption: 'small: four devices, so the percentages come off and the grid closes up',
    tag: BATTERY_CARD_TAG,
    config: batteryShot('four'),
    columns: 6,
    rows: 4,
    theme: 'light',
  },
  {
    name: 'battery-dark',
    caption: 'medium, dark: four devices, one of them not reporting',
    tag: BATTERY_CARD_TAG,
    config: batteryShot('awkward'),
    columns: 12,
    rows: 4,
    theme: 'dark',
  },
  {
    name: 'complication-medium',
    caption: 'medium: a ring where there is a range to gauge, a plain reading where there is none',
    tag: COMPLICATION_CARD_TAG,
    config: complicationShot(
      [LOUNGE_TEMPERATURE, LOUNGE_HUMIDITY, WATER_TANK, PHONE_BATTERY],
      'circular',
    ),
    columns: 12,
    rows: 4,
    theme: 'light',
  },
  {
    name: 'complication-small',
    caption: 'small: the same four entities, captions gone because the column cannot caption them',
    tag: COMPLICATION_CARD_TAG,
    config: complicationShot(
      [LOUNGE_TEMPERATURE, LOUNGE_HUMIDITY, WATER_TANK, PHONE_BATTERY],
      'circular',
    ),
    columns: 6,
    rows: 4,
    theme: 'light',
  },
  {
    name: 'complication-inline',
    caption: 'small: the inline face, hairline-separated strips instead of a grid of rings',
    tag: COMPLICATION_CARD_TAG,
    config: complicationShot(
      [LOUNGE_TEMPERATURE, LOUNGE_HUMIDITY, WATER_TANK, PHONE_BATTERY],
      'inline',
    ),
    columns: 6,
    rows: 4,
    theme: 'light',
  },
  {
    name: 'complication-bleed-dark',
    caption:
      'medium, dark: full-bleed, the tint reaching the edges of the card, stacked blocks kept apart by the grid gap between them',
    tag: COMPLICATION_CARD_TAG,
    config: complicationShot([PRESSURE, EV_CHARGER], 'rectangular-bleed'),
    columns: 12,
    rows: 4,
    theme: 'dark',
  },
  {
    name: 'weather-small',
    caption: 'small: current conditions, and the day’s high and low underneath',
    tag: WEATHER_CARD_TAG,
    config: weatherShot(WEATHER_HOME),
    columns: 6,
    rows: 4,
    theme: 'light',
  },
  {
    name: 'weather-medium',
    caption: 'medium: the hourly strip added underneath, starting at Now',
    tag: WEATHER_CARD_TAG,
    config: weatherShot(WEATHER_HOME),
    columns: 12,
    rows: 4,
    theme: 'light',
  },
  {
    name: 'weather-large',
    caption: 'large: the week below, every bar sharing one scale',
    tag: WEATHER_CARD_TAG,
    config: weatherShot(WEATHER_HOME),
    columns: 12,
    rows: 8,
    theme: 'light',
  },
  {
    name: 'weather-dark',
    caption: 'large, dark: a flat week, still drawing a bar and a dot on every row',
    tag: WEATHER_CARD_TAG,
    config: weatherShot(WEATHER_CABIN),
    columns: 12,
    rows: 8,
    theme: 'dark',
  },
  {
    name: 'chips-glass',
    caption: 'a mixed row on glass: one ink, no card behind the pills',
    tag: CHIPS_CARD_TAG,
    config: chipsShot('mixed'),
    columns: 12,
    rows: 3,
    theme: 'light',
  },
  {
    name: 'chips-tinted',
    caption: 'a tinted row: the pill takes the colour, the reading stays one ink',
    tag: CHIPS_CARD_TAG,
    config: chipsShot('mixed', { color: 'blue' }),
    columns: 12,
    rows: 3,
    theme: 'light',
  },
  {
    name: 'chips-tinted-dark',
    caption: 'the same wash against a dark ground, lit from the top edge',
    tag: CHIPS_CARD_TAG,
    config: chipsShot('mixed', { color: 'blue' }),
    columns: 12,
    rows: 3,
    theme: 'dark',
  },
  {
    name: 'chips-card',
    caption: 'the same row with a surface under it, for a busy background',
    tag: CHIPS_CARD_TAG,
    config: chipsShot('mixed', { container: 'card' }),
    columns: 12,
    rows: 3,
    theme: 'light',
  },
  {
    name: 'chips-labeled',
    caption: 'labeled: a caption over each reading, and every chip the taller height',
    tag: CHIPS_CARD_TAG,
    config: chipsShot('mixed', { content: 'labeled' }),
    columns: 12,
    rows: 3,
    theme: 'light',
  },
  {
    name: 'chips-icons',
    caption: 'icon only: the tightest the row goes',
    tag: CHIPS_CARD_TAG,
    config: chipsShot('mixed', { content: 'icon' }),
    columns: 6,
    rows: 3,
    theme: 'light',
  },
  {
    name: 'chips-wrapped',
    caption: 'twelve chips: the row wraps rather than clipping, and the floor grew with it',
    tag: CHIPS_CARD_TAG,
    config: chipsShot('many'),
    columns: 12,
    rows: 4,
    theme: 'light',
  },
  {
    name: 'chips-dark',
    caption: 'dark: the same one ink, resolved the other way, with a dashed chip for a dead sensor',
    tag: CHIPS_CARD_TAG,
    config: chipsShot('unavailable'),
    columns: 6,
    rows: 2,
    theme: 'dark',
  },
  {
    name: 'chips-templates',
    caption:
      'templated: colors, names, icons, and values from Jinja templates; one chip removed by show',
    tag: CHIPS_CARD_TAG,
    config: chipsShot('templates'),
    columns: 12,
    rows: 3,
    theme: 'light',
  },
  {
    name: 'tiles-glass',
    caption: 'four shortcut tiles on glass sharing the row, each glyph tinted for what it is',
    tag: TILES_CARD_TAG,
    config: tilesShot('shortcuts'),
    columns: 12,
    rows: 2,
    theme: 'light',
  },
  {
    name: 'tiles-always',
    caption: 'wash: always, every tile filled with its colour at rest',
    tag: TILES_CARD_TAG,
    config: tilesShot('shortcuts', { wash: 'always' }),
    columns: 12,
    rows: 2,
    theme: 'light',
  },
  {
    name: 'tiles-dark',
    caption: 'the same grid against a dark ground',
    tag: TILES_CARD_TAG,
    config: tilesShot('shortcuts'),
    columns: 12,
    rows: 2,
    theme: 'dark',
  },
  {
    name: 'tiles-entities',
    caption: 'plain entity tiles: the tint comes from what each one is',
    tag: TILES_CARD_TAG,
    config: tilesShot('entities'),
    columns: 12,
    rows: 2,
    theme: 'light',
  },
  // The glass shots go last, and any added later should too: the page is a wrapping row of
  // frames, and a frame inserted mid-list moves every frame after it onto a half-pixel
  // position, which the camera crops as a line of grey page along one edge of each PNG.
  {
    name: 'calendar-glass',
    caption: 'glass, the default: the translucent panel the chips and tiles use, on a wallpaper',
    tag: CALENDAR_CARD_TAG,
    config: calendarShot('default'),
    columns: 12,
    rows: 4,
    theme: 'dark',
    wallpaper: true,
  },
  {
    name: 'battery-glass',
    caption: 'glass on a light wallpaper; the charging notch is cut through to the glass',
    tag: BATTERY_CARD_TAG,
    config: batteryShot('four'),
    columns: 12,
    rows: 4,
    theme: 'light',
    wallpaper: true,
  },
  {
    name: 'complication-glass',
    caption: 'glass: four circular complications on a translucent panel',
    tag: COMPLICATION_CARD_TAG,
    config: complicationShot(
      [LOUNGE_TEMPERATURE, LOUNGE_HUMIDITY, WATER_TANK, PHONE_BATTERY],
      'circular',
    ),
    columns: 12,
    rows: 4,
    theme: 'dark',
    wallpaper: true,
  },
  {
    name: 'weather-glass',
    caption: 'glass on a light wallpaper',
    tag: WEATHER_CARD_TAG,
    config: weatherShot(WEATHER_HOME),
    columns: 12,
    rows: 4,
    theme: 'light',
    wallpaper: true,
  },
  {
    name: 'reminders-medium',
    caption: 'medium: the heading beside the rows, five of seven',
    tag: REMINDERS_CARD_TAG,
    config: remindersShot('home'),
    columns: 12,
    rows: 4,
    theme: 'light',
  },
  {
    name: 'reminders-small',
    caption: 'small: name and count on one line, four of seven',
    tag: REMINDERS_CARD_TAG,
    config: remindersShot('home'),
    columns: 6,
    rows: 4,
    theme: 'light',
  },
  {
    name: 'reminders-large',
    caption: 'large: the heading over the rows, and the whole list',
    tag: REMINDERS_CARD_TAG,
    config: remindersShot('home'),
    columns: 12,
    rows: 6,
    theme: 'light',
  },
  {
    name: 'reminders-dark',
    caption: 'medium, dark: a shorter list, so the box outlasts it',
    tag: REMINDERS_CARD_TAG,
    config: remindersShot('shared'),
    columns: 12,
    rows: 4,
    theme: 'dark',
  },
  {
    name: 'controls-medium',
    caption: 'pinned controls for lights, fans and switches',
    tag: CONTROLS_CARD_TAG,
    config: {
      entities: CONTROL_STATES.slice(1, 5).map(entity => entity.entity_id),
      recommend_devices: false,
      show_area: false,
      tile_columns: 2,
      tile_rows: 2,
    },
    columns: 12,
    rows: 4,
    theme: 'light',
  },
  {
    name: 'complications-medium',
    caption: 'temperature, humidity, UV index and wind',
    tag: COMPLICATIONS_CARD_TAG,
    config: { entities: COMPLICATION_SETS.weather },
    columns: 12,
    rows: 4,
    theme: 'light',
  },
  {
    name: 'clock-medium',
    caption: 'time, date, weather and four complications',
    tag: CLOCK_CARD_TAG,
    config: { weather_entity: COMPLICATION_WEATHER, entities: COMPLICATION_SETS.mixed },
    columns: 12,
    rows: 4,
    theme: 'light',
  },
]

/** What `screenshots.mjs` needs to know: one entry per file it is about to write. */
export interface ShotHandle {
  name: string
  /**
   * CSS px of the clipped frame, and the ratio the README's `<img>` widths keep: it pins
   * them proportionally to these but smaller, so a half-width table cell caps neither.
   * See `docs/development.md`.
   */
  width: number
  height: number
}

declare global {
  interface Window {
    /** Filled as the page builds; read by `screenshots.mjs` to drive the camera. */
    __SHOTS__?: ShotHandle[]
    /** Set once every card has settled into the layout its box implies. */
    __SHOTS_READY__?: boolean
    /** Why the page gave up, if it did. Turns a camera timeout into a real message. */
    __SHOTS_ERROR__?: string
  }
}

const handles: ShotHandle[] = []
const settling: {
  card: LitElement
  layout: string
  name: string
  /** The box the card is supposed to end up filling, exactly. */
  box: { width: number; height: number }
}[] = []

for (const shot of SHOTS) {
  const width = Math.round(columnsToPx(shot.columns, SECTION_WIDTH))
  const height = rowsToPx(shot.rows)

  const figure = document.createElement('div')
  figure.className = 'shot'

  const frame = document.createElement('div')
  frame.className = `frame theme-${shot.theme}${shot.wallpaper ? ' wallpaper' : ''}`
  frame.id = `shot-${shot.name}`
  frame.style.setProperty('--shot-margin', `${SHOT_MARGIN}px`)

  const slot = document.createElement('div')
  slot.className = 'slot'
  slot.style.width = `${width}px`
  slot.style.height = `${height}px`

  const card = document.createElement(shot.tag) as LovelaceCard
  // `hass` first, then `setConfig`, in the order Home Assistant uses.
  card.hass = createMockHass({ dark: shot.theme === 'dark', timeFormat: '12' })
  card.setConfig({ type: shot.tag, ...shot.config })

  const caption = document.createElement('div')
  caption.className = 'caption'
  caption.textContent = `${shot.name} (${shot.caption}) · ${width}×${height}`

  slot.append(card)
  frame.append(slot)
  figure.append(frame, caption)
  document.body.append(figure)

  handles.push({
    name: shot.name,
    width: width + 2 * SHOT_MARGIN,
    height: height + 2 * SHOT_MARGIN,
  })
  settling.push({
    card: card as unknown as LitElement,
    // Stated rather than read back, so a card that never reaches it is a failed run
    // instead of a screenshot of the wrong layout. `layoutFromBox` is pure, so the
    // answer is knowable before the card has measured anything.
    layout: layoutFromBox(width, height),
    name: shot.name,
    box: { width, height },
  })
}

window.__SHOTS__ = handles

const nextFrame = (): Promise<void> =>
  new Promise(resolve => {
    requestAnimationFrame(() => resolve())
  })

/**
 * Wait until every card is drawing the layout its box implies, and until the fonts it is
 * measured in have arrived.
 *
 * Both matter, and for the same reason: a card starts at `DEFAULT_LAYOUT` and only learns
 * its real shape when the ResizeObserver reports, a frame later. A camera that fired on
 * `load` would catch the medium layout inside a small box, reliably, and only in the
 * one place nobody looks before committing. So the page says when it is ready rather
 * than the script guessing with a sleep.
 */
const settle = async (): Promise<void> => {
  await document.fonts.ready

  for (let attempt = 0; attempt < 120; attempt += 1) {
    await nextFrame()
    await Promise.all(settling.map(({ card }) => card.updateComplete))

    const pending = settling.filter(({ card, layout }) => card.getAttribute('cw-layout') !== layout)
    if (pending.length === 0) return
    if (attempt === 119) {
      throw new Error(
        `never settled: ${pending.map(({ name, layout }) => `${name} wanted ${layout}`).join(', ')}`,
      )
    }
  }
}

/**
 * The card must have ended up filling its slot exactly.
 *
 * Worth asserting rather than trusting, because the way this goes wrong is silent and
 * plausible: the card declares no width of its own and stretches only because a block
 * child does, so one `display: flex` on the slot shrinks it to its content and the
 * screenshot is simply a bit narrow. It still shows the right layout, the right fixtures
 * and the right theme, which is exactly why nobody notices: the wide footprint hides it
 * completely, since its content fills the space anyway.
 */
const checkBoxes = (): void => {
  const wrong = settling
    .map(({ card, name, box }) => {
      const actual = card.getBoundingClientRect()
      const off = Math.abs(actual.width - box.width) > 1 || Math.abs(actual.height - box.height) > 1
      return off
        ? `${name}: wanted ${box.width}×${box.height}, filled ` +
            `${Math.round(actual.width)}×${Math.round(actual.height)}`
        : undefined
    })
    .filter(line => line !== undefined)

  if (wrong.length > 0) {
    throw new Error(`cards did not fill their slots:\n  ${wrong.join('\n  ')}`)
  }
}

try {
  await settle()
  checkBoxes()
  window.__SHOTS_READY__ = true
} catch (error) {
  // Reported rather than only thrown, so the run fails with the reason instead of with
  // `screenshots.mjs` timing out on a flag that was never going to arrive.
  window.__SHOTS_ERROR__ = error instanceof Error ? error.message : String(error)
  throw error
}
