# Changelog

## 0.2.1

- **It has an icon**, Prince, the same as the official Codex Pets', where Songstress showed a blank puzzle piece.

## 0.2.0

- **The pet follows your choice at once, in every app.** Choose a pet, its size or whether it shows on the Pets page
  and the pet above the app changes with it, in this app and in your others, even when the app missed the moment
  (it was behind, or its connection dropped): the choice lives in your store, which Songstress keeps live (a stored
  store, extension API 0.1.16), instead of a message only an app open at that moment heard. Before, the pet could
  stay the one you had until the app was reloaded.
- Asks for Songstress with extension API 0.1.16 (`"songstress": "^0.1.16"`).

## 0.1.1

- The pet reads what plays and the member's choice each time it appears, the SDK's way (`usePlayer()` and
  `useStored()`), so when the app starts its code again in the middle of a song it runs at once and jumps at a like,
  instead of resting until the next song.
- It no longer asks the app to draw it anew when its code starts: the app draws it each time it shows.

## 0.1.0

- A pet above the app on the web and desktop apps, which runs while a song plays, waves at a new song, jumps at a
  song you like, waits while one loads, shows when one fails and rests when you pause.
- The pet in the player of every app, and a Pets page to choose it, size it, show or hide it, and add and remove
  pets of your own in the Codex pet format.
- Prince and Reyna come with it.
