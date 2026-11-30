// The pet above the app (web and desktop): one overlay, a decoration the
// pointer passes through, that the app's own name tag moves and hides. It
// plays what the player tells this app (mood.ts): running while a song plays,
// idle when paused, waving at a new song, jumping at a like, waiting while a
// song loads, failed when one cannot play. A member who listens privately
// tells it nothing, and it idles. Its pet, size and showing are the member's
// choice, read from the store and told again by the server when the Pets page
// changes it.

import { songstress } from 'songstress/client'
import { HStack, Spacer, Sprite, Stack, useEffect, useState } from 'songstress/ui'
import { CELL } from './format'
import { RESTING, nextMood, playing, type Mood, type MoodEvent } from './mood'
import { BUILT_IN, DEFAULT_PREFS, KEYS, chosenPet, isChoiceMessage, readOwnPets, readPrefs, type Pet, type Prefs } from './pets'

interface Seen {
  mood: Mood
  /** Whether the player told anything yet. */
  told: boolean
  prefs: Prefs
  pet: Pet
  /** Whether the choice was read from the store, or told by the server. */
  known: boolean
}

// What this app's code has seen, while it runs: the one overlay mount reads
// it, the hooks below change it.
let seen: Seen = { mood: RESTING, told: false, prefs: DEFAULT_PREFS, pet: BUILT_IN[0], known: false }
const watchers = new Set<() => void>()

function change(next: Partial<Seen>): void {
  seen = { ...seen, ...next }
  for (const watcher of watchers) watcher()
}

function tell(event: MoodEvent): void {
  change({ mood: nextMood(seen.mood, event, Date.now()), told: true })
}

songstress.hooks.onTrackChange((song, state) => tell({ type: 'track', song: song?.id ?? null, playing: state.playing }))
songstress.hooks.onPlay((song) => tell({ type: 'play', song: song.id }))
songstress.hooks.onPause(() => tell({ type: 'pause' }))
songstress.hooks.onProgress(() => tell({ type: 'progress' }))
songstress.hooks.onPlaybackState((state) => {
  if (state === 'waiting' || state === 'failed') tell({ type: state })
})
songstress.hooks.onFavorite((item, event) => {
  if (item.type === 'song' && event.favorite) tell({ type: 'liked', song: item.song.id })
})
songstress.hooks.onMessage((message) => {
  if (isChoiceMessage(message)) change({ prefs: message.prefs, pet: message.pet, known: true })
})

// The app may start this code again while the pet shows (Songstress 0.56.0
// on the web did so after a page load and at a song change): the pet then
// stays as the code that stopped last drew it until it is drawn anew. So the
// code asks for it to be drawn anew each time it starts, with what it reads.
songstress.ui.refresh({ overlay: 'pet' }).catch(() => undefined)

/** The member's choice, from the store, when the server has not told it yet. */
async function readChoice(): Promise<void> {
  const [prefs, own] = await Promise.all([songstress.storage.get(KEYS.prefs), songstress.storage.get(KEYS.pets)])
  if (seen.known) return
  const read = readPrefs(prefs)
  change({ prefs: read, pet: chosenPet(read, readOwnPets(own)), known: true })
}

/** What plays now, when no hook told it yet: a pet that appears waves hello. */
async function readPlayer(): Promise<void> {
  const state = await songstress.player.getState()
  if (!seen.told) tell({ type: 'track', song: state.song?.id ?? null, playing: state.playing })
}

function PetOverlay() {
  const [now, setNow] = useState(seen)
  useEffect(() => {
    const watcher = () => setNow(seen)
    watchers.add(watcher)
    if (!seen.known) readChoice().catch(() => undefined)
    // Private listening answers not-available: the pet idles.
    if (!seen.told) readPlayer().catch(() => undefined)
    return () => {
      watchers.delete(watcher)
    }
  }, [])
  if (!now.prefs.shown) return null
  const play = playing(now.mood)
  const sprite = (
    <Sprite
      key={play.key}
      source={now.pet.source}
      frameWidth={CELL.width}
      frameHeight={CELL.height}
      row={play.row}
      frames={play.frames}
      durations={play.durations}
      loop={play.loop}
      then={play.then}
      width="fill"
      grow={now.prefs.size === 'small'}
    />
  )
  // The box is a cell's size: large fills it, medium leaves a step of room
  // around it, small takes half of it, beside an empty half.
  if (now.prefs.size === 'large') return sprite
  if (now.prefs.size === 'medium') return <Stack padding="large">{sprite}</Stack>
  return (
    <HStack gap="none" wrap={false}>
      <Spacer grow />
      {sprite}
    </HStack>
  )
}

songstress.ui.overlays.register('pet', () => <PetOverlay />)
