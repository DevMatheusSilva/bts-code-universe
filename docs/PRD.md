# BTS Code Universe
## Product Requirements Document & Implementation Specification

**Project type:** Personalized gamified coding education platform  
**Product inspiration:** LeetCode + Duolingo + BTS fandom  
**Primary language:** Portuguese (Brazil)  
**Initial programming language for exercises:** Python 3  
**Target:** A single learner, with architecture prepared for future expansion  
**Challenge bank:** 100 original problems  
**Primary objective:** Teach Data Structures and Algorithms through practical coding exercises, contextual storytelling, feedback, and gamification.

---

# 1. Product Vision

Build a fully functional, personalized coding education platform inspired by BTS.

The platform must offer a LeetCode-like experience, allowing the learner to browse programming challenges, understand problem statements, write code in an integrated editor, execute solutions against test cases, receive feedback, and track learning progress.

The defining characteristic is that all 100 programming challenges take place in absurd, humorous, creative scenarios involving BTS members.

The product should not feel like a generic coding platform with purple colors and BTS images added afterward. BTS references must be integrated into the actual learning experience, problem descriptions, rewards, music experience, achievements, and visual identity.

The experience should communicate three things:

1. Learning algorithms can be fun.
2. Progress is personal and does not need to be rushed.
3. Every completed challenge is an achievement worth celebrating.

## 1.1 Product principles

- Functionality over decorative mockups.
- Real code execution, never simulated execution results.
- Real test cases, including hidden tests.
- Pedagogical progression from basic programming to advanced algorithms.
- Every challenge must have a coherent BTS-related narrative.
- The interface must be responsive and accessible.
- Progress must persist between sessions.
- No external API credentials may be exposed in frontend code.
- The platform must work even when optional third-party integrations are unavailable.

## 1.2 Product personality

The platform should feel:

- Playful and humorous.
- Warm and encouraging.
- Visually polished.
- Purple, dreamy, and music-inspired.
- Friendly to someone who may be beginning their programming journey.
- Free of unnecessary competitive pressure.

Avoid aggressive competitive leaderboards, countdowns, punitive streak systems, or messages that make the learner feel guilty for not studying.

---

# 2. Target Audience and Learning Assumptions

The platform is initially intended for one learner.

The learner's programming experience has not yet been established. Therefore:

- Start with beginner-friendly explanations.
- Explain programming terminology when it first appears.
- Include progressively more challenging problems.
- Provide optional hints.
- Never require the learner to know an algorithm that has not been introduced.
- Allow the learner to revisit previously completed problems.
- Do not lock educational explanations behind challenge completion.

The initial experience should use Python 3 because its syntax is approachable and it allows the learner to focus on algorithmic thinking instead of language complexity.

The architecture should make adding JavaScript, Java, and other languages possible later.

---

# 3. Main Navigation and Information Architecture

The application must contain the following main areas:

1. Dashboard
2. Learning Arena
3. Learning Path
4. BTS Music Room
5. Achievements / Hall of Fame
6. Profile and Settings

Suggested navigation:

- Home
- Learn
- Challenges
- Music Room
- Achievements

On desktop, use a persistent sidebar. On mobile, use a compact navigation menu or bottom navigation.

Every page must have a consistent visual identity.

---

# 4. Visual Identity and Design System

## 4.1 Art direction

Use a polished BTS-inspired purple aesthetic.

Suggested palette:

| Purpose | Color |
|---|---|
| Primary | #8B5CF6 |
| Secondary | #A78BFA |
| Accent | #D8B4FE |
| Background | #100D1C |
| Surface | #1B1630 |
| Elevated Surface | #261E3D |
| Primary Text | #F8F5FF |
| Secondary Text | #B7AEC9 |
| Success | #86D7B0 |
| Error | #F28A9B |
| Warning | #F4CE8A |

These are starting tokens, not mandatory fixed values. Adjust them to produce a cohesive design.

## 4.2 Visual language

Use:

- Dark purple backgrounds.
- Lavender gradients.
- Subtle stars and particles.
- Soft glows.
- Rounded cards.
- Delicate borders.
- Album-inspired visual accents.
- Smooth transitions.
- Subtle animated decorations.
- Custom illustrations and character-inspired elements.

Avoid excessive gradients, neon effects, visual clutter, and overly childish design.

The interface should resemble a polished modern music/fandom application rather than a children's game.

## 4.3 Typography

Use a combination of:

- A distinctive display font for headings.
- A clean sans-serif font for body text.
- A monospace font for code.

Ensure readability and appropriate contrast.

## 4.4 Responsive design

The desktop experience is the primary target, particularly the coding workspace.

However, the following must also work on mobile:

- Dashboard.
- Learning Path.
- Challenge descriptions.
- Music Room.
- Achievements.
- Progress visualization.

The code editor can use a simplified responsive layout on smaller screens.

---

# 5. Dashboard

The dashboard is the learner's home.

It should provide a welcoming overview of their progress.

## 5.1 Components

### Welcome section

Display a personalized greeting and a short motivational message.

Example:

"Welcome back, ARMY! Ready for another challenge?"

### Progress overview

Display:

- Total challenges: 100.
- Completed challenges.
- Challenges currently in progress.
- Current learning level.
- Overall completion percentage.
- Total successful submissions.
- Current learning streak, if implemented.
- Recently completed challenges.

