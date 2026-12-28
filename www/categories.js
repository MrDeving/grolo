/* ============================================================
   QUEST CATEGORIES  (www/categories.js)
   Filter rail, category editor (presets + hue / saturation /
   brightness sliders), grouping and the quest-form picker.
   Data: systemState.categories and quest.category, so it is
   saved, exported and synced with the rest of the app.
   ============================================================ */
(function () {
    'use strict';
    const ICONS = {"dumbbell":["Fitness","gym workout","<path d=\"M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z\" /> <path d=\"m2.5 21.5 1.4-1.4\" /> <path d=\"m20.1 3.9 1.4-1.4\" /> <path d=\"M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z\" /> <path d=\"m9.6 14.4 4.8-4.8\" />"],"bike":["Fitness","cycling","<path d=\"M12 17.5v-2.672a2 2 0 0 0-.586-1.414l-2.006-2.006a.5.5 0 0 1 .053-.754l3.116-2.337a.5.5 0 0 1 .716.123l1.113 1.67a2 2 0 0 0 1.664.89H17\" /> <circle cx=\"16\" cy=\"5\" r=\"1\" fill=\"currentColor\" /> <circle cx=\"18.5\" cy=\"17.5\" r=\"3.5\" /> <circle cx=\"5.5\" cy=\"17.5\" r=\"3.5\" />"],"footprints":["Fitness","walk run steps","<path d=\"M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0\" /> <path d=\"M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0\" /> <path d=\"M16 17h4\" /> <path d=\"M4 13h4\" />"],"mountain":["Fitness","hike","<path d=\"M9.895 2.553a1 1 0 0 0-1.777-.021l-.061.135-6 17A1 1 0 0 0 3 21h18a1 1 0 0 0 .942-1.336l-5-14a1 1 0 0 0-1.717-.296l-1.208 1.993a1 1 0 0 1-1.752-.067z\" />"],"waves":["Fitness","swim","<path d=\"M2 12q2.5 2 5 0t5 0 5 0 5 0\" /> <path d=\"M2 19q2.5 2 5 0t5 0 5 0 5 0\" /> <path d=\"M2 5q2.5 2 5 0t5 0 5 0 5 0\" />"],"trophy":["Fitness","sport win","<path d=\"M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2\" /> <path d=\"M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2\" /> <path d=\"M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3\" /> <path d=\"M4 22h16\" /> <path d=\"M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z\" /> <path d=\"M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3\" />"],"volleyball":["Fitness","ball game","<path d=\"M11 7a16 16 20 0 1 10.98 4.362\" /> <path d=\"M12 12a13 13 0 0 1-8.66 5\" /> <path d=\"M16.83 13.634a16 16 0 0 1-9.267 7.328\" /> <path d=\"M20.66 17A13 13 0 0 0 12 12a13 13 0 0 1 0-10\" /> <path d=\"M8.17 15.366a16 16 0 0 1-1.713-11.69\" /> <circle cx=\"12\" cy=\"12\" r=\"10\" />"],"timer":["Fitness","stopwatch","<line x1=\"10\" x2=\"14\" y1=\"2\" y2=\"2\" /> <line x1=\"12\" x2=\"15\" y1=\"14\" y2=\"11\" /> <circle cx=\"12\" cy=\"14\" r=\"8\" />"],"flame":["Fitness","streak burn","<path d=\"M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4\" />"],"activity":["Fitness","exercise","<path d=\"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2\" />"],"heart-pulse":["Health","medical","<path d=\"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5\" /> <path d=\"M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27\" />"],"heart":["Health","love","<path d=\"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5\" />"],"pill":["Health","medicine","<path d=\"m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7\" /> <path d=\"m8.5 8.5 7 7\" />"],"stethoscope":["Health","doctor","<path d=\"M11 2v2\" /> <path d=\"M5 2v2\" /> <path d=\"M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1\" /> <path d=\"M8 15a6 6 0 0 0 12 0v-3\" /> <circle cx=\"20\" cy=\"10\" r=\"2\" />"],"brain":["Health","mind mental","<path d=\"M12 18V5\" /> <path d=\"M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4\" /> <path d=\"M17.707 6.294A3 3 0 1 0 12 5a3 3 0 1 0-5.707 1.294\" /> <path d=\"M17.996 5.125a4 4 0 0 1 2.526 5.77\" /> <path d=\"M18 18a4 4 0 0 0 2-7.465\" /> <path d=\"M19.967 17.482a4 4 0 1 1-7.967.517 4 4 0 1 1-7.967-.517\" /> <path d=\"M6 18a4 4 0 0 1-2-7.465\" /> <path d=\"M6.004 5.125a4 4 0 0 0-2.526 5.77\" />"],"moon":["Health","sleep night","<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\" />"],"sun":["Health","morning","<circle cx=\"12\" cy=\"12\" r=\"4\" /> <path d=\"M12 2v2\" /> <path d=\"M12 20v2\" /> <path d=\"m4.93 4.93 1.41 1.41\" /> <path d=\"m17.66 17.66 1.41 1.41\" /> <path d=\"M2 12h2\" /> <path d=\"M20 12h2\" /> <path d=\"m6.34 17.66-1.41 1.41\" /> <path d=\"m19.07 4.93-1.41 1.41\" />"],"droplet":["Health","water","<path d=\"M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5S5 13 5 15a7 7 0 0 0 7 7\" />"],"apple":["Health","diet food","<path d=\"M12 6.528V3a1 1 0 0 1 1-1\" /> <path d=\"M18.237 21A15 15 0 0 0 22 11a6 6 0 0 0-10-4.472A6 6 0 0 0 2 11a15.1 15.1 0 0 0 3.763 10 3 3 0 0 0 3.648.648 5.5 5.5 0 0 1 5.178 0A3 3 0 0 0 18.237 21\" />"],"salad":["Health","nutrition","<path d=\"M19.496 12a2.5 2.5 0 0 0 .399-2.214A2 2 0 0 0 20.32 6.5 2 2 0 0 0 19 3a2 2 0 0 0-1.5.68 2 2 0 0 0-3.287.424 2.5 2.5 0 0 0-3.189 2.06A3 3 0 0 0 12 12l4-4\" /> <path d=\"M4 12a1 1 0 0 0-.99 1.133A9 9 0 0 0 12 21a9 9 0 0 0 8.99-7.867A1 1 0 0 0 20 12z\" /> <path d=\"M7 21h10\" /> <path d=\"M9.85 6.907A3.5 3.5 0 0 0 5.05 12\" />"],"bath":["Health","shower hygiene","<path d=\"M10 4 8 6\" /> <path d=\"M17 19v2\" /> <path d=\"M2 12h20\" /> <path d=\"M7 19v2\" /> <path d=\"M9 5 7.621 3.621A2.121 2.121 0 0 0 4 5v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5\" />"],"smile":["Health","mood","<path d=\"M15 10V9\" /> <path d=\"M16.472 15a6 6 0 0 1-8.943 0\" /> <path d=\"M9 10V9\" /> <circle cx=\"12\" cy=\"12\" r=\"10\" />"],"book-open":["Study","read","<path d=\"M12 5v16\" /> <path d=\"M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z\" />"],"graduation-cap":["Study","school","<path d=\"M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z\" /> <path d=\"M22 10v6\" /> <path d=\"M6 12.5V16a6 3 0 0 0 12 0v-3.5\" />"],"pencil":["ui","","<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\" /> <path d=\"m15 5 4 4\" />"],"notebook-pen":["Study","journal","<path d=\"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4\" /> <path d=\"M2 6h4\" /> <path d=\"M2 10h4\" /> <path d=\"M2 14h4\" /> <path d=\"M2 18h4\" /> <path d=\"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\" />"],"library":["Study","books","<path d=\"m16 6 4 14\" /> <path d=\"M12 6v14\" /> <path d=\"M8 8v12\" /> <path d=\"M4 4v16\" />"],"languages":["Study","language","<path d=\"m5 8 6 6\" /> <path d=\"m4 14 6-6 2-3\" /> <path d=\"M2 5h12\" /> <path d=\"M7 2h1\" /> <path d=\"m22 22-5-10-5 10\" /> <path d=\"M14 18h6\" />"],"calculator":["Study","math","<rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\" /> <line x1=\"8\" x2=\"16\" y1=\"6\" y2=\"6\" /> <line x1=\"16\" x2=\"16\" y1=\"14\" y2=\"18\" /> <path d=\"M16 10h.01\" /> <path d=\"M12 10h.01\" /> <path d=\"M8 10h.01\" /> <path d=\"M12 14h.01\" /> <path d=\"M8 14h.01\" /> <path d=\"M12 18h.01\" /> <path d=\"M8 18h.01\" />"],"flask-conical":["Study","science lab","<path d=\"M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2\" /> <path d=\"M6.453 15h11.094\" /> <path d=\"M8.5 2h7\" />"],"microscope":["Study","research","<path d=\"M6 18h8\" /> <path d=\"M3 22h18\" /> <path d=\"M14 22a7 7 0 1 0 0-14h-1\" /> <path d=\"M9 14h2\" /> <path d=\"M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z\" /> <path d=\"M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3\" />"],"lightbulb":["Study","idea","<path d=\"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5\" /> <path d=\"M9 18h6\" /> <path d=\"M10 22h4\" />"],"briefcase":["Work","job","<path d=\"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16\" /> <rect width=\"20\" height=\"14\" x=\"2\" y=\"6\" rx=\"2\" />"],"laptop":["Work","computer","<path d=\"M18 5a2 2 0 0 1 2 2v8.526a2 2 0 0 0 .212.897l1.068 2.127a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45l1.068-2.127A2 2 0 0 0 4 15.526V7a2 2 0 0 1 2-2z\" /> <path d=\"M20.054 15.987H3.946\" />"],"code":["Work","programming dev","<path d=\"m16 18 6-6-6-6\" /> <path d=\"m8 6-6 6 6 6\" />"],"presentation":["Work","meeting","<path d=\"M2 3h20\" /> <path d=\"M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3\" /> <path d=\"m7 21 5-5 5 5\" />"],"mail":["Work","email","<path d=\"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7\" /> <rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\" />"],"phone":["Work","call","<path d=\"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384\" />"],"calendar":["Work","schedule","<path d=\"M8 2v3\" /> <path d=\"M16 2v3\" /> <rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\" /> <path d=\"M3 9h18\" />"],"clipboard-list":["Work","tasks","<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\" /> <path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\" /> <path d=\"M12 11h4\" /> <path d=\"M12 16h4\" /> <path d=\"M8 11h.01\" /> <path d=\"M8 16h.01\" />"],"folder":["Work","project files","<path d=\"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z\" />"],"building-2":["Work","office","<path d=\"M10 12h4\" /> <path d=\"M10 8h4\" /> <path d=\"M14 21v-3a2 2 0 0 0-4 0v3\" /> <path d=\"M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2\" /> <path d=\"M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16\" />"],"target":["Work","goal focus","<circle cx=\"12\" cy=\"12\" r=\"10\" /> <circle cx=\"12\" cy=\"12\" r=\"6\" /> <circle cx=\"12\" cy=\"12\" r=\"2\" />"],"rocket":["Work","launch startup","<path d=\"M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5\" /> <path d=\"M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09\" /> <path d=\"M9 12a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.4 22.4 0 0 1-4 2z\" /> <path d=\"M9 12H4s.55-3.03 2-4c1.62-1.08 5 .05 5 .05\" />"],"wallet":["Money","cash","<path d=\"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\" /> <path d=\"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4\" />"],"piggy-bank":["Money","savings","<path d=\"M11 17h3v2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3a3.16 3.16 0 0 0 2-2h1a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-1a5 5 0 0 0-2-4V3a4 4 0 0 0-3.2 1.6l-.3.4H11a6 6 0 0 0-6 6v1a5 5 0 0 0 2 4v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1z\" /> <path d=\"M16 10h.01\" /> <path d=\"M2 8v1a2 2 0 0 0 2 2h1\" />"],"banknote":["Money","bills","<rect width=\"20\" height=\"12\" x=\"2\" y=\"6\" rx=\"2\" /> <circle cx=\"12\" cy=\"12\" r=\"2\" /> <path d=\"M6 12h.01M18 12h.01\" />"],"credit-card":["Money","payment","<rect width=\"20\" height=\"14\" x=\"2\" y=\"5\" rx=\"2\" /> <line x1=\"2\" x2=\"22\" y1=\"10\" y2=\"10\" /> <path d=\"M6 14h2\" />"],"chart-line":["Money","invest trading","<path d=\"M3 3v16a2 2 0 0 0 2 2h16\" /> <path d=\"m19 9-5 5-4-4-3 3\" />"],"receipt":["Money","expense","<path d=\"M12 17V7\" /> <path d=\"M16 8h-6a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H8\" /> <path d=\"M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z\" />"],"shopping-cart":["Money","shopping groceries","<path d=\"m2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18\" /> <path d=\"M4.563 5h16.435a1 1 0 0 1 .981 1.204l-1.026 6.226A2 2 0 0 1 18.962 14H6.25\" /> <circle cx=\"18\" cy=\"20\" r=\"2\" /> <circle cx=\"8\" cy=\"20\" r=\"2\" />"],"gift":["Money","present birthday","<path d=\"M12 7v14\" /> <path d=\"M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8\" /> <path d=\"M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 8 0 0 1 4.5-5 1 1 0 0 1 0 5\" /> <rect x=\"3\" y=\"7\" width=\"18\" height=\"4\" rx=\"1\" />"],"house":["Home","family","<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\" /> <path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" />"],"utensils":["Home","meal eat","<path d=\"M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2\" /> <path d=\"M7 2v20\" /> <path d=\"M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7\" />"],"chef-hat":["Home","cooking","<path d=\"M10 11v5\" /> <path d=\"M14 11v5\" /> <path d=\"M6 12.65c0-.457-.316-.844-.727-1.041A4 4 0 0 1 7.52 4.034a1.53 1.53 0 0 0 1.367-.547 4 4 0 0 1 6.225 0 1.53 1.53 0 0 0 1.367.547 4 4 0 0 1 2.248 7.575c-.411.197-.727.584-.727 1.04V19a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z\" /> <path d=\"M6 16h12\" />"],"coffee":["Home","drink","<path d=\"M10 2v2\" /> <path d=\"M14 2v2\" /> <path d=\"M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1\" /> <path d=\"M6 2v2\" />"],"brush-cleaning":["Home","cleaning chores","<path d=\"m16 22-1-4\" /> <path d=\"M19 14a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v1a1 1 0 0 0 1 1\" /> <path d=\"M19 14H5l-1.973 6.767A1 1 0 0 0 4 22h16a1 1 0 0 0 .973-1.233z\" /> <path d=\"m8 22 1-4\" />"],"washing-machine":["Home","laundry","<path d=\"M3 6h3\" /> <path d=\"M17 6h.01\" /> <rect width=\"18\" height=\"20\" x=\"3\" y=\"2\" rx=\"2\" /> <circle cx=\"12\" cy=\"13\" r=\"5\" /> <path d=\"M12 18a2.5 2.5 0 0 0 0-5 2.5 2.5 0 0 1 0-5\" />"],"wrench":["Home","repair fix","<path d=\"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z\" />"],"sofa":["Home","living room","<path d=\"M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3\" /> <path d=\"M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z\" /> <path d=\"M4 18v2\" /> <path d=\"M20 18v2\" /> <path d=\"M12 4v9\" />"],"bed":["Home","bedroom","<path d=\"M2 4v16\" /> <path d=\"M2 8h18a2 2 0 0 1 2 2v10\" /> <path d=\"M2 17h20\" /> <path d=\"M6 8v9\" />"],"sprout":["Home","plant garden","<path d=\"M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3\" /> <path d=\"M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4\" /> <path d=\"M5 21h14\" />"],"paw-print":["Home","pet dog cat","<circle cx=\"11\" cy=\"4\" r=\"2\" /> <circle cx=\"18\" cy=\"8\" r=\"2\" /> <circle cx=\"20\" cy=\"16\" r=\"2\" /> <path d=\"M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045q-.64-2.065-2.7-2.705A3.5 3.5 0 0 1 5.5 10Z\" />"],"car":["Home","drive vehicle","<path d=\"M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2\" /> <circle cx=\"7\" cy=\"17\" r=\"2\" /> <path d=\"M9 17h6\" /> <circle cx=\"17\" cy=\"17\" r=\"2\" />"],"gamepad-2":["Hobbies","gaming","<line x1=\"6\" x2=\"10\" y1=\"11\" y2=\"11\" /> <line x1=\"8\" x2=\"8\" y1=\"9\" y2=\"13\" /> <line x1=\"15\" x2=\"15.01\" y1=\"12\" y2=\"12\" /> <line x1=\"18\" x2=\"18.01\" y1=\"10\" y2=\"10\" /> <path d=\"M17.32 5H6.68a4 4 0 0 0-3.978 3.59l-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258q-.01-.075-.017-.151A4 4 0 0 0 17.32 5\" />"],"music":["Hobbies","song","<path d=\"M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19\" /> <circle cx=\"18\" cy=\"16\" r=\"3\" /> <circle cx=\"6\" cy=\"19\" r=\"3\" />"],"guitar":["Hobbies","instrument","<path d=\"m11.9 12.1 4.514-4.514\" /> <path d=\"M20.1 2.3a1 1 0 0 0-1.4 0l-1.114 1.114A2 2 0 0 0 17 4.828v1.344a2 2 0 0 1-.586 1.414A2 2 0 0 1 17.828 7h1.344a2 2 0 0 0 1.414-.586L21.7 5.3a1 1 0 0 0 0-1.4z\" /> <path d=\"m6 16 2 2\" /> <path d=\"M8.23 9.85A3 3 0 0 1 11 8a5 5 0 0 1 5 5 3 3 0 0 1-1.85 2.77l-.92.38A2 2 0 0 0 12 18a4 4 0 0 1-4 4 6 6 0 0 1-6-6 4 4 0 0 1 4-4 2 2 0 0 0 1.85-1.23z\" />"],"headphones":["Hobbies","podcast listen","<path d=\"M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3\" />"],"palette":["Hobbies","art paint","<path d=\"M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z\" /> <circle cx=\"13.5\" cy=\"6.5\" r=\".5\" fill=\"currentColor\" /> <circle cx=\"17.5\" cy=\"10.5\" r=\".5\" fill=\"currentColor\" /> <circle cx=\"6.5\" cy=\"12.5\" r=\".5\" fill=\"currentColor\" /> <circle cx=\"8.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" />"],"camera":["Hobbies","photo","<path d=\"M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z\" /> <circle cx=\"12\" cy=\"13\" r=\"3\" />"],"clapperboard":["Hobbies","movie video","<path d=\"m12.296 3.464 3.02 3.956\" /> <path d=\"M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z\" /> <path d=\"M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" /> <path d=\"m6.18 5.276 3.1 3.899\" />"],"mic":["Hobbies","sing record","<path d=\"M12 19v3\" /> <path d=\"M19 10v2a7 7 0 0 1-14 0v-2\" /> <rect x=\"9\" y=\"2\" width=\"6\" height=\"13\" rx=\"3\" />"],"scissors":["Hobbies","craft","<circle cx=\"6\" cy=\"6\" r=\"3\" /> <path d=\"M8.12 8.12 12 12\" /> <path d=\"M20 4 8.12 15.88\" /> <circle cx=\"6\" cy=\"18\" r=\"3\" /> <path d=\"M14.8 14.8 20 20\" />"],"puzzle":["Hobbies","game","<path d=\"M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z\" />"],"tv":["Hobbies","series","<path d=\"m17 2-5 5-5-5\" /> <rect width=\"20\" height=\"15\" x=\"2\" y=\"7\" rx=\"2\" />"],"users":["Life","friends social","<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /> <path d=\"M16 3.128a4 4 0 0 1 0 7.744\" /> <path d=\"M22 21v-2a4 4 0 0 0-3-3.87\" /> <circle cx=\"9\" cy=\"7\" r=\"4\" />"],"user":["Life","personal","<path d=\"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2\" /> <circle cx=\"12\" cy=\"7\" r=\"4\" />"],"baby":["Life","kids","<path d=\"M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5\" /> <path d=\"M15 12h.01\" /> <path d=\"M19.38 6.813A9 9 0 0 1 20.8 10.2a2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1\" /> <path d=\"M9 12h.01\" />"],"plane":["Life","travel flight","<path d=\"M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2\" />"],"map-pin":["Life","place errand","<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\" /> <circle cx=\"12\" cy=\"10\" r=\"3\" />"],"globe":["Life","world internet","<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\" /> <path d=\"M2 12h20\" />"],"church":["Life","faith pray","<path d=\"M10 9h4\" /> <path d=\"M12 7v5\" /> <path d=\"M14 21v-3a2 2 0 0 0-4 0v3\" /> <path d=\"m18 9 3.52 2.147a1 1 0 0 1 .48.854V19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6.999a1 1 0 0 1 .48-.854L6 9\" /> <path d=\"M6 21V7a1 1 0 0 1 .376-.782l5-3.999a1 1 0 0 1 1.249.001l5 4A1 1 0 0 1 18 7v14\" />"],"hand-heart":["Life","volunteer charity","<path d=\"M11 14h2a2 2 0 0 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16\" /> <path d=\"m14.45 13.39 5.05-4.694C20.196 8 21 6.85 21 5.75a2.75 2.75 0 0 0-4.797-1.837.276.276 0 0 1-.406 0A2.75 2.75 0 0 0 11 5.75c0 1.2.802 2.248 1.5 2.946L16 11.95\" /> <path d=\"m2 15 6 6\" /> <path d=\"m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a1 1 0 0 0-2.75-2.91\" />"],"leaf":["Life","nature","<path d=\"M11 20a10 10 0 0 0 10-10 25.9 25.9 0 0 0-1.04-7.281 1 1 0 0 0-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0 0 11 20\" /> <path d=\"M2 21a5 5 0 0 1 2.911-4.544C7.613 15.212 8.351 15.24 11 13\" />"],"star":["Life","favorite","<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z\" />"],"zap":["Life","energy urgent","<path d=\"M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z\" />"],"shield":["Life","security","<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" />"],"crown":["Life","important","<path d=\"M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z\" /> <path d=\"M5 21h14\" />"],"swords":["Life","challenge battle","<path d=\"m13 19 6-6\" /> <path d=\"M14.5 17.5 3.586 6.586A2 2 0 0 1 3 5.172V3h2.172a2 2 0 0 1 1.414.586L17.5 14.5\" /> <path d=\"m14.828 6.172 2.586-2.586A2 2 0 0 1 18.828 3H21v2.172a2 2 0 0 1-.586 1.414l-2.586 2.586\" /> <path d=\"m16 16 4 4\" /> <path d=\"m19 21 2-2\" /> <path d=\"m5 14 4 4\" /> <path d=\"m5 21-2-2\" /> <path d=\"M7.5 16.5 4 20\" />"],"tag":["Life","label","<path d=\"M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z\" /> <circle cx=\"7.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" />"],"bookmark":["Life","save","<path d=\"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z\" />"],"layers":["ui","","<path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\" /> <path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\" /> <path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\" />"],"tags":["ui","","<path d=\"M13.172 2a2 2 0 0 1 1.414.586l6.71 6.71a2.4 2.4 0 0 1 0 3.408l-4.592 4.592a2.4 2.4 0 0 1-3.408 0l-6.71-6.71A2 2 0 0 1 6 9.172V3a1 1 0 0 1 1-1z\" /> <path d=\"M2 7v6.172a2 2 0 0 0 .586 1.414l6.71 6.71a2.4 2.4 0 0 0 3.191.193\" /> <circle cx=\"10.5\" cy=\"6.5\" r=\".5\" fill=\"currentColor\" />"],"circle-dashed":["ui","","<path d=\"M10.1 2.182a10 10 0 0 1 3.8 0\" /> <path d=\"M13.9 21.818a10 10 0 0 1-3.8 0\" /> <path d=\"M17.609 3.721a10 10 0 0 1 2.69 2.7\" /> <path d=\"M2.182 13.9a10 10 0 0 1 0-3.8\" /> <path d=\"M20.279 17.609a10 10 0 0 1-2.7 2.69\" /> <path d=\"M21.818 10.1a10 10 0 0 1 0 3.8\" /> <path d=\"M3.721 6.391a10 10 0 0 1 2.7-2.69\" /> <path d=\"M6.391 20.279a10 10 0 0 1-2.69-2.7\" />"],"settings-2":["ui","","<path d=\"M14 17H5\" /> <path d=\"M19 7h-9\" /> <circle cx=\"17\" cy=\"17\" r=\"3\" /> <circle cx=\"7\" cy=\"7\" r=\"3\" />"],"chevron-down":["ui","","<path d=\"m6 9 6 6 6-6\" />"],"chevron-right":["ui","","<path d=\"m9 18 6-6-6-6\" />"],"x":["ui","","<path d=\"M18 6 6 18\" /> <path d=\"m6 6 12 12\" />"],"arrow-up":["ui","","<path d=\"m5 12 7-7 7 7\" /> <path d=\"M12 19V5\" />"],"trash-2":["ui","","<path d=\"M10 11v6\" /> <path d=\"M14 11v6\" /> <path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\" /> <path d=\"M3 6h18\" /> <path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\" />"],"group":["ui","","<path d=\"M3 7V5c0-1.1.9-2 2-2h2\" /> <path d=\"M17 3h2c1.1 0 2 .9 2 2v2\" /> <path d=\"M21 17v2c0 1.1-.9 2-2 2h-2\" /> <path d=\"M7 21H5c-1.1 0-2-.9-2-2v-2\" /> <rect width=\"7\" height=\"5\" x=\"7\" y=\"7\" rx=\"1\" /> <rect width=\"7\" height=\"5\" x=\"10\" y=\"12\" rx=\"1\" />"]};   // name: [group, search words, svg]
    const COLORS = ['#38bdf8','#22d3ee','#2dd4bf','#34d399','#a3e635','#facc15','#fbbf24','#fb923c','#f87171','#fb7185','#f472b6','#e879f9','#c084fc','#818cf8','#94a3b8'];
    const STARTERS = [['Fitness','dumbbell','#f87171'],['Study','book-open','#c084fc'],['Work','briefcase','#fbbf24'],['Health','heart-pulse','#34d399'],['Home','house','#38bdf8']];
    const MODES = [['all','All','layers'],['tagged','Categorized','tags'],['untagged','Uncategorized','circle-dashed']];

    const store = {
        get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
        set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    };
    const blank = () => ({ mode: 'all', ids: [], group: false, closed: {} });
    const F = { home: Object.assign(blank(), store.get('catFilter_home', {})), quests: Object.assign(blank(), store.get('catFilter_quests', {})) };
    let railOpen = store.get('catRail', true);
    let formCats = [];        // category picked in the quest form
    let sheet = null;          // open bottom sheet
    let query = '';
    let style = store.get('catStyle', 'row');   // 'row' = top row, 'side' = edge handles + vertical panel
    let sideAt = null;                          // 'left' / 'right' while the side panel is open

    const ico = (n, s = 16) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${(ICONS[n] || ICONS.tag)[2]}</svg>`;
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const tap = () => { try { _sfx('open'); } catch (e) {} };
    const cats = () => {
        if (!Array.isArray(systemState.categories)) systemState.categories = STARTERS.map(([name, icon, color], i) => ({ id: i + 1, name, icon, color }));
        return systemState.categories;
    };
    const cat = id => cats().find(c => c.id === id);
    const catsOf = q => { const ids = Array.isArray(q.categories) ? q.categories : [q.category]; return cats().filter(c => ids.includes(c.id)); };
    const isDaily = q => q.type === 'daily' || !q.type;
    // the tasks behind the chip numbers: unfinished ones that match the list's current filter
    const questsOf = tab => systemState.quests.filter(q => {
        if (isDaily(q) !== (tab === 'home')) return false;
        const view = filters[tab];
        if (view === 'done') return !!q.completed;
        if (q.completed) return false;
        if (tab === 'home') return view === 'all' || isQuestActiveOnDate(q, getGameDate());
        return view !== 'scheduled' || !!(q.dueDate || (q.reminders && q.reminders.length));
    });
    const matches = (q, f) => {
        const mine = catsOf(q), c = mine.length;
        if (f.mode === 'tagged') return !!c;
        if (f.mode === 'untagged') return !c;
        if (f.mode === 'pick') return mine.some(x => f.ids.includes(x.id));
        return true;
    };
    const saveFilter = tab => store.set('catFilter_' + tab, F[tab]);

    /* ---------- colour maths (HSV: hue, saturation, brightness) ---------- */
    function hexToHsv(hex) {
        const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
        const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b);
        let h = 0;
        if (d) h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
        return { h: Math.round(h * 60), s: Math.round(mx ? d / mx * 100 : 0), v: Math.round(mx * 100) };
    }
    function hsvToHex({ h, s, v }) {
        const f = n => {
            const k = (n + h / 60) % 6;
            const x = v / 100 - (v / 100) * (s / 100) * Math.max(0, Math.min(k, 4 - k, 1));
            return Math.round(x * 255).toString(16).padStart(2, '0');
        };
        return '#' + f(5) + f(3) + f(1);
    }

    /* ---------- styles ---------- */
    const css = `
.cat-rail{display:flex;align-items:center;gap:6px;overflow-x:auto;flex-shrink:0;padding:2px 0 12px;scrollbar-width:none;color:var(--t-text,#f1f7fb)}
.cat-chip{--c:var(--accent,#38bdf8);height:32px;min-width:32px;padding:0 11px;border-radius:99px;border:1px solid color-mix(in srgb,currentColor 14%,transparent);background:color-mix(in srgb,currentColor 5%,transparent);color:inherit;display:flex;align-items:center;justify-content:center;gap:6px;font-size:12px;font-weight:600;white-space:nowrap;flex-shrink:0;cursor:pointer;transition:background .18s,border-color .18s}
.cat-chip svg{color:var(--c);flex-shrink:0}
.cat-chip.icon{width:32px;padding:0}
.cat-chip.on{background:color-mix(in srgb,var(--c) 22%,transparent);border-color:var(--c)}
.cat-chip b{font-size:10px;opacity:.6}
.cat-sep{width:1px;height:18px;flex-shrink:0;background:color-mix(in srgb,currentColor 18%,transparent)}
.cat-head.on{border-color:var(--accent)!important;color:var(--accent)!important}
.cat-tag{display:inline-flex;align-items:center;gap:5px;margin-top:4px;padding:2px 8px 2px 6px;border-radius:99px;font-size:11px;font-weight:600}
.cat-group{display:flex;align-items:center;gap:8px;width:100%;padding:4px 4px 10px;background:none;border:0;font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase}
.cat-group i{flex:1;height:1px;background:currentColor;opacity:.2}
.cat-none{text-align:center;padding:40px 20px;font-size:13px;color:var(--text-muted)}
.cat-none .cat-chip{margin:14px auto 0;color:var(--t-text,#f1f7fb)}
#cat-sheet{position:fixed;inset:0;z-index:3500;display:flex;align-items:flex-end;justify-content:center;background:var(--t-scrim,rgba(2,6,23,.75));color:var(--t-text,#f1f7fb)}
#cat-sheet .cat-box{width:100%;max-width:440px;max-height:92vh;display:flex;flex-direction:column;background:var(--t-sheet,#040b18);border:1px solid var(--accent-edge,rgba(56,189,248,.3));border-bottom:0;border-radius:24px 24px 0 0;animation:slideUp .25s ease-out}
#cat-sheet.still .cat-box{animation:none}
.cat-top{display:flex;justify-content:space-between;align-items:center;padding:18px 20px 12px}
.cat-top h3{font-size:14px;letter-spacing:2px;color:var(--accent)}
.cat-body{overflow-y:auto;padding:0 20px calc(22px + env(safe-area-inset-bottom,0px))}
.cat-row{display:flex;align-items:center;gap:10px;padding:10px 12px;margin-bottom:8px;border-radius:14px;border:1px solid color-mix(in srgb,currentColor 14%,transparent);background:color-mix(in srgb,currentColor 5%,transparent)}
.cat-row .n{flex:1;min-width:0;font-size:14px;font-weight:600;overflow-wrap:anywhere}
.cat-row small{display:block;font-size:11px;opacity:.6}
.cat-badge{width:36px;height:36px;border-radius:12px;display:flex;align-items:center;justify-content:center;flex-shrink:0;color:var(--c);background:color-mix(in srgb,var(--c) 18%,transparent)}
.cat-mini{width:32px;height:32px;border-radius:10px;border:1px solid color-mix(in srgb,currentColor 14%,transparent);background:none;color:inherit;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.cat-wide{width:100%;padding:13px;margin-top:8px;border-radius:12px;font-weight:800;letter-spacing:1px;font-size:13px;border:1px solid var(--accent-edge,#38bdf8);background:var(--accent-soft,rgba(56,189,248,.18));color:inherit}
.cat-wide.ghost{border-style:dashed;background:none}
.cat-wide.red{border-color:#f87171;background:rgba(248,113,113,.14)}
.cat-lab{font-size:10px;letter-spacing:2px;opacity:.6;margin:14px 0 8px;text-transform:uppercase}
.cat-in{width:100%;min-width:0;padding:12px 14px;border-radius:12px;border:1px solid color-mix(in srgb,currentColor 16%,transparent);background:color-mix(in srgb,currentColor 5%,transparent);color:inherit;font-size:15px;outline:none;user-select:text}
.cat-in:focus{border-color:var(--accent)}
.cat-colors{display:grid;grid-template-columns:repeat(8,1fr);gap:9px}
.cat-sw{aspect-ratio:1;border-radius:50%;border:0}
.cat-sw.on{box-shadow:0 0 0 2px var(--t-sheet,#040b18),0 0 0 4px currentColor}
.cat-slide{display:flex;align-items:center;gap:10px;margin-top:12px;font-size:11px;font-weight:700}
.cat-slide span{width:70px;opacity:.6}
.cat-slide output{width:30px;text-align:right;opacity:.6}
.cat-slide input{-webkit-appearance:none;appearance:none;flex:1;min-width:0;height:14px;border-radius:99px;outline:none;touch-action:none}
.cat-slide input::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;border-radius:50%;background:var(--c);border:3px solid #fff;box-shadow:0 1px 6px rgba(0,0,0,.5)}
.cat-icons{display:grid;grid-template-columns:repeat(6,1fr);gap:7px;height:210px;overflow-y:auto;align-content:start;margin-top:8px}
.cat-ic{aspect-ratio:1;border-radius:12px;border:1px solid transparent;background:color-mix(in srgb,currentColor 5%,transparent);color:inherit;display:flex;align-items:center;justify-content:center}
.cat-ic.on{border-color:var(--c);color:var(--c);background:color-mix(in srgb,var(--c) 18%,transparent)}
.cat-ih{grid-column:1/-1;font-size:10px;letter-spacing:2px;opacity:.6;padding-top:6px;text-transform:uppercase}
.cat-pick{display:flex;flex-wrap:wrap;gap:8px;color:var(--t-text,#f1f7fb)}
.cat-handle{position:fixed;bottom:calc(110px + env(safe-area-inset-bottom,0px));width:18px;height:92px;padding:0;border:0;background:none;z-index:90;display:none;-webkit-tap-highlight-color:transparent}
.cat-handle::after{content:'';position:absolute;top:0;bottom:0;width:5px;background:var(--accent,#38bdf8);opacity:.4}
.cat-handle.left{left:0}
.cat-handle.right{right:0}
.cat-handle.left::after{left:0;border-radius:0 8px 8px 0}
.cat-handle.right::after{right:0;border-radius:8px 0 0 8px}
.cat-handle.on::after{width:7px;opacity:1;box-shadow:0 0 10px var(--accent,#38bdf8)}
#cat-side{position:fixed;inset:0;z-index:3400;display:flex;align-items:flex-end;background:rgba(2,6,23,.45);color:var(--t-text,#f1f7fb)}
#cat-side.left{justify-content:flex-start}
#cat-side.right{justify-content:flex-end}
.cat-side-box{width:200px;max-width:72vw;max-height:70vh;margin-bottom:calc(90px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:6px;padding:10px;background:var(--t-sheet,#040b18);border:1px solid var(--accent-edge,rgba(56,189,248,.3))}
#cat-side.left .cat-side-box{border-left:0;border-radius:0 18px 18px 0;animation:catInL .2s ease-out}
#cat-side.right .cat-side-box{border-right:0;border-radius:18px 0 0 18px;animation:catInR .2s ease-out}
#cat-side.still .cat-side-box{animation:none}
.cat-side-list{display:flex;flex-direction:column;gap:6px;overflow-y:auto;min-height:0;scrollbar-width:none}
.cat-side-box .cat-chip{width:100%;height:40px;flex-shrink:0;justify-content:flex-start;gap:8px;border-radius:12px}
.cat-side-box .cat-chip span{flex:1;min-width:0;text-align:left;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.cat-side-box .cat-sep{width:100%;height:1px}
@keyframes catInL{from{transform:translateX(-100%)}}
@keyframes catInR{from{transform:translateX(100%)}}
`;
    const styleEl = document.createElement('style'); styleEl.textContent = css; document.head.appendChild(styleEl);

    /* ---------- filter rail + list ---------- */
    const VIEWS = { home: ['view-home', 'quest-container'], quests: ['view-quests', 'main-quest-container'] };

    function railHTML(tab) {
        const f = F[tab];
        const modes = MODES.map(([m, label, i]) => {
            const on = f.mode === m, short = m !== 'all' && (!on || !!systemState.hideCatName);
            return `<button class="cat-chip ${short ? 'icon' : ''} ${on ? 'on' : ''}" data-cat="mode:${m}" aria-label="${label}">${m === 'all' ? '' : ico(i, 15)}${short ? '' : label}</button>`;
        }).join('');
        const list = cats().map(c => {
            const on = f.mode === 'pick' && f.ids.includes(c.id), named = on && !systemState.hideCatName;
            return `<button class="cat-chip ${on ? 'on' : ''} ${named ? '' : 'icon'}" style="--c:${c.color}" data-cat="pick:${c.id}" data-hold="${c.id}" aria-label="${esc(c.name)}">${ico(c.icon, 15)}${named ? esc(c.name) + `<b>${questsOf(tab).filter(q => catsOf(q).some(x => x.id === c.id)).length}</b>` : ''}</button>`;
        }).join('');
        return `${modes}<span class="cat-sep"></span>${list}<span class="cat-sep"></span>
            <button class="cat-chip icon ${f.group ? 'on' : ''}" data-cat="group" aria-label="Group by category">${ico('group', 15)}</button>
            <button class="cat-chip icon" data-cat="manage" aria-label="Edit categories">${ico('settings-2', 15)}</button>`;
    }

    /* ---------- side chooser: edge handles + vertical panel ---------- */
    const activeTab = () => currentActiveTab === 'quests' ? 'quests' : 'home';

    function drawHandles() {
        const onList = Object.values(VIEWS).some(([id]) => document.getElementById(id)?.classList.contains('active'));
        ['left', 'right'].forEach(at => {
            let h = document.querySelector('.cat-handle.' + at);
            if (!h) {
                h = document.createElement('button');
                h.className = 'cat-handle ' + at;
                h.dataset.cat = 'side:' + at;
                h.setAttribute('aria-label', 'Categories');
                document.body.appendChild(h);
            }
            h.style.display = style === 'side' && onList ? 'block' : 'none';
            h.classList.toggle('on', F[activeTab()].mode !== 'all');
        });
    }

    function sideHTML(tab) {
        const f = F[tab], quests = questsOf(tab);
        const item = (cmd, icon, label, on, count = '', extra = '') =>
            `<button class="cat-chip ${on ? 'on' : ''}" data-cat="${cmd}" ${extra}>${ico(icon, 16)}<span>${esc(label)}</span><b>${count}</b></button>`;
        const modes = MODES.map(([m, label, i]) => item('mode:' + m, i, label, f.mode === m,
            m === 'untagged' ? quests.filter(q => !catsOf(q).length).length : '')).join('');
        const list = cats().map(c => item('pick:' + c.id, c.icon, c.name, f.mode === 'pick' && f.ids.includes(c.id),
            quests.filter(q => catsOf(q).some(x => x.id === c.id)).length, `style="--c:${c.color}" data-hold="${c.id}"`)).join('');
        return `<div class="cat-side-list">${modes}<span class="cat-sep"></span>${list}</div><span class="cat-sep"></span>
            ${item('group', 'group', 'Group', f.group)}${item('manage', 'settings-2', 'Edit categories', false)}`;
    }

    function drawSide() {
        let el = document.getElementById('cat-side');
        if (!sideAt) { if (el) el.remove(); return; }
        const still = !!el;
        if (!el) {
            el = document.createElement('div');
            el.id = 'cat-side';
            // scrolling the panel must not switch tabs
            el.addEventListener('touchend', e => e.stopPropagation(), { passive: true });
            document.body.appendChild(el);
        }
        el.className = sideAt + (still ? ' still' : '');
        const scroll = el.querySelector('.cat-side-list')?.scrollTop || 0;
        el.innerHTML = `<div class="cat-side-box">${sideHTML(activeTab())}</div>`;
        el.querySelector('.cat-side-list').scrollTop = scroll;
    }
    window.closeCategorySide = () => { sideAt = null; drawSide(); };

    // label of the toggle button in Settings
    function drawStyleButton() {
        const b = document.getElementById('cat-style-btn');
        if (b) b.textContent = style === 'side' ? 'STYLE: SIDE PANEL (VERTICAL)' : 'STYLE: TOP ROW (HORIZONTAL)';
    }

    function drawChrome(tab) {
        const view = document.getElementById(VIEWS[tab][0]); if (!view) return;
        const header = view.querySelector('.section-header');
        const actions = header.querySelector('.header-actions');
        let btn = actions.querySelector('.cat-head');
        if (!btn) {
            btn = document.createElement('button');
            btn.className = 'filter-btn cat-head';
            btn.dataset.cat = 'rail';
            btn.setAttribute('aria-label', 'Categories');
            btn.innerHTML = ico('tags', 18);
            actions.insertBefore(btn, actions.firstElementChild);
        }
        btn.classList.toggle('on', F[tab].mode !== 'all');
        let rail = view.querySelector('.cat-rail');
        if (!rail) {
            rail = document.createElement('div');
            rail.className = 'cat-rail';
            header.after(rail);
            // scrolling the rail must not switch tabs
            rail.addEventListener('touchend', e => e.stopPropagation(), { passive: true });
        }
        const x = rail.scrollLeft;
        btn.style.display = style === 'side' ? 'none' : '';
        rail.style.display = railOpen && style !== 'side' ? 'flex' : 'none';
        rail.innerHTML = railHTML(tab);
        rail.scrollLeft = x;
    }

    function drawList(tab) {
        const box = document.getElementById(VIEWS[tab][1]); if (!box) return;
        const f = F[tab];
        const wraps = [...box.querySelectorAll(':scope > .quest-swipe-wrapper')];
        const shown = [];
        wraps.forEach(w => {
            const q = systemState.quests.find(x => String(x.id) === w.dataset.id);
            if (!q) return;
            if (!matches(q, f)) { w.remove(); return; }
            for (const c of f.group ? [] : catsOf(q)) {
                const tag = document.createElement('span');
                tag.className = 'cat-tag';
                tag.style.color = c.color;
                tag.style.marginRight = '4px';
                tag.style.background = c.color + '24';
                tag.innerHTML = ico(c.icon, 12) + esc(c.name);
                w.querySelector('.quest-details').appendChild(tag);
            }
            shown.push([w, q]);
        });
        // drag-to-reorder is off while grouped
        try { const s = window.Sortable && Sortable.get(box); if (s) s.option('disabled', f.group); } catch (e) {}

        if (wraps.length && !shown.length) {
            const none = document.createElement('div');
            none.className = 'cat-none';
            none.innerHTML = 'No quests in this category.<button class="cat-chip" data-cat="mode:all">Show all</button>';
            box.appendChild(none);
            return;
        }
        if (!f.group) return;
        [...cats(), { id: 0, name: 'Uncategorized', icon: 'circle-dashed', color: '#94a3b8' }].forEach(c => {
            const items = shown.filter(([, q]) => {
                const mine = catsOf(q), main = (f.mode === 'pick' && mine.find(x => f.ids.includes(x.id))) || mine[0];
                return (main ? main.id : 0) === c.id;
            });
            if (!items.length) return;
            const closed = !!f.closed[c.id];
            const head = document.createElement('button');
            head.className = 'cat-group';
            head.dataset.cat = 'fold:' + c.id;
            head.style.color = c.color;
            head.innerHTML = `${ico(c.icon, 14)}${esc(c.name)} <span>${items.length}</span><i></i>${ico(closed ? 'chevron-right' : 'chevron-down', 14)}`;
            box.appendChild(head);
            items.forEach(([w]) => { w.style.display = closed ? 'none' : ''; box.appendChild(w); });
        });
    }

    const _render = window.renderQuests;
    window.renderQuests = function (...args) {
        const r = _render.apply(this, args);
        try { Object.keys(VIEWS).forEach(tab => { drawChrome(tab); drawList(tab); }); drawHandles(); drawSide(); drawStyleButton(); }
        catch (e) { console.warn('categories', e); }
        return r;
    };

    /* ---------- quest form ---------- */
    function ensureFormSection() {
        let el = document.getElementById('cat-form-section');
        if (el) return el;
        const after = document.getElementById('checklist-items').closest('.quest-section');
        el = document.createElement('div');
        el.id = 'cat-form-section';
        el.className = 'quest-section';
        el.innerHTML = '<label>Categories</label><div class="cat-pick"></div>';
        const line = document.createElement('div'); line.className = 'divider';
        after.before(el, line);
        return el;
    }
    function drawForm() {
        ensureFormSection().querySelector('.cat-pick').innerHTML =
            `<button class="cat-chip ${formCats.some(cat) ? '' : 'on'}" data-cat="form:0">None</button>` +
            cats().map(c => `<button class="cat-chip ${formCats.includes(c.id) ? 'on' : ''}" style="--c:${c.color}" data-cat="form:${c.id}">${ico(c.icon, 14)}${esc(c.name)}</button>`).join('') +
            `<button class="cat-chip" data-cat="edit:0:form">+ New</button>`;
    }

    const _snap = window._questFormSnapshot;
    window._questFormSnapshot = () => _snap() + '|' + [...formCats].sort();

    const _openAdd = window.openAddQuestModal;
    window.openAddQuestModal = function (type = 'daily') {
        const r = _openAdd.call(this, type);
        const f = F[type === 'daily' ? 'home' : 'quests'];
        formCats = f.mode === 'pick' && f.ids.length === 1 ? [f.ids[0]] : [];   // inherit the active category
        drawForm();
        _questSnap = window._questFormSnapshot();
        return r;
    };
    const _openEdit = window.openEditQuestModal;
    window.openEditQuestModal = function (id) {
        const r = _openEdit.call(this, id);
        const q = systemState.quests.find(x => x.id === id);
        formCats = q ? catsOf(q).map(c => c.id) : [];
        drawForm();
        _questSnap = window._questFormSnapshot();
        return r;
    };
    const _saveQuest = window.saveQuest;
    window.saveQuest = function (...args) {
        const editing = editingQuestId;
        const before = new Set(systemState.quests.map(q => q.id));
        const title = document.getElementById('new-quest-title').value;
        const r = _saveQuest.apply(this, args);
        if (title) {
            const q = systemState.quests.find(x => editing !== null ? x.id === editing : !before.has(x.id));
            if (q) { q.categories = cats().filter(c => formCats.includes(c.id)).map(c => c.id); q.category = q.categories[0] ?? null; saveGameState(); renderQuests(); }
        }
        return r;
    };

    /* ---------- bottom sheets: manage / edit / delete ---------- */
    window.closeCategorySheet = function () {
        const el = document.getElementById('cat-sheet');
        if (sheet && sheet.back && el) { sheet = sheet.back; drawSheet(); return; }
        sheet = null;
        if (el) el.remove();
    };
    function openEditor(id, from) {
        const c = id ? cat(id) : null;
        const draft = c ? { ...c } : { id: 0, name: '', icon: 'tag', color: COLORS[0] };
        query = '';
        sheet = { kind: 'edit', draft, hsv: hexToHsv(draft.color), from, back: sheet };
        drawSheet();
    }
    function iconGrid() {
        const t = query.trim().toLowerCase();
        let last = '', out = '';
        for (const [k, [group, words]] of Object.entries(ICONS)) {
            if (group === 'ui' || (t && !(k + ' ' + words + ' ' + group).toLowerCase().includes(t))) continue;
            if (group !== last) { out += `<div class="cat-ih">${group}</div>`; last = group; }
            out += `<button class="cat-ic ${sheet.draft.icon === k ? 'on' : ''}" data-cat="icon:${k}" aria-label="${k}">${ico(k, 21)}</button>`;
        }
        return out || '<div class="cat-ih">No match</div>';
    }
    // updates colours in place so dragging a slider is never interrupted
    function paint() {
        const el = document.getElementById('cat-sheet');
        const { hsv, draft } = sheet;
        el.querySelector('.cat-body').style.setProperty('--c', draft.color);
        const tracks = {
            h: 'linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)',
            s: `linear-gradient(90deg,${hsvToHex({ ...hsv, s: 0 })},${hsvToHex({ ...hsv, s: 100 })})`,
            v: `linear-gradient(90deg,#000,${hsvToHex({ ...hsv, v: 100 })})`
        };
        el.querySelectorAll('[data-hsv]').forEach(i => {
            const k = i.dataset.hsv;
            i.value = hsv[k];
            i.style.background = tracks[k];
            i.nextElementSibling.textContent = hsv[k];
        });
        el.querySelectorAll('.cat-sw').forEach(s => s.classList.toggle('on', s.dataset.cat === 'color:' + draft.color));
    }
    function drawSheet() {
        let el = document.getElementById('cat-sheet');
        const still = !!el;
        if (!el) {
            el = document.createElement('div');
            el.id = 'cat-sheet';
            el.addEventListener('touchend', e => e.stopPropagation(), { passive: true });
            document.body.appendChild(el);
        }
        el.className = still ? 'still' : '';
        const scroll = el.querySelector('.cat-body')?.scrollTop || 0;
        let title = 'CATEGORIES', body = '';
        if (sheet.kind === 'manage') {
            body = cats().map((c, i) => `<div class="cat-row" style="--c:${c.color}"><span class="cat-badge">${ico(c.icon, 18)}</span>
                <span class="n">${esc(c.name)}<small>${systemState.quests.filter(q => catsOf(q).some(x => x.id === c.id)).length} quests</small></span>
                ${i ? `<button class="cat-mini" data-cat="up:${c.id}" aria-label="Move up">${ico('arrow-up')}</button>` : ''}
                <button class="cat-mini" data-cat="edit:${c.id}" aria-label="Edit">${ico('pencil')}</button>
                <button class="cat-mini" style="color:#f87171" data-cat="askdel:${c.id}" aria-label="Delete">${ico('trash-2')}</button></div>`).join('')
                + `<div class="cat-row"><span class="n">Show name when selected<small>Off keeps the icons compact</small></span><button class="cat-chip ${systemState.hideCatName ? '' : 'on'}" data-cat="names" aria-pressed="${!systemState.hideCatName}">${systemState.hideCatName ? 'OFF' : 'ON'}</button></div>`
                + '<button class="cat-wide" data-cat="edit:0">+ NEW CATEGORY</button>';
        } else if (sheet.kind === 'del') {
            const c = cat(sheet.id);
            title = 'DELETE CATEGORY';
            body = `<p style="font-size:14px;line-height:1.5;margin-bottom:8px">Delete <b style="color:${c.color}">${esc(c.name)}</b>? Its quests are kept and become uncategorized.</p>
                <button class="cat-wide red" data-cat="del:${c.id}">DELETE</button><button class="cat-wide ghost" data-cat="back">CANCEL</button>`;
        } else {
            const d = sheet.draft;
            title = d.id ? 'EDIT CATEGORY' : 'NEW CATEGORY';
            body = `<div class="cat-row"><span class="cat-badge" id="cat-preview">${ico(d.icon, 18)}</span><input class="cat-in" id="cat-name" maxlength="24" placeholder="Category name" value="${esc(d.name)}"></div>
                <div class="cat-lab">Color</div>
                <div class="cat-colors">${COLORS.map(c => `<button class="cat-sw" style="background:${c}" data-cat="color:${c}" aria-label="${c}"></button>`).join('')}</div>
                ${[['h', 'Color', 360], ['s', 'Saturation', 100], ['v', 'Brightness', 100]].map(([k, label, max]) => `<label class="cat-slide"><span>${label}</span><input type="range" min="0" max="${max}" data-hsv="${k}"><output></output></label>`).join('')}
                <div class="cat-lab">Icon</div><input class="cat-in" id="cat-search" placeholder="Search: gym, money, travel..." value="${esc(query)}">
                <div class="cat-icons" id="cat-grid">${iconGrid()}</div>
                <button class="cat-wide" data-cat="save">SAVE</button>`;
        }
        el.innerHTML = `<div class="cat-box"><div class="cat-top"><h3>${title}</h3><button class="cat-mini" data-cat="close" aria-label="Close">${ico('x')}</button></div><div class="cat-body">${body}</div></div>`;
        el.querySelector('.cat-body').scrollTop = scroll;
        if (sheet.kind === 'edit') paint();
    }

    /* ---------- actions ---------- */
    function commit() { saveGameState(); renderQuests(); }
    function act(cmd) {
        const [k, v, extra] = cmd.split(':');
        const n = Number(v);
        const tab = currentActiveTab === 'quests' ? 'quests' : 'home';
        const f = F[tab];
        const refilter = () => { saveFilter(tab); renderQuests(); };

        if (k === 'rail') { railOpen = !railOpen; store.set('catRail', railOpen); tap(); renderQuests(); }
        else if (k === 'side') { tap(); sideAt = v; drawSide(); }
        else if (k === 'style') { style = style === 'side' ? 'row' : 'side'; store.set('catStyle', style); tap(); renderQuests(); }
        else if (k === 'mode') { f.mode = v; f.ids = []; refilter(); }
        else if (k === 'pick') {
            const ids = f.mode === 'pick' ? f.ids : [];
            f.ids = ids.includes(n) ? ids.filter(x => x !== n) : [...ids, n];
            f.mode = f.ids.length ? 'pick' : 'all';
            refilter();
        }
        else if (k === 'names') { systemState.hideCatName = !systemState.hideCatName; drawSheet(); commit(); }
        else if (k === 'group') { f.group = !f.group; refilter(); }
        else if (k === 'fold') { f.closed[n] = !f.closed[n]; refilter(); }
        else if (k === 'form') { formCats = !n ? [] : formCats.includes(n) ? formCats.filter(x => x !== n) : [...formCats, n]; drawForm(); }
        else if (k === 'manage') { tap(); sheet = { kind: 'manage' }; drawSheet(); }
        else if (k === 'edit') { tap(); openEditor(n, extra); }
        else if (k === 'close') { sheet = null; window.closeCategorySheet(); }
        else if (k === 'back') window.closeCategorySheet();
        else if (k === 'color') { sheet.draft.color = v; sheet.hsv = hexToHsv(v); paint(); }
        else if (k === 'icon') {
            sheet.draft.icon = v;
            document.getElementById('cat-preview').innerHTML = ico(v, 18);
            document.querySelectorAll('.cat-ic').forEach(b => b.classList.toggle('on', b.dataset.cat === cmd));
        }
        else if (k === 'save') {
            const d = sheet.draft, from = sheet.from, back = sheet.back;
            d.name = d.name.trim();
            if (!d.name) { const i = document.getElementById('cat-name'); i.placeholder = 'Type a name first'; i.focus(); return; }
            if (d.id && cat(d.id)) Object.assign(cat(d.id), d);
            else { d.id = Date.now(); cats().push(d); }
            sheet = back;
            if (sheet) drawSheet(); else window.closeCategorySheet();
            if (from === 'form') { formCats = [...formCats, d.id]; drawForm(); }
            commit();
        }
        else if (k === 'up') {
            const list = cats(), i = list.findIndex(c => c.id === n);
            if (i > 0) [list[i - 1], list[i]] = [list[i], list[i - 1]];
            drawSheet(); commit();
        }
        else if (k === 'askdel') { sheet = { kind: 'del', id: n, back: sheet }; drawSheet(); }
        else if (k === 'del') {
            systemState.categories = cats().filter(c => c.id !== n);
            systemState.quests.forEach(q => { if (q.categories) q.categories = q.categories.filter(x => x !== n); if (q.category === n) q.category = q.categories?.[0] ?? null; });
            Object.keys(F).forEach(t => {
                F[t].ids = F[t].ids.filter(x => x !== n);
                if (F[t].mode === 'pick' && !F[t].ids.length) F[t].mode = 'all';
                saveFilter(t);
            });
            sheet = { kind: 'manage' };
            drawSheet(); commit();
        }
    }

    let holdTimer = null, held = false;
    document.addEventListener('click', e => {
        if (held) { held = false; e.stopPropagation(); return; }
        if (e.target.id === 'cat-sheet') { window.closeCategorySheet(); return; }
        if (e.target.id === 'cat-side') { window.closeCategorySide(); return; }
        const el = e.target.closest('[data-cat]');
        if (el) { e.preventDefault(); act(el.dataset.cat); }
    }, true);
    // long-press a category chip to edit it
    document.addEventListener('pointerdown', e => {
        held = false;
        const el = e.target.closest('[data-hold]'); if (!el) return;
        holdTimer = setTimeout(() => { held = true; openEditor(Number(el.dataset.hold)); }, 500);
    });
    ['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, () => clearTimeout(holdTimer)));
    document.addEventListener('scroll', () => clearTimeout(holdTimer), true);
    document.addEventListener('contextmenu', e => { if (e.target.closest('[data-hold]')) e.preventDefault(); });
    document.addEventListener('input', e => {
        if (!sheet || sheet.kind !== 'edit') return;
        const t = e.target;
        if (t.id === 'cat-name') sheet.draft.name = t.value;
        else if (t.id === 'cat-search') { query = t.value; document.getElementById('cat-grid').innerHTML = iconGrid(); }
        else if (t.dataset.hsv) { sheet.hsv[t.dataset.hsv] = Number(t.value); sheet.draft.color = hsvToHex(sheet.hsv); paint(); }
    });

    // show the handles only on the two quest tabs
    Object.values(VIEWS).forEach(([id]) => {
        const view = document.getElementById(id);
        if (view) new MutationObserver(drawHandles).observe(view, { attributes: true, attributeFilter: ['class'] });
    });

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => renderQuests());
    else renderQuests();
})();