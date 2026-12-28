# Micro and macro

A self-study site for AP Microeconomics and AP Macroeconomics, dated to the 2027 exams. It has 72 lessons, graphs you answer on, spaced review, graph drills, timed sets and four mock exams.

It's plain HTML, CSS and JavaScript, with no build step.

## Run it

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765. Progress is saved in the browser. Account saving and the Claude helper work only when the site runs as a claude.ai artifact.

## Files

- `lessons/`: the lessons and the graph library
- `exam/`: the question bank, free-response questions, practice days and the exam pages
- `graph.js`, `figs.js`: the chalkboard graphs
- `engine.js`: answer checking and the review schedule
- `plan.js`: the calendar
- `shop.js`, `style.css`: the bookshop look
- `make_index.py`: rebuilds `index.html` after you add a lesson or exam file
- `_t.html`, `_test.js`: the checker. Open `/_t.html` and run `await go()` in the console.

Math is set with [KaTeX](https://katex.org) (MIT license, in `katex/`). All questions are original. AP is a trademark of the College Board, which isn't connected with this project.