### Continue learning

A prominent card showing the next recommended challenge.

Include:

- Challenge title.
- Difficulty.
- Main topic.
- Level.
- A short description.
- Continue button.

### Learning progress

Show completion progress for each of the five learning levels.

### Recent achievements

Show the latest unlocked achievements.

### Daily encouragement

Display random encouraging messages inspired by BTS.

Examples:

- "One step at a time. You've got this!"
- "Even the hardest algorithms become easier with practice."
- "JK believes in your debugging skills!"

Do not imply that these messages are authentic statements made by BTS members.

---

# 6. Learning Arena — Main Coding Workspace

This is the most important feature of the platform.

It must provide a genuine LeetCode-like experience.

## 6.1 Workspace layout

On desktop, use a two-column or resizable split layout.

**Left panel: Problem description**

- Challenge title.
- Difficulty badge.
- Topic tags.
- Learning level.
- Problem statement.
- Input/output explanation.
- Constraints.
- Examples.
- Hints.
- Learning objectives.

**Right panel: Coding workspace**

- Language selector.
- Monaco Editor.
- Run button.
- Submit button.
- Reset code button.
- Test results panel.
- Submission status.

The panels should be independently scrollable where appropriate.

## 6.2 Problem description

Every problem must contain:

1. A creative title.
2. A BTS-themed narrative.
3. A clear technical problem.
4. Input description.
5. Output description.
6. Constraints.
7. At least two examples.
8. Expected output for each example.
9. Explanation of the examples.
10. Relevant algorithmic concepts.
11. Learning objectives.
12. Optional hints.
13. A post-solution explanation.

The narrative must never compromise the clarity of the programming problem.

Separate the fictional story from the formal specification.

## 6.3 Code editor

Use Monaco Editor, the browser-based editor from Microsoft VS Code.

Requirements:

- Syntax highlighting.
- Line numbers.
- Automatic indentation.
- Code completion where supported.
- Dark theme.
- Python syntax support.
- Keyboard shortcuts.
- Editable starter code.
- Preserve the learner's current code when switching between challenges if practical.
- Save code drafts locally or persist them in the backend.
- Allow the learner to reset to the original starter code.

The editor must not display a fake execution environment.

## 6.4 Programming language support

Initial release:

- Python 3.

Future-ready architecture:

- JavaScript.
- Java.
- C++.
- Other languages supported by the execution provider.

Language selection should only display languages that are actually supported and configured.

## 6.5 Run versus Submit

These actions must have different purposes.

**Run:**

- Execute the solution against visible sample tests.
- Display each sample's result.
- Show stdout and stderr when useful.
- Show runtime and memory when available.
- Do not mark the challenge as completed solely because visible examples pass.

**Submit:**

- Execute the solution against all test cases.
- Include hidden test cases.
- Evaluate correctness.
- Return an overall result.
- Mark the challenge completed only if all required tests pass.

Possible statuses:

- Accepted.
- Wrong Answer.
- Runtime Error.
- Time Limit Exceeded.
- Compilation Error.
- Internal Error.

Do not expose hidden inputs, hidden expected outputs, or reference solutions through the public API.

## 6.6 Test results

Display:

- Number of passed tests.
- Number of failed tests.
- Execution status.
- Runtime.
- Memory usage, if available.
- Relevant error output.
- Helpful feedback.

Example:

"12 / 15 test cases passed. You're getting closer!"

For incorrect solutions, do not reveal the answer immediately.

Offer hints or suggestions that help the learner reason about the problem.

## 6.7 Hints

Every problem should have progressive hints.

Recommended structure:

- Hint 1: General direction.
- Hint 2: Relevant data structure or algorithm.
- Hint 3: More explicit approach.
- Solution explanation: Available separately.

Hints should not automatically reveal the complete implementation.

Track which hints have been viewed, if practical.

## 6.8 Post-acceptance experience

When all tests pass:

1. Persist the successful submission.
2. Mark the challenge as completed.
3. Update overall progress.
4. Unlock any applicable achievements.
5. Show the Jungkook celebration experience.
6. Display an explanation of the algorithm.
7. Explain time and space complexity.
8. Recommend the next challenge.

A previously completed challenge can be solved again without losing its completion status.

---

# 7. Jungkook Celebration System

This is one of the defining features of the project.

Whenever the learner successfully solves a challenge for the first time, trigger a special celebration.

## 7.1 Visual experience

Show a modal or overlay containing:

- A Jungkook-inspired celebratory visual.
- Confetti or subtle particles.
- A success animation.
- A congratulatory message.
- The challenge title.
- Progress toward the next milestone.
- A button to continue.

The visual should use properly licensed assets, user-provided assets, or original fan-made illustrations.

Do not scrape copyrighted photographs or imply that the real person is personally communicating with the learner.

Make it clear that the experience is an unofficial fan-made project.

## 7.2 Celebration messages

Create a pool of randomized messages.

Examples:

- "JK is proud of you!"
- "You did it, ARMY!"
- "Another challenge conquered!"
- "Your hard work is paying off!"
- "Even Jungkook would be impressed by this debugging!"
- "Keep going! You're getting stronger!"

Messages may be associated with milestones.

