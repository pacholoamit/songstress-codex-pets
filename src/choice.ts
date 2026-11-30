// A member's choice, as the server entry reads and keeps it in their part of
// the store, and how their open apps hear that it changed: the overlay by a
// message, the status item by being drawn again, and the overlay's showing by
// the server's own word, which every device of theirs follows.

import { songstress } from 'songstress/server'
import { KEYS, chosenPet, readOwnPets, readPrefs, type ChoiceMessage, type OwnPet, type Prefs } from './pets'

export interface Choice {
  prefs: Prefs
  own: OwnPet[]
}

/** What a member chose, and the pets they added. */
export async function loadChoice(userId: string): Promise<Choice> {
  const [prefs, own] = await Promise.all([songstress.storage.get(KEYS.prefs, { userId }), songstress.storage.get(KEYS.pets, { userId })])
  return { prefs: readPrefs(prefs), own: readOwnPets(own) }
}

/** Keeps a member's choice (and their pets, when they changed), then tells
 * their open apps. A telling that fails leaves the choice kept: each app reads
 * it again the next time it draws. */
export async function saveChoice(userId: string, choice: Choice, petsChanged = false): Promise<void> {
  await songstress.storage.set(KEYS.prefs, choice.prefs, { userId })
  if (petsChanged) await songstress.storage.set(KEYS.pets, choice.own, { userId })
  const message: ChoiceMessage = { kind: 'choice', prefs: choice.prefs, pet: chosenPet(choice.prefs, choice.own) }
  await Promise.allSettled([
    songstress.ui.post(message, { userId }),
    songstress.ui.refresh({ status: 'pet' }, { userId }),
    choice.prefs.shown ? songstress.ui.overlays.show('pet', { userId }) : songstress.ui.overlays.hide('pet', { userId }),
  ])
}
