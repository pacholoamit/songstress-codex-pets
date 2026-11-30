# Components: pages, panels and status items in JSX

SPEC §10, Components. A page, a panel or a status item is a tree of Songstress's own parts. `songstress/ui` writes
that tree as JSX: each component emits one node, its props the node's, and every app draws it in its own look. An
extension never chooses a colour, a font or a pixel, except on its own `Canvas`.

- [Set up](#set-up)
- [The components](#the-components)
- [Handlers](#handlers)
- [Client code: state, mounted](#client-code-state-mounted)
- [Server code: one pass](#server-code-one-pass)
- [A canvas](#a-canvas)
- [Testing](#testing)
- [What trips people](#what-trips-people)

## Set up

The starter's `--template components` (and `full`) has it all. In an existing extension:

- `tsconfig.json` gains `"jsx": "react-jsx"` and `"jsxImportSource": "songstress/ui"` (the editor, `tsc` and Vitest
  read them; `songstress build` compiles JSX the same way with no `tsconfig.json`).
- A file that draws JSX is `.tsx` (`src/counter.tsx`, `src/counter.test.tsx`). Its entry imports it as any part:
  `import './counter'`.
- `engines.songstress` is `^0.1.12` or later: the components and the nodes they emit came with it.

```tsx
import { songstress } from 'songstress/client'
import { Button, Stack, Text, useState } from 'songstress/ui'

function Counter() {
  const [count, setCount] = useState(0)
  return (
    <Stack gap="medium">
      <Text style="title">{count}</Text>
      <Button title="Add one" icon="add" emphasis="primary" onPress={() => setCount((was) => was + 1)} />
    </Stack>
  )
}

songstress.ui.pages.register('counter', () => <Counter />)
```

## The components

Each has an example in the API reference (https://songstress.app/docs/develop/reference/ui/).

| For | Components |
|---|---|
| Layout | `Stack`, `HStack` (beside one another), `Grid`, `Box` (`plain`, `card`, `inset`), `Section`, `Spacer`, `Divider`, `Collapsible`, `Tabs` with `Tab` |
| What shows | `Text` (six styles: `title`, `heading`, `body`, `caption`, `label`, `code`), `ProseText`, `Glyph` (an icon, by name), `Image`, `Sprite`, `Cover`, `Badge`, `Progress`, `Callout` (a banner across the top of a block), `Empty`, `Skeleton` |
| Controls | `Button`, `IconButton`, `Menu` with `MenuOption`, `Switch`, `Checkbox`, `Slider`, `Select`, `Segmented`, `TextInput`, `SearchField`, `DatePicker` |
| Collections | `List` with `ListItem`, `Table`, `Tree` with `TreeItem`, `Shelf` with `MediaCard` |
| The library | `SongItem`, `AlbumItem`, `ArtistItem`, `PlaylistItem` (by library id, drawn as Songstress draws them, with their own menus), `PlayButton` |
| Pixels of its own | `Canvas` (client code, the web and the macOS desktop) |

- Room is a step (`Space`: `none`, `xsmall`, `small`, `medium`, `large`, `xlarge`), colour a meaning (`tone`:
  `default`, `muted`, `accent`, `success`, `warning`, `danger`, `info`), a button's weight an `Emphasis` (`primary`,
  `secondary`, `quiet`, `danger`). Never a pixel.
- Every component takes `key` (its name among its siblings: it keeps its place and what was typed), `grow` (it takes
  the room left in an `HStack`) and `width` (`fill` or `hug`).
- A component of the extension's own is a function of props that answers these. A node written by hand is kept
  inside an element as written, so a tree can be built from both.
- Icons are `ICON_NAMES` (`add`, `album`, `headphones`, `music`, `refresh`, `settings`, `trash`…).
- The library's components take a library id, and client code cannot read the library (`library.*` is the
  server's): it learns ids from the player (`usePlayer`, `songstress.queue.get`), from a panel's context (the song,
  album, artist or playlist of the page it stands on), or from a server command run with `commands.execute`.
- A picture of the package's own (`Image`'s `source={{ asset: 'assets/mark.png' }}`, and every `Sprite`) is a file
  the manifest declares in `contributes.assets` with its real size: PNG, JPEG or WebP, 1 MiB at most, still (no
  animated PNG or WebP), and 4,096 by 4,096 pixels for all of them together, `"songstress": "^0.1.12"`. A path the
  manifest does not declare shows nothing; `songstress check` warns of a file that is not the size it says or is
  animated (`ASSET_IMAGE`), or of a file or a set of images too large (`ASSET_TOO_LARGE`).

## Handlers

`onPress`, `onChange`, `onSubmit`, a tab's `onSelect`, a tree's `onExpand` and a menu option's `onSelect` take an
action (`{ type: 'refresh' }`, `{ type: 'invoke', command: 'save' }`, `{ type: 'navigate', to: { page: 'night' } }`,
`{ type: 'toast', message: 'Saved' }`) or, **in client code only**, a function. The function is called with the value
the person chose (a switch's `boolean`, a field's `string`, a slider's `number`) and may answer an action for the app
to carry out.

```tsx
import { Button, confirmed } from 'songstress/ui'

const forget = (
  <Button title="Forget every play" emphasis="danger" onPress={confirmed({ title: 'Forget every play?', confirm: 'Forget', destructive: true }, { type: 'invoke', command: 'forget' })} />
)
```

`confirmed(question, then)` asks first; `then` is an action or a function. Around an action it answers a
`ConfirmAction`, itself an action, so it is a handler in a server file too. On the server an `invoke` handler runs
its command with the value as `input.value`.

A tree's node: `open` is how it stands at first. The app keeps what the person opens and closes, and tells
`onExpand` `{ id, open }`; the tree's `open` does not take it back.

## Client code: state, mounted

A renderer of the client entry that answers an element is **mounted**: kept while the person has the page, panel or
status item open. A change of state renders it again in the sandbox, and the app gets the new tree at once (at most
30 times a second, only when it differs). No round trip to the server.

- **State and effects**: `useState`, `useReducer`, `useRef`, `useMemo`, `useCallback`, `useEffect` (cleaned up when
  the person leaves), and `useAsync(load, deps)` for a promise (`data`, `error`, `loading`).
- **Songstress, followed as it changes**: `usePlayer()` (needs `listening.read` and the client hooks it follows,
  listed in `hooks.client`: `onPlay`, `onPause`, `onTrackChange`, `onSeek`, `onVolumeChange`, `onProgress`;
  `check` warns with `PLAYER_HOOKS_UNLISTED` otherwise), `useSetting(key)`, and `useStored(key, initial)`, the
  extension's store (needs `storage`): `[value, set, loading]`, what is set shown at once and written.
- A status item may be a component: a function answering the item (`StatusContent`, from `songstress/client`),
  registered as `songstress.ui.status.register('timer', () => <Minutes />)`, no cast needed.
- A render that throws, or goes over `UI_CAPS`, keeps the last tree on screen and logs why. Fix the log line.
- Keep state that must outlive the page in `useStored` or `songstress.storage`: a mount ends when the person leaves,
  and when the extension's sandbox ends, which on Android another extension can cause (the web views share one
  renderer, so ending one runaway's ends every extension's, and each mount starts again at its first state). A phone
  stops client code while the app is behind and starts it again in front: an open page starts again at its first
  state then too, so a value kept in `useState` is back at its start and one in `useStored` is not.

## Server code: one pass

A server renderer that answers an element renders it **once**: state as first given, `useAsync` loading, no effect.
Its handlers are actions; a function is refused (`not-available`). Start a server file that draws JSX with

```ts
/** @jsxImportSource songstress/ui/server */
```

and the types refuse a function handler on Songstress's components at compile time. Put state on the client: a page
with `render: "client"` in the manifest.

## A canvas

`Canvas` draws pixels of the extension's own in client code: `draw(context, frame)` for each frame the app shows (at
most 60 a second, none out of sight), on a 2D context or, with `context="webgl2"`, a WebGL 2 one. The canvas is clear
at the start of every `draw`; `frame` is `width`, `height` (points), `pixelRatio` and `time` (milliseconds since it
first drew). `onPointer` hears the pointer. `height` is required (32 to 720; a canvas under 32 is left out), and
`description`, what a screen reader says. `motion="essential"` keeps it moving when the person asks for reduced
motion.

```tsx
// tsconfig.json's `types`: ["songstress/sandbox", "songstress/sandbox/canvas"]
import { Canvas } from 'songstress/ui'

const dot = (
  <Canvas
    height={80}
    description="A dot that moves"
    draw={(context, frame) => {
      context.fillStyle = '#e50043'
      context.fillRect(((frame.time % 2000) / 2000) * frame.width, frame.height / 2 - 4, 8, 8)
    }}
  />
)
```

- Only the web and the macOS desktop from 13.3 draw one. Read `client.capabilities.canvas` (the render context's
  `client`, or `songstress.host.info()`) and draw something else where it is false: the phones show a line saying
  where it can be seen.
- Two canvases a tree at most; never on the server. A `draw` that throws three times in a row stops until the next
  render. `songstress/sandbox/canvas` names a worker's other globals too (`fetch`…): they are not there, and a
  `types` entry holds for the whole project, so `fetch` then compiles in every file. Keep the drawing files in a
  `tsconfig.json` of their own, or remember it.

## Testing

Mount and press, as an app does:

```tsx
import { createMockHost } from 'songstress/testing'
import { expect, it, vi } from 'vitest'
import manifest from '../songstress.json'

it('adds one at each press', async () => {
  const host = createMockHost({ manifest, side: 'client' })
  vi.resetModules()
  await import('./counter')
  const page = await host.mount('page', 'counter')
  await page.press('Add one')
  expect(JSON.stringify(page.tree)).toContain('"text":"1"')
  await page.unmount()
  host.remove()
})
```

- `host.mount(kind, id, context?)` mounts what an entry registered; `mount(<Component />)` from `songstress/testing`
  mounts an element. Both answer a `Mounted`: `press(name)`, `change(name, value)`, `submit(name?)` (by key, id, label
  or title, the first that names one part; each answers the action the app would carry out next), `draw(name,
  context)` and `pointer(name, { kind, x, y })` for a canvas, `rerender`, `unmount`, `tree`, `renders`, `error`.
- `tree` of a page or a panel is the reader's answer, `{ ok: true, tree }` (the screen is `page.tree.tree`) or
  `{ ok: false, reason }`; of a status item, the item or null.
- A JSX `key` is a name, and it comes before the title: two lists keyed by the same values make each key name two
  parts (key them apart). A search field left with Songstress's own label is named "Search".
- A disabled control, a value of the wrong kind, a name two parts share or none has: each throws, saying what the tree
  holds.
- After `vi.resetModules()` the entry's import brings a second copy of `songstress/ui`: mount what it registered with
  `host.mount`. A component of the entry inside JSX of the test's own is refused ("A hook of songstress/ui ran outside
  a component this copy of songstress/ui renders").

## What trips people

- **A function handler on the server** (`not-available`): use an action, or move the page to client code.
- **A canvas or a function in a tree a client answers in one pass** (an app that does not mount): it is left out and
  logged once. Draw it for a mounted target.
- **State in a module variable** is shared by every mount and lost when the entry is stopped: use hooks and
  `useStored`.
- **A colour, a font, a size in pixels**: there is no prop for them. Say a `tone`, a `style`, a step.
- **`usePlayer` that never moves**: list its client hooks in the manifest and ask for `listening.read`.
- **`engines.songstress` below `^0.1.12`**: `check` warns of each component and hook imported, and each node only
  vocabulary 3 has written by hand (`ENGINE_UI_NEWER`): raise it to `^0.1.12`, or an older server takes the
  extension and draws "needs a newer app".
