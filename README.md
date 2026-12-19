# OAK — A Little Life

OAK is a self-contained, mobile-first browser game about caring for a young oak tree — and slowly noticing that the room may not be as ordinary as it first seemed.

## The complete story loop

- Begin with a quiet room and a small seedling.
- Each day lasts **three real-time minutes**. Water the tree, have breakfast, tidy the room, and rest. The routine is gentle; optional tasks are not a punishment system.
- The oak grows as you care for it. The room and its reflections change gradually as the story advances.
- From the middle of the story onward, small unsettling details and occasional night events may appear. They are deliberately restrained rather than constant.
- Reach the final day and make a choice. There are **three different endings**.

## Controls

- **A / D** or **← / →** — walk left and right through the house.
- **E** or the on-screen **E** button — interact with nearby objects throughout the house.\n- Explore the living room, kitchen, and bedroom; walk through the open doorways to move between them.\n- Nearby prompts tell you which object or daily activity can be used.
- On phones, use the on-screen left and right buttons.
- **Water / Breakfast / Tidy / Rest** — complete daily activities.
- **Look around** — add an observation to your journal.
- **Check the oak** — inspect the tree and the room.
- **Go to sleep** — available after the day's timer ends.
- **Open journal** — review recent entries.
- **↺** — reset the local save and start over.

## Performance and compatibility

- No game engine, external JavaScript library, web font, or remote asset dependency.
- The three-room house is rendered with a lightweight Canvas 2D scene. The player, furniture, windows, oak, and room details are drawn procedurally; no sprite sheets or large image assets are required.\n- Movement includes camera follow, touch controls, room-scale traversal, and simple furniture collision boundaries. In-world interactions connect to the existing daily routine and journal systems.
- Responsive layout for phone and desktop screens.
- Reduced-motion preferences are respected.
- Progress is stored locally with `localStorage`; no account or network connection is required after the files load.

## Run

Open `index.html`, or enable GitHub Pages for the repository's `main` branch and root folder.

This build is the complete first story version. It has been syntax-checked and its DOM references checked; it still needs a real-browser playthrough on mobile and desktop before it can be called fully tested.