Suggested milestones:

- First accepted challenge.
- 5 challenges completed.
- 10 challenges completed.
- 25 challenges completed.
- First Medium challenge.
- First Hard challenge.
- All challenges in a learning level completed.
- All 100 challenges completed.

## 7.3 Celebration frequency

Avoid showing the full celebration every time a previously completed problem is submitted again.

The major celebration should occur on the first successful completion.

Smaller positive feedback can appear on subsequent successful submissions.

---

# 8. Learning Path and Curriculum

The platform must contain exactly 100 challenges, distributed across five progressive learning levels.

The five levels are inspired by BTS eras.

## Level 1 — Debut Era

**20 challenges**

Difficulty: Beginner.

Learning objectives:

- Understand basic programming logic.
- Work with arrays and strings.
- Use loops and conditionals.
- Understand dictionaries/hash maps.
- Introduce sorting.
- Learn basic two-pointer techniques.

Topics:

- Arrays.
- Strings.
- Hash Maps.
- Loops.
- Sorting.
- Two Pointers.
- Basic complexity analysis.

## Level 2 — HYYH Era

**25 challenges**

Difficulty: Easy to Intermediate.

Learning objectives:

- Understand common data structures.
- Work with sequential collections.
- Understand recursive thinking.
- Learn efficient searching.
- Implement common operations on linked structures.

Topics:

- Linked Lists.
- Stacks.
- Queues.
- Binary Search.
- Recursion.
- Basic tree concepts.
- Complexity analysis.

## Level 3 — Love Yourself Era

**25 challenges**

Difficulty: Intermediate.

Learning objectives:

- Understand hierarchical data structures.
- Traverse trees and graphs.
- Recognize graph relationships.
- Implement common search strategies.
- Understand heaps and priority queues.

Topics:

- Binary Trees.
- Binary Search Trees.
- Heaps.
- Graphs.
- BFS.
- DFS.
- Tree Traversal.

## Level 4 — Map of the Soul Era

**20 challenges**

Difficulty: Intermediate to Advanced.

Learning objectives:

- Solve optimization problems.
- Understand greedy reasoning.
- Learn dynamic programming.
- Explore search spaces.
- Combine data structures and algorithms.

Topics:

- Dynamic Programming.
- Greedy Algorithms.
- Backtracking.
- Sliding Window.
- Advanced Graph Algorithms.
- Topological Sorting.
- Shortest Paths.

## Level 5 — BTS Legend

**10 challenges**

Difficulty: Advanced.

Learning objectives:

- Solve complex problems.
- Combine previously learned concepts.
- Understand algorithmic trade-offs.
- Apply advanced optimization techniques.

Topics:

- Advanced Dynamic Programming.
- Graph Optimization.
- Combinatorial Problems.
- Advanced Backtracking.
- Mixed Algorithms.

## 8.1 Unlocking progression

The learner should be able to browse all levels.

However, progression should recommend a natural learning sequence.

Suggested rules:

- All challenges are visible.
- The next challenge is highlighted.
- Completing a level marks it as completed.
- The learner can revisit previous levels.
- Do not make a missed challenge permanently block all learning.
- Advanced problems can display a recommended prerequisite warning.

## 8.2 Difficulty

Use three difficulty labels:

- Easy.
- Medium.
- Hard.

The difficulty should reflect actual algorithmic complexity, not the complexity of the fictional story.

---

# 9. Complete Challenge Bank — 100 Problems

Create 100 original programming challenges.

All problem statements must have BTS-related narratives involving the seven members.

The situations should be funny, exaggerated, creative, and sometimes completely absurd.

The following is the initial challenge catalog. Titles and themes can be refined, but preserve the intended count, curriculum coverage, and progressive structure.

## Level 1 — Debut Era (20)

1. Jungkook's Banana Milk Inventory — Hash Maps.
2. J-Hope's Photocard Collection — Arrays and Sets.
3. Jin's Worldwide Handsome Mirror — Strings.
4. RM's Missing Books — Arrays and Searching.
5. Jimin's Dance Practice Counter — Loops.
6. V's Mysterious Playlist — Strings.
7. Suga's Sleeping Schedule — Sorting.
8. Seven Members, Seven Snacks — Arrays.
9. Jungkook's Gym Schedule — Frequency Counting.
10. Jin's Emergency Ramen Recipe — Arrays.
11. J-Hope's Duplicate Dance Moves — Hash Sets.
12. RM's Alphabetical Library — Sorting.
13. V's Secret Message — String Manipulation.
14. Jimin's Concert Ticket Counter — Hash Maps.
15. Suga's Studio Playlist — Two Pointers.
16. Jungkook's Protein Collection — Arrays.
17. Jin's Worldwide Handsome Fan Count — Frequency Maps.
18. The Seven Members' Height Comparison — Sorting.
19. J-Hope's Dance Step Pairing — Two Pointers.
20. BTS Dorm Inventory Crisis — Arrays and Hash Maps.

## Level 2 — HYYH Era (25)

