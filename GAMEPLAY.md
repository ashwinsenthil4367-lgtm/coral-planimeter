# 🪸 Coral Planimeter – Gameplay Documentation

## 1. Game Objective

Coral Planimeter is a territory-capturing puzzle game. The player's objective is to guide a twin-wheel planimeter across a coral reef grid and capture an exact target area by tracing a closed boundary.

## 2. Main Gameplay Mechanics

### Twin-Wheel Planimeter
- Lead Wheel: Cyan-colored movement wheel.
- Anchor Wheel: Violet-colored supporting wheel.
- Both wheels form the planimeter movement system.

### Territory Tracing
- Move across the reef grid.
- Create a closed boundary.
- Calculate the enclosed grid area.
- Confirm the capture when the required target is reached.

### Obstacles
- Coral tiles block movement.
- Moving tide barriers create additional challenges.
- Unstable coral tiles collapse after two seconds.
- Collapsed tiles become unavailable for movement.

## 3. Level Progression

| Level | Name | Grid | Target Area | Time |
|---|---|---|---|---|
| 1 | Coral Beginnings | 8 × 8 | 8 cells | Untimed |
| 2 | Tidal Challenge | 10 × 10 | 15 cells | 120 sec |
| 3 | Crumbling Reef | 12 × 12 | 24 cells | 150 sec |
| 4 | The Final Atoll | 14 × 14 | 35 cells | 180 sec |

## 4. Player Controls

| Key | Function |
|---|---|
| Arrow Up | Move Up |
| Arrow Down | Move Down |
| Arrow Left | Move Left |
| Arrow Right | Move Right |
| W | Move Up |
| S | Move Down |
| A | Move Left |
| D | Move Right |
| Spacebar | Confirm Territory Capture |
| C | Clear Active Trace |
| R | Restart Current Level |
| ESC | Pause or Resume |

Additional controls include mouse-based grid movement and an on-screen directional pad.

## 5. Scoring System

The game tracks:
- Current score
- Captured territory
- Target area
- Remaining time
- Remaining lives
- Level completion score
- Cumulative score

Time bonuses and remaining lives contribute to the scoring system.

## 6. Game Rules

1. Start the selected level.
2. Move the planimeter across available grid cells.
3. Avoid coral obstacles and moving barriers.
4. Complete a valid closed territory boundary.
5. Ensure the captured area matches the target.
6. Confirm the territory capture.
7. Complete the level to unlock the next challenge.

## 7. Game States

- Main Menu
- Level Selection
- Instructions
- Active Gameplay
- Paused
- Level Completed
- Game Over
- Final Victory

## 8. Progress Saving

The game uses browser Local Storage to save player progress, completed levels, best scores and sound preferences.

## 9. Winning Condition

Complete all four levels by successfully capturing their required target areas.

**Explore the Reef. Trace the Territory. Master the Planimeter! 🪸**

## Application Usage

The application provides an interactive environment
for performing planimeter measurements.

Users can follow the measurement workflow,
interact with the interface, and review
the calculated area results.

The interface is designed to make
area measurement straightforward.

## Measurement Result Presentation

The application presents measurement results
in a clear and organized format.

Users can review the calculated area and
understand the measurement output through
the application interface.