# Portfolio

## Current portfolio
- [x] Build Carlos's warm editorial and personal portfolio.
- [x] Include project details, résumé, experience, and personal interests.
- [x] Verify desktop and mobile navigation and project details.
- [x] Show May 2029 graduation and the confirmed public email.

## Career Mode — Phase 1: playable foundation
- [x] Inspect the existing portfolio and preserve it at `/`.
- [x] Add a separate `/career-mode` route with a cinematic main menu and Quick Portfolio access.
- [x] Build the foundational 3D campus with original destination layouts and licensed models.
- [x] Add an animated controllable character, camera-relative movement, collisions, camera controls, and reset.
- [x] Add persistent navigation, a minimap, destination panels, touch controls, and reduced-motion support.
- [x] Add verified achievement content and locked future trophies without inventing accomplishments.
- [x] Test simulation rules, routing, desktop rendering, and mobile controls.
- [x] Replace the robot with an animated soccer player personalized to Carlos, wearing number 17.

## Planned phases
- Phase 2: detailed football complex and interactive project/career destinations.
- Phase 3: configurable My Roots chapters for Cuba, Miami, and Gainesville.
- Phase 4: football physics, environmental storytelling, Easter eggs, and sound.
- Phase 5: broader optimization, accessibility, and recruiter-experience hardening.

## Phase 1 architecture
- TanStack route and accessible DOM interface: menus, navigation, project details, minimap, and Quick Portfolio.
- React Three Fiber scene: one persistent canvas, reusable models, lighting, campus geometry, and destination markers.
- Plain TypeScript simulation: movement, collision resolution, destination proximity, and testable rules.
- Zustand: only interface state such as menu, selected destination, and reset requests; per-frame motion stays outside React.
- One frame stepper: input → simulation → character → camera → proximity, followed by rendering.
- Local CC0 assets: animated character and architecture hosted through Lovable asset pointers, with license credits.