21. Jin's Infinite Ramen Queue — Queues.
22. Jungkook's Workout Undo Button — Stacks.
23. RM's Endless Book Stack — Stacks.
24. V's Playlist Reversal — Linked Lists.
25. Jimin's Dance Line — Linked Lists.
26. Suga's Studio Task Scheduler — Queues.
27. J-Hope's Dance Floor Line — Queues.
28. Jungkook's Missing Photocard — Binary Search.
29. Jin's Perfect Ramen Timer — Binary Search.
30. RM's Library Search Engine — Binary Search.
31. The Never-Ending BTS Playlist — Linked Lists.
32. Seven Members Entering an Elevator — Queue Simulation.
33. Suga's Undoable Music Production — Stack Operations.
34. Jimin's Dance Routine Recursion — Recursion.
35. Jungkook's Infinite Push-Up Challenge — Recursion.
36. RM's Recursive Book Organization — Recursion.
37. Jin's Nested Ramen Bowls — Recursion.
38. V's Reversed Photo Collection — Linked Lists.
39. The Dorm's Emergency Exit Line — Queue.
40. J-Hope's Balanced Dance Brackets — Stack.
41. BTS Concert Ticket Search — Binary Search.
42. The Seven Members' Shared Playlist — Linked List Operations.
43. Jungkook's Infinite Snack Boxes — Recursion.
44. Jin's Restaurant Waiting List — Queue.
45. RM's Recursive Library Index — Recursion and Binary Search.

## Level 3 — Love Yourself Era (25)

46. RM's Library of Infinite Trees — Binary Trees.
47. Jungkook's Photocard Family Tree — Tree Traversal.
48. Jin's Ramen Decision Tree — Binary Search Trees.
49. V's Dreamy Music Network — Graphs.
50. J-Hope's Dance Studio Connections — Graph Traversal.
51. Suga's Producer Network — DFS.
52. Jimin's Concert Route — BFS.
53. BTS Dorm Room Hierarchy — Tree Traversal.
54. Jungkook's Balanced Photocard Collection — BST.
55. RM's Book Recommendation Tree — Trees.
56. Jin's Restaurant Priority Queue — Heaps.
57. Seven Members and Their Social Connections — Graphs.
58. V's Dream Portal Network — BFS.
59. J-Hope's Dance Battle Tournament — Trees.
60. Suga's Music Production Priority List — Heaps.
61. BTS World Tour Connections — Graphs.
62. Jimin's Shortest Path to the Stage — BFS.
63. RM's Knowledge Tree — DFS.
64. Jungkook's Ranked Workout Challenges — Heaps.
65. Jin's Family Ramen Tree — BST.
66. The Seven Members' Secret Network — Graph Traversal.
67. V's Infinite Dream Maze — DFS.
68. BTS Concert Seating Hierarchy — Trees.
69. J-Hope's Dance Studio Navigation — Graphs.
70. Suga's Music Festival Connections — BFS and DFS.

## Level 4 — Map of the Soul Era (20)

71. Jungkook's Perfect Meal Plan — Dynamic Programming.
72. Jin's Infinite Ramen Combinations — Backtracking.
73. RM's Limited Book Budget — Greedy Algorithms.
74. J-Hope's Dance Routine Optimization — Dynamic Programming.
75. Suga's Studio Session Scheduling — Greedy Algorithms.
76. V's Dream Sequence — Dynamic Programming.
77. Jimin's Concert Sliding Window — Sliding Window.
78. BTS World Tour Budget Optimization — Greedy Algorithms.
79. Jungkook's Photocard Combination Search — Backtracking.
80. RM's Book Selection Problem — Dynamic Programming.
81. Jin's Restaurant Route Optimization — Shortest Paths.
82. J-Hope's Dance Festival Scheduling — Interval Scheduling.
83. Suga's Music Track Combinations — Backtracking.
84. V's Infinite Playlist Window — Sliding Window.
85. Seven Members, Limited Concert Slots — Dynamic Programming.
86. Jimin's Dream Maze with Obstacles — Graph Search.
87. Jungkook's Maximum Workout Streak — Dynamic Programming.
88. RM's Dependency-Based Book Organization — Topological Sorting.
89. Jin's Emergency Ramen Delivery — Shortest Paths.
90. BTS's Global Tour Scheduling — Graph Algorithms.

## Level 5 — BTS Legend (10)

91. Seven Members, One Impossible Tour — Advanced Graph Optimization.
92. Jungkook's Infinite Meal Combinations — Advanced Dynamic Programming.
93. RM's Multidimensional Library — Complex Graph Traversal.
94. Jin's Ultimate Ramen Optimization — Combinatorial Optimization.
95. Suga's Studio Production Pipeline — Topological Sorting and Scheduling.
96. V's Infinite Dream Dimensions — Advanced Graph Search.
97. J-Hope's Perfect Dance Festival — Advanced Backtracking.
98. Jimin's Concert Coverage Problem — Optimization and Greedy Algorithms.
99. BTS's Ultimate Dorm Resource Allocation — Dynamic Programming.
100. The Final BTS Universe Challenge — Mixed Advanced Algorithms.

## 9.1 Important challenge-writing requirements

The catalog above is not a substitute for actual problem specifications.

Claude Code must author all 100 complete challenges.

Each challenge must have:

