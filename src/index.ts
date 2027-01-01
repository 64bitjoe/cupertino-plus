/**
 * Bundle entry point.
 *
 * Home Assistant loads exactly one URL, so every card in the library is imported
 * here and registers itself on import. Adding a widget means adding one line.
 */
import { printBanner } from './core/register'

import './cards/badge/badge'
import './cards/battery/battery-card'
import './cards/calendar/calendar-card'
import './cards/chips/chips-card'
import './cards/clock/clock-card'
import './cards/complication/complication-card'
import './cards/complications/complications-card'
import './cards/controls/controls-card'
import './cards/live-activity/live-activity-card'
import './cards/reminders/reminders-card'
import './cards/room/room-card'
import './cards/tiles/tiles-card'
import './cards/weather/weather-card'

printBanner()

export { BADGE_TAG } from './cards/badge/badge'
export { BATTERY_CARD_TAG } from './cards/battery/battery-card'
export { CALENDAR_CARD_TAG } from './cards/calendar/calendar-card'
export { CHIPS_CARD_TAG } from './cards/chips/chips-card'
export { CLOCK_CARD_TAG } from './cards/clock/clock-card'
export { COMPLICATION_CARD_TAG } from './cards/complication/complication-card'
export { COMPLICATIONS_CARD_TAG } from './cards/complications/complications-card'
export { CONTROLS_CARD_TAG } from './cards/controls/controls-card'
export { LIVE_ACTIVITY_CARD_TAG } from './cards/live-activity/live-activity-card'
export { REMINDERS_CARD_TAG } from './cards/reminders/reminders-card'
export { ROOM_CARD_TAG } from './cards/room/room-card'
export { TILES_CARD_TAG } from './cards/tiles/tiles-card'
export { WEATHER_CARD_TAG } from './cards/weather/weather-card'
export type { WidgetLayout } from './core/size'
