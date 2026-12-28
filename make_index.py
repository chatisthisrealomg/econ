"""Writes index.html with a script tag for every lesson, figure and exam file that exists. Run from anywhere."""
import glob, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
S = lambda p: f'<script src="{p}"></script>\n'
les = sorted(glob.glob('lessons/*.js')); figs = sorted(glob.glob('figs*.js')); bank = sorted(glob.glob('exam/bank*.js')) + sorted(glob.glob('exam/free*.js')) + [p for p in ['exam/sets.js'] if os.path.exists(p)]
html = '''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Micro and macro</title>
<meta name="claude:search" content="A study site for AP Microeconomics and AP Macroeconomics. It opens on a cartoon bookshop with today's two lessons in the window. Has a dated calendar, lessons as illustrated paperbacks, chalkboard graphs to drag, questions answered by shifting, marking and shading a graph, spaced review of mistakes, formula cards and a graph library. Also an econ course, supply and demand grapher or homework tutor.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat+Brush&family=Hanken+Grotesk:ital,wght@0,500;0,600;0,700;0,800;0,900&family=Lilita+One&display=swap">
<link rel="stylesheet" href="katex/katex.min.css">
<link rel="stylesheet" href="style.css">
</head>
<body>
<a class="skip" href="#main" id="skip">Skip to the content</a>
<header id="top"><a class="brand" href="#today">Micro and macro</a><div data-timer></div>
<nav id="nav" aria-label="Main"><a href="#today">Today</a><a href="#calendar">Calendar</a><a href="#shelves">Shelves</a><a href="#review">Review</a><a href="#progress">Progress</a></nav></header>
<main id="main" tabindex="-1"><div class="band"><h1>Micro and macro</h1><p id="boot">Opening the shop.</p></div></main>
<footer><p id="saved" role="status"></p></footer>
<div id="say" role="status" hidden></div>
<dialog id="ask" aria-labelledby="askh"></dialog>
<script src="katex/katex.min.js"></script>
''' + S('engine.js') + S('graph.js') + S('plan.js') + ''.join(map(S, figs + les)) + S('shop.js') + ''.join(map(S, bank)) + S('interact.js') + S('store.js') + S('exam/ui.js') + S('app.js') + '</body>\n</html>\n'
open('index.html', 'w').write(html); print(len(les), 'lesson files,', len(bank), 'exam files')
