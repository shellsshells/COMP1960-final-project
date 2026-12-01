# Vibecoding Simulator

COMP 1960 final project (Games). A web tool that estimates how long a game takes to make, what it costs, and how it might sell, depending on how much of the work is handed to AI ("vibe coding"). It compares every result with making the same game by hand.

- `index.html`: the tool's interface (open it in a browser; it loads `src/model.js`)
- `src/model.js`: the estimation model, with every constant tagged by source or marked as an assumption
- `build.py`: builds `dist/vibesim.html`, a single self-contained file
- `test.js`: runs the model on each reference game (`node test.js`)
- `process_log.md`: prompts, AI outputs, feedback and revisions for the process document
- `versions/`: earlier versions

All results are planning estimates from a transparent rule-based model, not predictions.
