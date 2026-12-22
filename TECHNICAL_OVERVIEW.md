# 🪸 Coral Planimeter – Technical Overview

## 1. Introduction

Coral Planimeter is a browser-based 2D arcade puzzle game developed using HTML5 Canvas, CSS3 and JavaScript.

The game uses a grid-based environment where players control a twin-wheel planimeter to trace closed boundaries and capture exact territory areas.

## 2. System Architecture

The game follows a client-side architecture.

The main components are:

- HTML: Defines the game interface and canvas elements.
- CSS: Controls visual appearance, layout and responsive styling.
- JavaScript: Manages game logic, movement, territory calculations and rendering.
- Browser Storage: Stores player progress and preferences.

## 3. Main JavaScript Components

### SoundEngine

Responsible for:
- Initializing the Web Audio API.
- Generating ambient background sounds.
- Playing movement and undo sounds.
- Playing capture and warning effects.
- Playing level completion and victory sounds.

### TerritoryEngine

Responsible for:
- Checking movement adjacency.
- Evaluating the player's traced path.
- Detecting closed boundaries.
- Calculating enclosed territory cells.
- Validating exact target-area matches.

### OceanBackdrop

Responsible for:
- Rendering the animated underwater background.
- Creating bubbles and glowing particles.
- Drawing animated kelp.
- Updating background effects.

### CoralPlanimeterGame

The main game controller manages:
- Game initialization.
- Level selection and progression.
- Player movement.
- Grid construction.
- Obstacle interactions.
- Territory capture.
- Scoring and lives.
- Game states and user interface.
- Saving and loading progress.

## 4. Game Rendering

The game uses the HTML5 Canvas API.

The main game canvas is identified as `game-canvas`, while `bg-canvas` renders the animated background.

The JavaScript rendering loop uses `requestAnimationFrame()` to update and draw the game continuously.

## 5. Grid and Terrain System

The game uses four terrain types:

| Terrain | Description |
|---|---|
| WATER | Normal movement area |
| CORAL | Solid obstacle |
| UNSTABLE | Temporary coral shelf |
| COLLAPSED | Unavailable collapsed tile |

Unstable coral tiles use a two-second crumble duration.

## 6. Territory Calculation

The TerritoryEngine evaluates the player's movement trail.

It uses boundary detection and flood-fill processing to identify enclosed areas.

The captured area is compared with the target area before a successful capture is accepted.

## 7. Game Loop

The main animation loop performs the following operations:

1. Calculates elapsed time.
2. Updates game effects.
3. Updates moving hazards.
4. Renders the underwater environment.
5. Draws the coral grid.
6. Draws obstacles and barriers.
7. Displays the planimeter and active trail.
8. Updates the visual game state.

## 8. Progress Management

The game uses browser Local Storage with the key:

`coral_planimeter_save_v1`

It stores player progress and game settings so that progress can be restored when the game is opened again.

## 9. Audio Architecture

The SoundEngine uses the Web Audio API to generate sound effects and ambient audio.

It supports movement, undo, territory capture, invalid actions, warnings, collisions, level completion and final victory sounds.

## 10. Browser Compatibility

The game is designed for modern web browsers that support:

- HTML5 Canvas
- JavaScript
- CSS3
- Web Audio API
- Local Storage
- requestAnimationFrame()

## 11. Conclusion

The technical architecture combines canvas rendering, grid-based movement, territory evaluation, animated environmental effects and browser-based progress storage to deliver the Coral Planimeter puzzle experience.

## Application Architecture

The application is organized into separate
components for better maintainability.

- HTML provides the application structure.
- CSS manages the visual presentation.
- JavaScript handles application interactions.
- Assets contain supporting visual resources.

This structure helps keep the project organized.

## Code Maintainability

The project follows an organized code structure.

- Keep code readable and consistent.
- Use meaningful variable and function names.
- Organize related functionality together.
- Review code changes before committing.
- Maintain clear technical documentation.

## Project Structure and Organization

The project uses an organized structure to
keep its source files easy to understand.

Related resources and documentation are
maintained separately for easier updates
and future maintenance.