- A unique ID.
- A unique title.
- A unique, coherent narrative.
- Difficulty.
- Primary topic.
- Secondary topics where appropriate.
- Learning level.
- Description.
- Input specification.
- Output specification.
- Constraints.
- At least two sample cases.
- Sample explanations.
- Progressive hints.
- Starter code.
- Hidden test cases.
- Reference solution.
- Complexity analysis.
- Post-solution educational explanation.

Every problem must be technically solvable.

Every problem must have a deterministic expected result for each test case.

Do not simply change the character names in generic LeetCode questions.

The BTS narrative must be meaningfully connected to the problem mechanics.

Avoid repeating the same underlying exercise with superficial changes.

## 9.2 Content quality

For each challenge, validate:

1. The statement is unambiguous.
2. The input and output formats are consistent.
3. Constraints are realistic.
4. Edge cases are covered.
5. The reference solution passes all tests.
6. The expected complexity is appropriate.
7. The difficulty is correctly assigned.
8. The required concepts were introduced earlier.
9. The narrative is original and entertaining.
10. The hidden tests are not exposed to the frontend.

---

# 10. BTS Music Room

The Music Room is a dedicated section of the platform.

It must allow the learner to discover BTS songs and listen to them without leaving the application.

## 10.1 Main features

- Search for BTS songs.
- Display search results.
- Display video thumbnails.
- Show title and channel.
- Embed YouTube videos.
- Play and pause videos.
- Show recently played songs.
- Maintain a favorites list.
- Display suggested BTS playlists.

## 10.2 Search behavior

The search should be focused on BTS.

Suggested searches:

- BTS official music videos.
- BTS live performances.
- BTS albums.
- BTS solo releases, if included in the product scope.
- BTS music videos.

The interface should provide a search input and clear results.

## 10.3 YouTube integration

Use the official YouTube Data API v3 for search when an API key is configured.

Relevant endpoint:

`GET https://www.googleapis.com/youtube/v3/search`

Recommended parameters:

- part=snippet
- type=video
- q=search term
- maxResults=10
- videoEmbeddable=true

Keep the API key on the backend.

Implement:

- Debouncing.
- Query validation.
- Result caching.
- Loading states.
- Empty states.
- Error handling.
- Quota-aware requests.

The YouTube search API has quota limits. Do not send a request on every keystroke.

If API credentials are unavailable, provide a functional fallback using a YouTube search URL, opening the search results in a new tab.

Do not invent video IDs or fabricate search results.

## 10.4 Embedded playback

Use the official YouTube IFrame Player API.

The player should:

- Load the selected video.
- Support playback controls.
- Handle loading errors.
- Handle unavailable or non-embeddable videos.
- Respect YouTube playback restrictions.
- Work responsively.

The music section must not download or redistribute copyrighted songs.

## 10.5 Music Room visual identity

Make the Music Room feel like a dedicated music experience.

Suggested elements:

- Purple album-inspired backgrounds.
- Featured song section.
- Search bar.
- Result cards.
- Embedded player.
- Recently played list.
- Favorite songs.

---

# 11. Achievements and Gamification

Create a collection of achievements to reward meaningful progress.

Suggested achievements:

| Achievement | Unlock condition |
|---|---|
| First Purple Note | Complete the first challenge |
| ARMY Beginner | Complete 5 challenges |
| Purple Heart | Complete 10 challenges |
| Algorithm Explorer | Complete 20 challenges |
| Data Structure Master | Complete 35 challenges |
| BTS Brainiac | Complete 50 challenges |
| Map of the Soul | Complete Level 4 |
| Golden Maknae | Complete 10 Easy challenges |
| Debugging Queen | Successfully correct a previously failed solution |
| Tree Whisperer | Complete all tree challenges |
| Graph Explorer | Complete 5 graph challenges |
| Dynamic Dreamer | Complete 5 DP challenges |
| Purple Legend | Complete all 100 challenges |

Achievement criteria should be configurable.

## 11.1 Progress model

Track:

- Completed challenges.
- First successful completion date.
- Submission history.
- Attempts.
- Hint usage.
- Achievements.
- Level progress.
- Favorite songs.
- Recently played songs.

A failed submission should never remove previously earned progress.

---

# 12. Technical Architecture

Use a modular architecture with clear separation between frontend, backend, persistence, and external services.

## 12.1 Suggested stack

### Frontend

- React.
- TypeScript.
- Vite.
- Tailwind CSS.
- Monaco Editor.
- React Router.
- TanStack Query or an equivalent data-fetching solution.
- A lightweight state management solution where necessary.
- Lucide icons.

### Backend

