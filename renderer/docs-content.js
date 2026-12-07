'use strict';
/* =====================================================================
   ORBWEAVE documentation: the text of every chapter.
   Pure data. docs.js shows it inside the app (? button, Help menu, Settings);
   tools/build-docs.js turns the same text into docs/documentation.html.
   Every statement here describes what the app does; when the app changes, change it here.
   ===================================================================== */
const DOCS_GROUPS=[
  ['start','Start here'],
  ['classic','Classic mode'],
  ['enterprise','Enterprise mode'],
  ['files','Files and safety'],
  ['ref','Reference']
];
const DOCS=[
/* ===================================================== START HERE ===================================================== */
{id:'welcome',group:'start',mode:'both',title:'What Orbweave is',html:`
<p>Orbweave is a desktop app for mapping things and how they connect. It runs entirely on your computer: there is no account, no cloud, no AI and no telemetry, and the app blocks every network request. Everything you make lives in <b>one file</b> with the extension <code>.orbweave</code>.</p>
<p>It has two modes. You choose one when you create a file, and can switch later:</p>
<ul>
<li><b>Classic</b> is the original Orbweave: a free-floating map of anything you want to understand (people, ideas, projects, courses, tools, terms, tasks), where you define your own categories and your own connection words.</li>
<li><b>Enterprise</b> is for application and enterprise architecture. It draws the same data as a readable diagram of boxes inside boxes, in <b>ArchiMate 3.2</b> terms with <b>TOGAF</b> tags, checks your connections against the ArchiMate rules, and reads and writes the standard ArchiMate exchange file.</li>
</ul>
<p>Both modes share the same building blocks: <b>entries</b> (the things), <b>categories</b> (what kind of thing), <b>connections</b> (how things relate), <b>views</b> (saved ways of looking) and <b>details</b> (extra fields you define). If you know one mode, you know most of the other.</p>
<div class="tip">New here? Take the tutorial for your mode (Settings → Tutorial &amp; help, or the buttons on the start screen). Each is about two to three minutes, runs on a practice model, and never touches your file.</div>`},

{id:'modes',group:'start',mode:'both',title:'Classic or Enterprise',html:`
<p>When you choose <b>File → New</b> (or <b>Create a new map…</b>), Orbweave asks which mode to start in and shows a small live preview of each. The choice is stored <b>in the file</b>, so a file always reopens the way you made it. Files made by older versions of Orbweave open in Classic.</p>
<table class="dt"><thead><tr><th></th><th>Classic</th><th>Enterprise</th></tr></thead><tbody>
<tr><td>A new file starts with</td><td>nothing: no categories, no connection types except the built-in “is related to”</td><td>seven categories (Capability, Business Process, Group, Application, Application Service, Data Object, Platform) and connection types (is part of, realizes, serves, accesses, triggers, sends data to, is associated with), all mapped to ArchiMate</td></tr>
<tr><td>The map</td><td>free-floating shapes and lines that you can drag</td><td>a diagram: boxes inside boxes, cards, labelled lines (with a Free toggle for the floating map)</td></tr>
<tr><td>Top bar</td><td>Map, Index</td><td>Map, Layers, Index</td></tr>
<tr><td>Index tabs</td><td>Entries, Connections</td><td>Entries, Connections, Model check, Matrix</td></tr>
<tr><td>Connections</td><td>any words you like</td><td>can be checked against the ArchiMate relationship table; flagged or, in strict mode, refused</td></tr>
<tr><td>Extra entry fields</td><td>the standard ones and your own</td><td>plus ArchiMate element type, owner, TOGAF state and ADM phase</td></tr>
<tr><td>Import and export</td><td>CSV, PNG picture</td><td>the same, plus the ArchiMate Model Exchange File (XML)</td></tr>
<tr><td>Tutorial</td><td>Classic tutorial</td><td>Enterprise tutorial</td></tr>
</tbody></table>
<h3>Switching later</h3>
<p>Open <b>Settings → Enterprise</b> and tick <b>Turn on Enterprise mode for this file</b>. If none of your categories is mapped yet, Orbweave suggests an ArchiMate element for each one from its name, and you check them in the table below. Untick the box to go back to the free map. Your entries, connections, categories and positions stay either way; turning the mode off only hides what is specific to Enterprise.</p>
<p>A Classic file does not become a good diagram on its own. The diagram nests things using “is part of” style connections, so a file with none of those shows one tidy box per category until you add them (see <a href="#" data-doc="ent-diagram">Reading the diagram</a>).</p>`},

{id:'quickstart',group:'start',mode:'both',title:'The first five minutes',html:`
<h3>Classic</h3>
<ol>
<li>Create a file and choose <b>Classic</b>. Pick a name and where to keep it.</li>
<li>Type a name in the bar at the bottom and press <b>Enter</b>. The first time, Orbweave asks you to create a category (Person, Task, Idea… your choice).</li>
<li>Add a few more. Write one entry’s name inside another’s description: they connect on their own.</li>
<li>Open an entry, press the pencil, and use <b>Add a connection: read it as a sentence</b> to connect on purpose.</li>
<li>Click a category on the left to hide or show it; click a line to see what it says.</li>
</ol>
<h3>Enterprise</h3>
<ol>
<li>Create a file and choose <b>Enterprise</b>.</li>
<li>Type a name (for example <i>Sales Systems</i>) and pick the category <b>Group</b>. Add an application, pick <b>Application</b>.</li>
<li>Select the group and press <b>Add inside this</b> for each application that belongs to it. The diagram draws the box and puts the cards inside.</li>
<li>Select an application, press the pencil, and connect it to another with <b>sends data to</b>. Select a card to see its lines; click a line to open it.</li>
<li>Open <b>Index → Model check</b> to see anything ArchiMate would not allow.</li>
</ol>
<div class="tip">Nothing needs saving: entries, connections and positions are saved by themselves, a moment after each change.</div>`},

/* ===================================================== CLASSIC ===================================================== */
{id:'map',group:'classic',mode:'classic',title:'The map',html:`
<p>Every shape on the map is an <b>entry</b>; every line is a <b>connection</b>. A shape’s colour and form come from its category. Its size grows with how many connections it has and with its importance.</p>
<table class="dt"><thead><tr><th>To…</th><th>Do this</th></tr></thead><tbody>
<tr><td>Move around</td><td>drag the background</td></tr>
<tr><td>Zoom</td><td>scroll</td></tr>
<tr><td>Move a shape</td><td>drag it; its position is saved in the file</td></tr>
<tr><td>Open an entry</td><td>click it; the panel on the right shows everything about it</td></tr>
<tr><td>Add an entry</td><td>double-click empty space, or type in the bar at the bottom</td></tr>
<tr><td>Show everything</td><td>press <kbd>F</kbd> or the fit button</td></tr>
<tr><td>Go back or forward through what you opened</td><td><kbd>Alt</kbd>+<kbd>←</kbd> / <kbd>Alt</kbd>+<kbd>→</kbd>, or the arrow buttons</td></tr>
<tr><td>Let go of a selection</td><td><kbd>Esc</kbd></td></tr>
</tbody></table>
<p>On the left, the list of categories shows how many entries each has; click one to hide or show it. Below it are your <b>views</b> and the list of connection types, where you can switch types off to simplify the picture.</p>`},

{id:'entries',group:'classic',mode:'both',title:'Entries',html:`
<p>An entry is one thing: a person, a task, an application, an idea. Click it to read it; press the pencil (or <kbd>E</kbd>) to edit; the star (or <kbd>S</kbd>) marks a favourite. These are its fields:</p>
<table class="dt"><thead><tr><th>Field</th><th>What it is for</th></tr></thead><tbody>
<tr><td>Name or abbreviation</td><td>what you call it. Also what other entries’ descriptions match on</td></tr>
<tr><td>Full name / what it stands for</td><td>the long form of an abbreviation. Matches like the name does</td></tr>
<tr><td>Other names</td><td>nicknames and alternative spellings. Match like the name</td></tr>
<tr><td>One-line summary</td><td>shown in lists and search results</td></tr>
<tr><td>What is it?</td><td>the description. Names written inside it become links to those entries</td></tr>
<tr><td>Type</td><td>its category</td></tr>
<tr><td>Status</td><td>a choice from a list you can edit (starts with Idea, To do, In progress, Done, On hold, Active, Archived)</td></tr>
<tr><td>How sure are you?</td><td>how confident you are in what you wrote; the Index can filter “Not sure yet”</td></tr>
<tr><td>Importance</td><td>Normal, Medium, High or Top priority. Bigger shapes for higher</td></tr>
<tr><td>Privacy label</td><td>a choice from a list you can edit (starts with Public, Shared with a few people, Private, Confidential). It is a label for you, it does not encrypt anything</td></tr>
<tr><td>Where / Contact / Where did you learn this?</td><td>place, person to ask, and source</td></tr>
<tr><td>Last reviewed</td><td>a date. Enterprise mode uses it to flag overdue reviews</td></tr>
<tr><td>Tags</td><td>free words. Search them with <code>#tag</code></td></tr>
<tr><td>Links</td><td>web pages, files or folders. Web and mail links open in your default app</td></tr>
<tr><td>Picture</td><td>Edit → Picture, or drop an image file onto a shape. It is stored inside the file</td></tr>
<tr><td>Your own fields</td><td>every category can have extra fields (see Categories)</td></tr>
</tbody></table>
<p>In Enterprise mode an entry also has an <b>Architecture</b> section: ArchiMate element type, owner, TOGAF state and ADM phase (see <a href="#" data-doc="ent-togaf">TOGAF tags</a>).</p>`},

{id:'connections',group:'classic',mode:'both',title:'Connections',html:`
<p>A connection joins two entries and says how. There are three ways to make one.</p>
<h3>1. They connect on their own</h3>
<p>When a description or summary contains another entry’s name, nickname or full name, the two link automatically; so do older entries that already mention a new one. Rules worth knowing:</p>
<ul>
<li>Names must be at least two characters, and match whole words, ignoring upper and lower case.</li>
<li><b>Short all-caps names</b> (up to five letters, like UX or CPU) only match when written in capitals, so “ux” in a sentence does not link.</li>
<li>For very common words, tick <b>Only link when written as @name</b> on that entry. Then only <code>@name</code> links.</li>
<li>Typing <b>@</b> in a description offers a list of entries to pick from.</li>
</ul>
<h3>2. On purpose, as a sentence</h3>
<p>Open an entry, press the pencil and find <b>Add a connection: read it as a sentence</b>: <i>Maya</i> [works with] [who or what?]. Choose the words in the middle, then search for the other entry, or type a new name to create it. The list also has <b>Make a new connection type…</b>. Nothing needs typing except plain words.</p>
<h3>3. From the entry’s list</h3>
<p><b>Open as a list</b> (in an entry’s panel) shows all its connections in one place and lets you edit them in place; see <a href="#" data-doc="ent-list">All connections as a list</a>. It works in both modes.</p>
<h3>Connection types</h3>
<p>Defined in <b>Settings → Connections</b>. A type either reads <b>one way</b> (teaches / is taught by) or <b>the same both ways</b> (works with). The preview shows how it reads from each end. Tick <b>something moves along it</b> to track what moves; that adds moving dots on the map and the “Where it leads” buttons (see <a href="#" data-doc="trace">Follow what moves</a>).</p>
<h3>Details on a connection</h3>
<p>Every connection type has its own list of details to fill in. A field is one of: short text, long text, number, date, a choice from a list, or another entry. A “feeds data to” type might record what moves, how often, the communication type, what it goes through, the data format and requirements. Add, rename, reorder and remove fields in Settings → Connections; the presets save typing. Details show on the connection, in the Index and in the CSV export.</p>
<h3>Clicking a line</h3>
<p>Click any line to open the connection itself: both ends, the type, every detail and a note, all editable on the spot. The type can be changed there too.</p>
<h3>Reversing a connection</h3>
<p>Made it the wrong way round? One click flips it, so “A sends data to B” becomes “B sends data to A”, and nothing else changes: the type, every detail and the note stay as they were. There are three places to click:</p>
<ul>
<li><b>⇄ Reverse direction</b> in the connection panel, under the two ends;</li>
<li>the <b>⇄</b> button on a row in an entry’s connection list, and in the pair view;</li>
<li>the <b>direction arrow</b> on a row in the all-connections list.</li>
</ul>
<p>A type that reads the same both ways (works with) has no direction, so there is nothing to reverse. If the other entry already has the same type of connection back, Orbweave refuses rather than create a duplicate. In Enterprise mode, a reversal ArchiMate does not allow is refused in strict mode and allowed with a warning otherwise. <kbd>Ctrl/⌘</kbd>+<kbd>Z</kbd> undoes it.</p>`},

{id:'categories',group:'classic',mode:'both',title:'Categories',html:`
<p>A category says what kind of thing an entry is. Classic files start with none: you make the ones you need in <b>Settings → Categories</b>, or when the bar first asks. Each category has:</p>
<ul>
<li>a <b>name</b>, a <b>colour</b> (twelve to choose from) and a <b>shape</b> (circle, square, diamond, hexagon, triangle, star or octagon);</li>
<li>its own <b>extra fields</b>, from the same kinds as connection details (for example a Person might have Role and Email, a Project a Deadline);</li>
<li>quick-start suggestions (Person, Group, Project, Task, Idea, Document, and more) you can add in one click.</li>
</ul>
<p>In Enterprise mode a category also sits inside one <b>domain</b> (<a href="#" data-doc="ent-domains">Domains</a>), and entries do not need a category at all. Deleting a category moves its entries to another category; Orbweave asks first, and refuses if it is your only category and has entries. The same page edits the two shared lists, <b>Status</b> and <b>Privacy label</b>: add, reorder, sort, delete or reset them. Choice fields everywhere open a searchable list, and you can add a new choice straight from the dropdown.</p>
<div class="tip">Settings changes are not saved until you press <b>Save changes</b> at the bottom. <b>Revert changes</b> puts everything back as it was when you opened Settings, and closing with unsaved changes asks first.</div>`},

{id:'views',group:'classic',mode:'both',title:'Views',html:`
<p>A view is a saved way of looking: which categories, connection types and entries to show. There are two built in, <b>Everything</b> and <b>Starred only</b>. Yours appear under them on the left of the map.</p>
<ul>
<li>Press the <b>＋</b> next to Views to save whatever you have filtered right now (categories hidden, connection types switched off, and so on).</li>
<li><b>Settings → Views</b> lets you build, rename and edit views.</li>
<li>In Enterprise mode, Orbweave also keeps one view per ArchiMate layer (“Application layer only” and so on) once at least two layers are in use.</li>
</ul>`},

{id:'trace',group:'classic',mode:'both',title:'Follow what moves',html:`
<p>Connection types ticked <b>something moves along it</b> show moving dots. With an entry open:</p>
<ul>
<li><b>Where it leads</b> follows those connections forward, along the whole chain.</li>
<li><b>Where it comes from</b> follows them backward.</li>
<li><b>Path to…</b> finds the shortest chain of connections between this entry and any other you pick, along any connection type.</li>
</ul>
<p>The result lights up on the map. <kbd>Esc</kbd> clears it. In Enterprise mode the same buttons work on the diagram.</p>`},

{id:'search',group:'classic',mode:'both',title:'Search and the command bar',html:`
<p>The bar at the bottom both <b>finds</b> and <b>adds</b>. Press <kbd>/</kbd> or <kbd>Ctrl/⌘</kbd>+<kbd>K</kbd> to jump into it.</p>
<table class="dt"><thead><tr><th>Type</th><th>Result</th></tr></thead><tbody>
<tr><td>a few letters</td><td>entries that match, best first: name, other names and full name rank highest, then tags, summary, description, your own fields, Where and Contact</td></tr>
<tr><td><code>#tag</code></td><td>only entries with that tag (several tags: all must match)</td></tr>
<tr><td><code>type:person</code></td><td>only that category (the start of its name is enough)</td></tr>
<tr><td><code>status:done</code></td><td>only entries whose status contains that word</td></tr>
</tbody></table>
<p>Filters combine with words: <code>type:app status:active payment</code>. <kbd>↑</kbd>/<kbd>↓</kbd> choose, <kbd>Enter</kbd> opens, <kbd>Shift</kbd>+<kbd>Enter</kbd> creates a new entry with what you typed, <kbd>Esc</kbd> clears. Everything that matches is highlighted on the map while you type.</p>`},

{id:'index',group:'classic',mode:'both',title:'The Index',html:`
<p>Press <kbd>I</kbd> or choose <b>Index</b> at the top for a table of everything. It has two tabs: <b>Entries</b> and <b>Connections</b> (Enterprise adds Model check and Matrix). On the Entries tab, click a column heading to sort, click a row to open it, and use the pills to filter:</p>
<ul><li>All, Starred, <b>Not sure yet</b>, <b>No connections</b>, <b>No description</b>, <b>Edited this week</b>.</li></ul>
<p><b>Export CSV</b> writes what the tab shows. The Connections tab lists every connection with its details and note.</p>`},

/* ===================================================== ENTERPRISE ===================================================== */
{id:'ent-overview',group:'enterprise',mode:'enterprise',title:'Enterprise mode in one page',html:`
<p>Enterprise mode adds an ArchiMate layer on top of the ordinary map. You tell Orbweave once which ArchiMate <b>element</b> each category is (Application → Application Component) and which ArchiMate <b>relationship</b> each connection type is (sends data to → Flow). From then on:</p>
<ul>
<li>the map becomes a <b>diagram</b>: things that are part of something are drawn inside it (<a href="#" data-doc="ent-diagram">Reading the diagram</a>);</li>
<li>every connection is <b>checked</b> against the ArchiMate relationship table; ones it does not allow are flagged, or refused in strict mode (<a href="#" data-doc="ent-check">Model check</a>);</li>
<li>lines use ArchiMate <b>notation</b> (dashed with an arrowhead for flow, solid for triggering, and so on);</li>
<li>every entry sits in one of four <b>domains</b>: Business, Application, Data, Technology (<a href="#" data-doc="ent-domains">Domains</a>);</li>
<li>you get <b>Layers</b>, a <b>Matrix</b>, governance flags (owner, lifecycle, review dates) and TOGAF tags;</li>
<li>you can <b>export and import</b> the standard ArchiMate Model Exchange File (<a href="#" data-doc="ent-exchange">Exchange file</a>).</li>
</ul>
<p>Nothing here needs code. The mapping is two tables in <b>Settings → Enterprise</b> (<a href="#" data-doc="ent-mapping">Mapping</a>), and you can add your own categories and connection types in the same place.</p>
<p>The ArchiMate relationship rules come from the open-source Archi project (MIT licence, see NOTICE.txt in the app folder). “ArchiMate” and “TOGAF” are registered trademarks of The Open Group; Orbweave is not affiliated with or endorsed by them, and its TOGAF tags are a convenience for sorting your own model, not an official mapping.</p>`},

{id:'ent-domains',group:'enterprise',mode:'enterprise',title:'Domains',html:`
<p>Every entry in Enterprise mode belongs to exactly one of four <b>domains</b>: <b>Business</b>, <b>Application</b>, <b>Data</b> and <b>Technology</b>. They are the four architecture domains of TOGAF. A domain sits <i>above</i> a category: the domain says which part of the architecture an entry belongs to, the category says what kind of thing it is inside it. Domains exist only in Enterprise mode; a Classic file has none.</p>
<h3>Where a domain comes from</h3>
<ul>
<li>Pick it when you create an entry. The first time Orbweave asks; after that new entries start in the same domain, and you can change it in the editor (the <b>Domain</b> row at the top).</li>
<li>A category can be tied to a domain in <b>Settings → Enterprise</b> (or on the category itself). Entries created in it take that domain. If you leave it open, the category follows its ArchiMate element: Capability and Business Process are Business, Application Component is Application, Data Object is Data, Node and Device are Technology. A Grouping has no domain of its own.</li>
<li>Files from before domains, and ArchiMate files you import, are filled in the same way. Whatever cannot be worked out is flagged <b>No domain</b> in the Model check, with a button that fills in every gap it can.</li>
</ul>
<h3>No category</h3>
<p>An entry may have a domain and no category. It shows in the diagram under “<i>Domain</i> · No category”, in the sidebar under <b>No category</b>, and as “—” in the Index. Deleting a category leaves its entries without one and keeps their domain.</p>
<h3>Filtering and views</h3>
<ul>
<li>The <b>Domains</b> chips at the top of the sidebar hide and show a whole domain, with counts.</li>
<li>Four built-in views, <b>Business domain</b>, <b>Application domain</b>, <b>Data domain</b> and <b>Technology domain</b>, show one domain only. Your own views can hide domains too (<b>Settings → Views</b>).</li>
<li>The sidebar groups categories under their domain. The Index has a domain pill row and a Domain column, and Layers can group by domain.</li>
<li>In search, <code>domain:data</code> finds every entry in the Data domain.</li>
</ul>
<p>The domain is saved in the file and travels in the exchange file as an Orbweave property.</p>`},

{id:'ent-diagram',group:'enterprise',mode:'enterprise',title:'Reading the diagram',html:`
<p>With Enterprise mode on, <b>Map</b> shows a diagram. Under the Map tab, the small bar has <b>Diagram</b>, <b>Free</b> and a <b>Links</b> toggle.</p>
<h3>Boxes and cards</h3>
<ul>
<li>A <b>card</b> is an entry with nothing inside it: its name and its ArchiMate icon.</li>
<li>A <b>box</b> with a title tab is an entry that has other entries <b>part of</b> it. Boxes nest as deep as your model does.</li>
<li>What is “part of” what comes from connections mapped to <b>Aggregation</b> or <b>Composition</b>. Enterprise files start with one such type, “is part of” (whole to part, stored reversed, so you write <i>Cart Service</i> is part of <i>Storefront</i>).</li>
<li>Entries that are not part of anything are collected into one box per category.</li>
<li>Nothing floats and nothing needs dragging: the layout is computed. Zoom in to read card text; at low zoom the box titles stay readable.</li>
</ul>
<h3>Lines</h3>
<ul>
<li>With nothing selected, the big boxes are joined by a few dashed lines, each with a <b>count</b> (the strongest ones, up to 28). <b>Click a line or its number</b> to see every real connection behind it, listed in the panel and lit up on the map.</li>
<li><b>Select a card</b> (or a box) and everything else dims; its own connections are drawn in ArchiMate notation with labels. Click any line to open that connection.</li>
<li>A line that runs off the screen ends in a <b>tag</b> naming the entry at the other end. Click the tag to go there.</li>
<li>Labels are placed on the line where they cover no card, and left out where there is no room; the panel lists everything regardless.</li>
<li>The <b>Links</b> toggle switches between “only what I select” and every connection drawn faintly at once.</li>
</ul>
<h3>Adding and editing</h3>
<p>Use the bar at the bottom, or select a box and press <b>Add inside this</b>, which creates the entry already part of it. You cannot drag cards in the diagram: to move one, change what it is part of. Double-clicking empty space shows a hint saying so.</p>
<h3>Diagram or Free</h3>
<p><b>Free</b> is the floating map. The positions you gave things there are kept in the file, whichever view you are in.</p>
<h3>If it looks flat</h3>
<p>Everything in one row of boxes per category means nothing is “part of” anything yet. Map a connection type to Aggregation or Composition (usually “is part of”) and connect things with it.</p>`},

{id:'ent-mapping',group:'enterprise',mode:'enterprise',title:'Mapping to ArchiMate',html:`
<p><b>Settings → Enterprise</b> holds everything ArchiMate-specific.</p>
<h3>Category → ArchiMate element</h3>
<p>Each category gets an element type from a drop-down (Application Component, Business Process, Node, Data Object and the rest of the ArchiMate 3.2 element list, grouped by layer). Every entry in the category inherits it; one entry can override it in its own Architecture section. Buttons:</p>
<ul><li><b>Suggest from category names</b> guesses an element for unmapped categories from their names;</li>
<li><b>Colour mapped categories by layer</b> gives categories the layer colour and the matching shape (and the tick box above does this each time you pick an element);</li>
<li>the chips of ArchiMate elements further down the page create a category for any element you do not have yet.</li></ul>
<h3>Connection type → ArchiMate relationship</h3>
<p>Each connection type maps to one of: Composition, Aggregation, Assignment, Realization, Serving, Access, Influence, Triggering, Flow, Specialization, Association. <b>Direction matters:</b> ArchiMate relationships run from source to target and are checked that way. Tick <b>reversed</b> when your wording reads the other way: with “is part of”, ArchiMate puts the whole first, so the type is mapped to Aggregation and marked reversed. The last column shows how many of its connections are allowed. <b>Add the standard ArchiMate connection types</b> creates the usual ones in one click.</p>
<h3>The other settings</h3>
<ul>
<li><b>Strict</b>: refuse to create a connection ArchiMate does not allow. Without it, the connection is created and flagged.</li>
<li><b>Review is overdue after</b> (days): how old “Last reviewed” may be before an entry is flagged. Default 365.</li>
<li><b>Add lifecycle suggestions to Status</b>: adds common lifecycle words to the Status list.</li>
</ul>`},

{id:'ent-list',group:'enterprise',mode:'both',title:'All connections as a list',html:`
<p>Open any entry and press <b>Open as a list</b> (also “Open all connections as a list” while editing). The panel widens and shows every connection of that entry as a row:</p>
<ul>
<li>a direction arrow, a drop-down with the <b>relationship</b> (change it right there), and the <b>other entry</b> with its category;</li>
<li>every <b>detail</b> field of that connection type, and a <b>note</b>, all editable in place;</li>
<li>a gear (open the connection on its own) and a ✕ (remove it).</li>
</ul>
<p>At the top: a <b>filter</b> box (matches names, categories and details) and three sort orders, <b>Order added</b> (default), <b>A to Z</b> and <b>By relationship</b>. At the bottom, the <b>add bar</b>: choose how, type or pick the other entry, press <b>Enter</b>. <b>New connections always land at the bottom</b> of the list, highlighted, and the list does not jump. <b>Back</b> returns to the entry.</p>
<p>Connections made before the order was recorded have no time stamp and keep their stored order.</p>`},

{id:'ent-check',group:'enterprise',mode:'enterprise',title:'Model check and governance',html:`
<p><b>Index → Model check</b> (also the “not allowed” link in the top-left counts) summarises the model:</p>
<ul>
<li>how many entries have an ArchiMate type, and how many connections are allowed;</li>
<li>entries per layer;</li>
<li><b>Not mapped yet</b>: categories and connection types without a mapping;</li>
<li><b>Connections ArchiMate does not allow</b>, grouped by relationship and the element types at each end, with what <i>would</i> be allowed. <b>Change all</b> moves each connection in the group to the allowed relationship you pick (Association is the default). It keeps each note and records what the connection used to be. <kbd>Ctrl/⌘</kbd>+<kbd>Z</kbd> undoes it. You can also download the list as CSV;</li>
<li><b>Governance</b> filters: No owner, No lifecycle status, Never reviewed, Review overdue. Click one to see those entries in the Index. Entries whose status says retired or archived are left out of these checks.</li>
</ul>
<p>The check looks at the two element types and the direction. It tells you whether a connection is <i>allowed</i>, not whether it is <i>right</i>.</p>`},

{id:'ent-layers',group:'enterprise',mode:'enterprise',title:'Layers and the Matrix',html:`
<h3>Layers</h3>
<p>The <b>Layers</b> tab lists the model by ArchiMate layer (Strategy, Business, Application, Technology, Physical, Motivation, Implementation &amp; Migration), as cards in clusters. You can group the clusters by what each thing is <b>part of</b>, by <b>category</b>, or not at all; search; and hide retired entries. The <b>＋</b> on a cluster adds a new entry in place (inside that group when it is grouped by parent). Cards with a connection ArchiMate does not allow carry a warning mark. Click a card to open it.</p>
<h3>Matrix</h3>
<p><b>Index → Matrix</b> shows who connects to whom as a grid. Pick the element type for the rows and for the columns, optionally one relationship, and optionally only rows and columns that have a connection. Read across: the row entry is the ArchiMate source. Each filled cell shows the relationship in short form (Ag aggregation, S serving, F flow, R realization, Ac access, T triggering and so on); hover a cell to see the exact connections, and click a row or column name to open that entry. Cells with a connection ArchiMate does not allow are marked. A filter box narrows long matrices; at most the first 120 rows and columns are shown.</p>`},

{id:'ent-togaf',group:'enterprise',mode:'enterprise',title:'TOGAF tags and lifecycle',html:`
<p>In an entry’s <b>Architecture</b> section:</p>
<ul>
<li><b>ArchiMate element type</b>: same as the category by default, or an override for this entry. The line under it shows the ArchiMate layer and the TOGAF <b>domain</b> that follows from the element (Business, Application, Data, Technology and so on).</li>
<li><b>Owner</b>: a person or unit.</li>
<li><b>TOGAF state</b>: Baseline (as-is), Transition or Target (to-be).</li>
<li><b>TOGAF ADM phase</b>: Preliminary, A to H, or Requirements Management. Phases that usually fit the element type are marked “(suggested)”.</li>
</ul>
<p><b>Lifecycle</b> is the ordinary <b>Status</b> field, and the review date is <b>Last reviewed</b>, both under Details. These tags are suggestions for sorting and filtering your own model; they are not part of the ArchiMate standard and not an official TOGAF-to-ArchiMate mapping.</p>`},

{id:'ent-exchange',group:'enterprise',mode:'enterprise',title:'The ArchiMate exchange file',html:`
<p>Export and import use the Open Group’s <b>ArchiMate Model Exchange File Format</b>, plain XML that other ArchiMate tools can read. Find it under <b>Settings → Enterprise</b> or on the Entries tab of the Index.</p>
<h3>Export</h3>
<ul>
<li>Orbweave first tells you how many elements and relationships will be written.</li>
<li>Entries <b>without an ArchiMate type are left out</b>.</li>
<li>A connection ArchiMate does not allow is written as an <b>Association</b>, with the original relationship noted in a property. Connections that cannot be written at all are left out and listed.</li>
<li>Extra data (category name, lifecycle, owner, last reviewed, privacy label, TOGAF tags, and so on) is written as properties.</li>
<li><b>Diagrams are not included</b>, only the model. The file is <b>not encrypted</b>, even if your Orbweave file is.</li>
<li>The file is named after your file with a time stamp, and goes where you choose.</li>
</ul>
<h3>Import</h3>
<ul>
<li>Entries with the same identifier are <b>updated</b>; everything else is <b>added</b>. Nothing is deleted.</li>
<li>Diagrams in the file are ignored; only the model is read.</li>
<li>The whole import can be undone with <kbd>Ctrl/⌘</kbd>+<kbd>Z</kbd>.</li>
<li>Items it cannot read are skipped and counted.</li>
</ul>
<p>The Open Group’s XML schema is not bundled with the app. To validate an exported file yourself, download the schema from the Open Group and use any XML validator.</p>`},

{id:'ent-convert',group:'enterprise',mode:'enterprise',title:'Converting a spreadsheet',html:`
<p>The folder <code>tools/</code> in the project contains <code>sheet_to_orbweave.py</code>, a script that converts an Application Architecture workbook (.xlsx) into an Enterprise-mode <code>.orbweave</code> file. It is written for one specific workbook layout; its header explains the mapping it applies, which you can change afterwards in Settings → Enterprise.</p>
<pre>python3 tools/sheet_to_orbweave.py "Workbook.xlsx"</pre>
<p>Options: <code>--no-ea</code> writes a plain Classic file instead; <code>--no-abb-links</code> skips the Realization links. It needs Python 3 and the <code>openpyxl</code> package. Run it from the project folder, then open the resulting file in Orbweave.</p>`},

/* ===================================================== FILES ===================================================== */
{id:'files',group:'files',mode:'both',title:'Your file, saving and backups',html:`
<p>Everything, including pictures, lives in one <code>.orbweave</code> file, in the format described at the top of <code>src/orbfile.js</code> (a binary container with a signature, a version number and a checksum; not JSON).</p>
<ul>
<li><b>It saves by itself</b>, a moment after each change. <b>File → Save now</b> (<kbd>Ctrl/⌘</kbd>+<kbd>S</kbd>) forces it. The status button in the bottom-left shows what the app last did.</li>
<li><b>Backups:</b> dated copies go into a folder named <code>&lt;your file&gt;.backups</code> beside the file, at most one per 10 minutes, keeping the newest 40.</li>
<li><b>If the file changes on disk</b> (for example through a sync service), Orbweave reloads it. If you also had unsaved edits, it asks which version to keep. It refuses to overwrite a newer copy without asking.</li>
<li><b>Several computers:</b> keep the file in a synced folder (OneDrive, iCloud Drive, Dropbox) and open it on one computer at a time.</li>
<li><b>Start screen:</b> lists recent files; you can also drag an <code>.orbweave</code> file onto the window. <b>File → Save as…</b> writes a copy under another name.</li>
<li><b>Undo and redo:</b> <kbd>Ctrl/⌘</kbd>+<kbd>Z</kbd> and <kbd>Ctrl/⌘</kbd>+<kbd>Shift</kbd>+<kbd>Z</kbd> (or <kbd>Ctrl/⌘</kbd>+<kbd>Y</kbd>).</li>
<li><b>Settings are different:</b> changes in Settings wait for <b>Save changes</b> and can be reverted as a whole.</li>
</ul>
<p>The app’s own settings (recent files, which tutorials you have seen) are kept separately, in <code>orbweave-settings.json</code> in the app’s settings folder (macOS: <code>~/Library/Application Support/Orbweave/</code>; Windows: <code>%APPDATA%\\Orbweave\\</code>).</p>`},

{id:'password',group:'files',mode:'both',title:'Password protection',html:`
<p><b>Settings → File &amp; backup → Set a password</b> encrypts the whole file with <b>scrypt</b> (to derive the key) and <b>AES-256-GCM</b>. The password is asked every time the file is opened, and must be at least eight characters.</p>
<div class="tip"><b>There is no password reset.</b> If you forget it, nobody can open the file, including its backups. Keep the password somewhere safe.</div>
<p>Backups made before you set or changed the password keep the protection they had then. The ArchiMate exchange file and the CSV files you export are never encrypted.</p>`},

{id:'export',group:'files',mode:'both',title:'Exporting',html:`
<p>In <b>Settings → File &amp; backup</b>:</p>
<ul>
<li><b>Entries (.csv)</b>: one row per entry with all its fields (Enterprise adds ArchiMate columns).</li>
<li><b>Connections (.csv)</b>: one row per connection with its type, details and note.</li>
<li><b>Map as picture (.png)</b>: what the map shows right now.</li>
<li>Enterprise only: <b>Export ArchiMate XML</b>, see <a href="#" data-doc="ent-exchange">the exchange file</a>.</li>
</ul>
<p>The same CSV export is on the Index. <b>Delete all entries…</b> (Danger zone) can be undone with <kbd>Ctrl/⌘</kbd>+<kbd>Z</kbd> straight afterwards, or from the backups folder. The sample map’s entries are tagged <i>sample</i>; <b>Remove sample entries</b> clears just those.</p>`},

{id:'privacy',group:'files',mode:'both',title:'Privacy and security',html:`
<ul>
<li><b>No network.</b> The page’s content policy forbids all network connections, and the app’s main process cancels any non-local request. There is no update check, no analytics and no AI.</li>
<li><b>One file.</b> Your data is the <code>.orbweave</code> file and its backups, nothing else. Copy, move or delete them like any file.</li>
<li><b>Sandboxed.</b> The interface runs in a sandboxed renderer with context isolation and no direct access to your disk; links open in your default browser.</li>
<li><b>Optional password</b> for the file (see Password protection).</li>
</ul>
<p>The privacy label on entries is just a label for you; it does not restrict or encrypt anything.</p>`},

/* ===================================================== REFERENCE ===================================================== */
{id:'shortcuts',group:'ref',mode:'both',title:'Keyboard shortcuts',html:`
<table class="dt"><thead><tr><th>Keys</th><th>Does</th></tr></thead><tbody>
<tr><td><kbd>/</kbd> or <kbd>Ctrl/⌘</kbd>+<kbd>K</kbd></td><td>search or add</td></tr>
<tr><td><kbd>E</kbd></td><td>edit the open entry</td></tr>
<tr><td><kbd>S</kbd></td><td>star or unstar the open entry</td></tr>
<tr><td><kbd>F</kbd></td><td>fit everything on screen</td></tr>
<tr><td><kbd>I</kbd></td><td>switch between Map and Index</td></tr>
<tr><td><kbd>?</kbd></td><td>open this documentation</td></tr>
<tr><td><kbd>Ctrl/⌘</kbd>+<kbd>,</kbd></td><td>Settings</td></tr>
<tr><td><kbd>Ctrl/⌘</kbd>+<kbd>S</kbd></td><td>save now (it saves by itself anyway)</td></tr>
<tr><td><kbd>Alt</kbd>+<kbd>←</kbd> / <kbd>→</kbd></td><td>back and forward through what you opened</td></tr>
<tr><td><kbd>Ctrl/⌘</kbd>+<kbd>Z</kbd>, <kbd>Ctrl/⌘</kbd>+<kbd>Shift</kbd>+<kbd>Z</kbd></td><td>undo, redo</td></tr>
<tr><td><kbd>Esc</kbd></td><td>step out: clear a trace, stop editing, close the panel, close a dialog, leave a tutorial</td></tr>
<tr><td>In the bar: <kbd>↑</kbd> <kbd>↓</kbd> <kbd>Enter</kbd> <kbd>Shift</kbd>+<kbd>Enter</kbd></td><td>choose, open, create new</td></tr>
</tbody></table>
<p>Single-letter keys do nothing while you are typing in a field.</p>`},

{id:'glossary',group:'ref',mode:'both',title:'Glossary',html:`
<table class="dt"><tbody>
<tr><td><b>Entry</b></td><td>one thing on the map.</td></tr>
<tr><td><b>Category</b></td><td>what kind of thing an entry is; sets its colour, shape and extra fields.</td></tr>
<tr><td><b>Connection</b></td><td>a link between two entries, with a type, details and a note.</td></tr>
<tr><td><b>Connection type</b></td><td>the words that join entries (“works with”, “sends data to”), with or without a direction.</td></tr>
<tr><td><b>View</b></td><td>a saved choice of what to show.</td></tr>
<tr><td><b>Enterprise mode</b></td><td>the ArchiMate-aware mode of a file.</td></tr>
<tr><td><b>ArchiMate</b></td><td>an open standard language for describing enterprise architecture, maintained by The Open Group. Orbweave uses version ${'3.2'}.</td></tr>
<tr><td><b>Element</b></td><td>an ArchiMate building block (Application Component, Business Process, Node…).</td></tr>
<tr><td><b>Relationship</b></td><td>an ArchiMate way two elements relate (Aggregation, Serving, Flow…).</td></tr>
<tr><td><b>Layer</b></td><td>a group of ArchiMate elements: Strategy, Business, Application, Technology, Physical, Motivation, Implementation &amp; Migration.</td></tr>
<tr><td><b>TOGAF</b></td><td>The Open Group Architecture Framework; Orbweave offers its state and ADM phase as tags.</td></tr>
<tr><td><b>Aggregation / Composition</b></td><td>ArchiMate “is made of” relationships; they are what puts one entry inside another in the diagram.</td></tr>
</tbody></table>`},

{id:'faq',group:'ref',mode:'both',title:'Questions and troubleshooting',html:`
<h3>My old file still shows dots and lines.</h3>
<p>Files made before Enterprise mode existed open in Classic, which is the free map. Turn Enterprise mode on in Settings → Enterprise to get the diagram; see <a href="#" data-doc="modes">Classic or Enterprise</a>.</p>
<h3>Enterprise mode is on but everything sits in rows of boxes.</h3>
<p>Nothing is “part of” anything yet. Map a connection type to Aggregation or Composition and connect things with it; see <a href="#" data-doc="ent-diagram">Reading the diagram</a>.</p>
<h3>I can’t drag cards in the diagram.</h3>
<p>By design: the layout follows what is part of what. Switch to <b>Free</b> for the floating map.</p>
<h3>A connection is marked “not allowed”.</h3>
<p>ArchiMate does not allow that relationship between those two element types, in that direction. Check the direction (maybe tick <b>reversed</b>), change the relationship, or fix it in bulk in Index → Model check. If you only want a note that two things are related, Association is allowed between any two elements.</p>
<h3>An entry has no ArchiMate type.</h3>
<p>Its category is not mapped. Map it in Settings → Enterprise, or override on the entry in its Architecture section.</p>
<h3>Two entries link when I don’t want them to.</h3>
<p>The name is probably a common word. Tick <b>Only link when written as @name</b> on that entry.</p>
<h3>The tutorial did not appear.</h3>
<p>Each tutorial opens by itself only the first time you open a file in that mode. Replay either one from Settings → Tutorial &amp; help.</p>
<h3>“This file was made by a newer version.”</h3>
<p>The file uses a newer format than this app understands. Update the app; do not edit the file by hand.</p>
<h3>The file is missing or changed on disk.</h3>
<p>If the file disappears while the app is open, it is recreated on the next change. If it changed on disk, the app reloads it or asks which version to keep. Dated backups are in the <code>.backups</code> folder beside it.</p>`}
];
if(typeof module!=='undefined'&&module.exports)module.exports={DOCS,DOCS_GROUPS};