- NestJS.
- TypeScript.
- REST API.
- Prisma ORM.
- SQLite (a single file in the app's data folder).

### Code execution

- CPython 3.14 compiled to WebAssembly (WASI), run by the backend in a worker thread with time, memory and
  output limits, no network, and only a temporary folder visible to the learner's code.

### Music

- YouTube Data API v3.
- YouTube IFrame Player API.

### Distribution

- Desktop app built with Tauri 2 for Windows 11 (NSIS installer, per-user, no admin rights).
- The backend runs as a bundled sidecar (an embedded Node.js) on a random local port, protected by a per-launch
  token. No Docker and no database server.
- Environment-based configuration.

Use stable, compatible dependency versions at implementation time. Do not blindly install outdated package versions.

If the repository already contains an established stack, inspect it before changing anything. Reuse existing conventions where appropriate.

## 12.2 High-level architecture

Frontend responsibilities:

- Render the interface.
- Manage local editor state.
- Display challenges.
- Request code execution.
- Display results.
- Show progress.
- Manage the music player.

Backend responsibilities:

- Serve challenge metadata.
- Keep hidden tests private.
- Manage submissions.
- Run learner code in the isolated execution engine.
- Persist progress.
- Manage achievements.
- Integrate with YouTube search.
- Enforce validation and rate limits.

Database responsibilities:

- Store challenges.
- Store learning levels.
- Store user progress.
- Store submissions.
- Store achievements.
- Store music favorites and history.

External services:

- YouTube: song search and playback.

Code execution is local (Python WASI inside the backend), so the app works offline except for music search.

## 12.3 Suggested project structure

A monorepo is recommended.

```text
bts-code-universe/
├── apps/
│   ├── web/
│   │   ├── src/
│   │   │   ├── app/
│   │   │   ├── components/
│   │   │   ├── features/
│   │   │   │   ├── dashboard/
│   │   │   │   ├── challenges/
│   │   │   │   ├── editor/
│   │   │   │   ├── music/
│   │   │   │   ├── achievements/
│   │   │   │   └── progress/
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   ├── styles/
│   │   │   └── types/
│   │   └── ...
│   └── api/
│       ├── src/
│       │   ├── modules/
│       │   │   ├── challenges/
│       │   │   ├── submissions/
│       │   │   ├── execution/
│       │   │   ├── progress/
│       │   │   ├── achievements/
│       │   │   ├── music/
│       │   │   └── health/
│       │   ├── common/
│       │   ├── config/
│       │   └── main.ts
│       └── ...
├── packages/
│   ├── shared/
│   └── challenge-schemas/
├── prisma/
│   ├── schema.prisma
│   └── seed/
├── docs/
├── .env.example
└── README.md
```

This is a suggested structure, not a reason to force unnecessary complexity into the project.

---

# 13. Database Design

Use SQLite (one file in the app's data folder, migrated by the backend at startup).

Suggested entities:

## User

Initially one learner is sufficient.

Fields:

- id
- displayName
- createdAt
- updatedAt

Authentication can be introduced if deployment requires multiple independent users or remote access.

Do not build an elaborate authentication system for a private local prototype.

## LearningLevel

Fields:

- id
- slug
- name
- description
- order
- totalChallenges

## Challenge

Fields:

- id
- slug
- title
- description
- difficulty
- primaryTopic
- secondaryTopics
- learningLevelId
- order
- inputDescription
- outputDescription
- constraints
- examples
- hints
- starterCode
- referenceSolution
- solutionExplanation
- timeComplexity
- spaceComplexity
- supportedLanguages
- createdAt
- updatedAt

Use structured types and validation rather than storing everything as unstructured text.

## TestCase

Fields:

- id
- challengeId
- input
- expectedOutput
- isHidden
- order

Hidden test cases must only be accessible to the backend execution layer.

## Submission

Fields:

- id
- userId
- challengeId
- language
- sourceCode
- status
- passedTests
- totalTests
- executionTime
- memoryUsage
- createdAt

Do not expose internal execution details unnecessarily.

## UserChallengeProgress

Fields:

- id
- userId
- challengeId
- status
- attempts
- completedAt
- firstAcceptedSubmissionId
- lastAttemptAt

## Achievement

Fields:

- id
- slug
- name
- description
- icon
- criteria
- order

## UserAchievement

Fields:

- id
- userId
- achievementId
- unlockedAt

## MusicFavorite

Fields:

- id
- userId
- youtubeVideoId
- title
- thumbnailUrl
- channelTitle
- createdAt

## MusicHistory

Fields:

- id
- userId
- youtubeVideoId
- title
- playedAt

Avoid storing data that can be retrieved again when unnecessary.

Use migrations and seed scripts.

---

# 14. Code Execution and Evaluation

This is a critical component.

Never execute arbitrary user-submitted code directly inside the NestJS process or the frontend.

Use a properly isolated execution environment. The implementation uses CPython compiled to WebAssembly (WASI),
one worker thread per execution, with no network and only a temporary folder visible.

## 14.1 Execution flow

1. The frontend sends the challenge ID, source code, and selected language.
2. The backend validates the request.
3. The backend retrieves the challenge and its private test cases.
4. The backend generates an execution harness.
5. The backend runs the program in the Python WASI engine.
6. The engine enforces the time, memory and output limits.
7. The backend collects the result.
8. The backend evaluates the test outcomes.
9. The backend persists the submission.
10. The frontend receives a safe, normalized result.

## 14.2 Function-based problem interface

Prefer LeetCode-like function signatures instead of requiring learners to manually parse stdin for every exercise.

Example:

```python
def solution(numbers: list[int], target: int) -> list[int]:
    # Write your solution here
    pass
```

The platform should generate the execution wrapper.

The wrapper should:

- Load a test case.
- Call the learner's function with the appropriate arguments.
- Capture the result.
- Compare it with the expected output.
- Return structured results.

Use a consistent contract across all challenges.

For example, each challenge should define:

- Function name.
- Parameters.
- Return type.
- Input serialization format.
- Expected output serialization format.

Do not require the learner to write the test runner.

## 14.3 Hidden tests

Hidden tests must never be included in:

- Frontend challenge responses.
- Public challenge JSON.
- Client-side bundles.
- Public source maps.
- Browser local storage.
- Publicly accessible static files.

Keep hidden tests in the backend/database.

The backend should only return aggregated hidden-test results.

Desktop exception: an offline app must carry its hidden tests and reference solutions, so they ship inside the
installation (database and content bundle). They stay out of the interface and of API responses, but anyone who
opens the installation folder can read them. This is an accepted trade-off of the offline design.

## 14.4 Execution engine (Python WASI)

The backend runs CPython 3.14 (WASI build, pinned version and SHA-256) with Node's built-in WASI support, one
worker thread per execution.

Configure:

- Per-test time limits (the harness reports progress, so a slow test is cut and earlier results are kept).
- A total wall-time limit per execution.
- Memory limits (the WebAssembly memory maximum).
- Output limits.
- A read-only standard library and a per-execution temporary folder.
- Submission size limits.

Node's WASI is not a strong security boundary. It is acceptable here because the learner runs her own code on
her own machine; if the app ever runs other people's code, move execution to a separate unprivileged process
with a hardened runtime.

Do not trust values submitted by the frontend for execution constraints.

The backend must own execution configuration.

## 14.5 Security

Implement:

- Server-side input validation.
- Rate limiting.
- Submission throttling.
- Request size limits.
- Execution timeouts.
- Error sanitization.
- Secrets stored in environment variables.
- CORS configuration.
- No direct database access from the browser.
- No execution of user code in the application server.

Treat all submitted code as untrusted.

---

# 15. API Design

Suggested REST endpoints.

## Challenges

- GET /api/challenges
- GET /api/challenges/:slug
- GET /api/levels
- GET /api/levels/:slug/challenges

Public challenge responses must exclude hidden test cases and reference solutions.

## Submissions

- POST /api/submissions/run
- POST /api/submissions/submit
- GET /api/submissions/:id
- GET /api/challenges/:id/submissions

The API must normalize external execution-provider statuses.

## Progress

- GET /api/progress
- GET /api/progress/challenges
- GET /api/progress/levels
- GET /api/progress/recent

## Achievements

- GET /api/achievements
- GET /api/achievements/unlocked

## Music

- GET /api/music/search?q=
- POST /api/music/favorites
- DELETE /api/music/favorites/:videoId
- GET /api/music/favorites
- POST /api/music/history
- GET /api/music/history

## Health

- GET /api/health

Include proper DTOs, validation, consistent error responses, and API documentation.

---

# 16. Persistence and Offline Resilience

The application must preserve the learner's progress.

Persist:

- Completed challenges.
- Attempts.
- Submission history.
- Code drafts.
- Achievements.
- Music favorites.
- Recently played songs.

If the learner refreshes the browser, completed progress must remain intact.

The editor should restore the last saved draft for a challenge.

If an external service is temporarily unavailable:

- Display a clear message.
- Preserve the learner's code.
- Allow retrying.
- Do not mark a challenge as failed because of a provider outage.

---

# 17. Testing Strategy

Testing is mandatory.

## Frontend

Test:

- Navigation.
- Dashboard rendering.
- Challenge listing and filtering.
- Challenge description rendering.
- Editor interactions.
- Run and submit actions.
- Result rendering.
- Celebration modal.
- Progress updates.
- Music search.
- Player states.
- Responsive layout.

## Backend

Test:

- Challenge retrieval.
- Hidden test protection.
- Submission validation.
- Execution engine and its limits.
- Execution status mapping.
- Progress persistence.
- Achievement unlocking.
- Music search integration.
- API error handling.
- Rate limiting.

## Challenge content

Create automated validation for all 100 challenges.

Validate:

- Exactly 100 unique challenge IDs.
- Five learning levels with the specified distribution.
- Unique slugs.
- Valid difficulty labels.
- Valid topic references.
- Required content fields.
- At least two sample tests per challenge.
- At least one hidden test per challenge.
- Valid starter code.
- Valid reference solutions.
- Correct expected outputs.
- No missing learning objectives.
- No duplicate or near-duplicate problem mechanics.

Run reference solutions against all test cases.

A challenge must not be published if its reference solution fails.

## End-to-end acceptance tests

At minimum, automate the following user journey:

1. Open the application.
2. View the dashboard.
3. Open the Learning Path.
4. Select a challenge.
5. Read its description.
6. Edit the starter code.
7. Run sample tests.
8. Submit a correct solution.
9. Receive an Accepted result.
10. See Jungkook's celebration.
11. Verify that progress was updated.
12. Refresh the page.
13. Verify that progress remains.
14. Open Music Room.
15. Search for a BTS song.
16. Select a result.
17. Verify that the embedded player loads or an appropriate fallback appears.

External services should be mocked in automated tests where appropriate.

---

# 18. Implementation Phases

Implement incrementally. Do not try to build every feature in one unvalidated step.

## Phase 0 — Repository Inspection and Planning

- Inspect the existing repository.
- Identify current technologies.
- Identify existing conventions.
- Check package manager and runtime versions.
- Check whether Docker is already configured.
- Identify existing tests and development scripts.
- Produce a concise implementation plan.
- Identify architectural risks and missing configuration.

Do not overwrite existing work.

Do not assume the repository is empty.

## Phase 1 — Application Foundation

Implement:

- Project structure.
- Frontend setup.
- Backend setup.
- Database connection.
- Environment configuration.
- Basic routing.
- Design system.
- Health endpoint.

At the end, the application must start locally.

## Phase 2 — Core Learning Experience

Implement:

- Dashboard.
- Learning Path.
- Challenge listing.
- Challenge details.
- Monaco Editor.
- Python starter code.
- Sample test execution.
- Submission workflow.
- Results panel.

At this point, at least one complete challenge must be functional end to end.

## Phase 3 — Execution and Evaluation

Implement:

- Execution engine.
- Execution harness.
- Hidden tests.
- Result normalization.
- Submission history.
- Progress persistence.
- Error handling.
- Security limits.

Test with correct and incorrect solutions.

## Phase 4 — BTS Experience

Implement:

- BTS-inspired visual identity.
- Celebration system.
- Jungkook congratulatory visual.
- Randomized messages.
- Achievements.
- Progress animations.
- Themed illustrations.

## Phase 5 — Music Room

Implement:

- Search interface.
- YouTube API integration.
- Embedded player.
- Search fallback.
- Favorites.
- Recently played songs.
- Loading and error states.

## Phase 6 — Full Challenge Bank

Author, validate, and seed all 100 challenges.

Do not generate superficial placeholders.

Every challenge must have a working reference solution and valid test suite.

## Phase 7 — Quality and Delivery

- Run all unit tests.
- Run integration tests.
- Run end-to-end tests.
- Validate all 100 challenges.
- Check responsive layouts.
- Verify security boundaries.
- Verify database persistence.
- Verify external service fallback.
- Document environment variables.
- Document local startup.
- Document deployment.
- Produce a final implementation report.

---

# 19. Environment Variables

Create `.env.example`.

Suggested variables:

```env
NODE_ENV=development

DATABASE_URL=file:../../.data/bts.db

YOUTUBE_API_KEY=

FRONTEND_URL=http://localhost:5173
API_PORT=3000
```

Use the actual configuration requirements of the chosen provider.

Never commit real API keys or credentials.

The application should still start without YouTube credentials, using the fallback search behavior.

The desktop app sets its own variables (port, database path, token) when it starts the backend.

---

# 20. Non-Functional Requirements

## Performance

- Avoid unnecessary frontend rerenders.
- Cache challenge metadata appropriately.
- Debounce search requests.
- Avoid blocking the UI during code execution.
- Use asynchronous submission polling.
- Lazy-load heavy components where practical.

## Reliability

- Preserve editor drafts.
- Handle external provider failures.
- Use clear loading and error states.
- Prevent duplicate completion events.
- Make progress updates idempotent.

## Accessibility

- Keyboard-accessible navigation.
- Visible focus states.
- Appropriate contrast.
- Semantic HTML.
- Accessible modal behavior.
- Descriptive button labels.
- Respect reduced-motion preferences.

## Maintainability

- Clear module boundaries.
- Typed API contracts.
- Consistent naming.
- Small, cohesive components.
- Separation of business logic from UI.
- Reusable challenge schemas.
- Automated tests.
- Documented configuration.

---

# 21. Definition of Done

The project is considered complete only when all of the following are true:

### Product

- [ ] All main pages exist.
- [ ] Dashboard displays real progress.
- [ ] Learning Path contains five levels.
- [ ] Exactly 100 challenges exist.
- [ ] All 100 challenges have complete statements.
- [ ] All 100 challenges have working reference solutions.
- [ ] All 100 challenges have valid test suites.
- [ ] Every challenge has a BTS-themed narrative.
- [ ] The Music Room is functional.
- [ ] Jungkook celebration appears after first successful completion.
- [ ] Achievements unlock correctly.

### Technical

- [ ] Monaco Editor works.
- [ ] Python execution works.
- [ ] Hidden tests remain private.
- [ ] Correct and incorrect submissions are distinguished.
- [ ] Progress survives browser refreshes.
- [ ] Code drafts are preserved.
- [ ] Backend validation is implemented.
- [ ] Execution is sandboxed.
- [ ] External service failures are handled.
- [ ] Environment configuration is documented.
- [ ] The Windows installer builds and the installed app runs offline.

### Quality

- [ ] Unit tests pass.
- [ ] Integration tests pass.
- [ ] Critical end-to-end tests pass.
- [ ] Challenge content validation passes.
- [ ] Responsive design is verified.
- [ ] No major placeholder functionality remains.
- [ ] README contains complete startup instructions.

---

# 22. Final Product Experience

The final experience should feel like a personal BTS-themed learning universe.

A learner opens the platform, sees her progress, chooses a challenge, encounters a ridiculous story involving one or more BTS members, thinks through the algorithm, writes Python code, runs tests, learns from mistakes, and finally receives a celebratory Jungkook appearance when she succeeds.

She can then listen to BTS songs in the Music Room, explore achievements, and return whenever she wants.

The platform should encourage learning through curiosity, humor, and small victories.

The ultimate goal is not to create another competitive coding platform.

It is to create a thoughtful, entertaining, functional, and memorable gift that helps someone develop programming skills at her own pace.