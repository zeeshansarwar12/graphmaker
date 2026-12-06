# V1 Scope

## Launch pages
- `/` — Free Online Graph Maker / generic editor
- `/bar-graph-maker/`
- `/line-graph-maker/`
- `/pie-chart-maker/`
- `/xy-graph-maker/`
- `/scatter-plot-maker/`
- `/box-plot-maker/`
- `/radar-chart-maker/`
- `/histogram-maker/`
- `/dot-plot-maker/`
- `/supply-and-demand-graph-maker/`
- `/tools/`
- `/about/`
- `/privacy/`
- `/terms/`

## Launch capabilities shared across the editor
- spreadsheet-like data grid
- manual editing
- paste from Excel/Google Sheets
- CSV upload
- XLSX upload
- live graph update
- graph title
- axis titles where relevant
- series names
- legend on/off
- grid on/off where relevant
- basic color/style selection
- PNG export
- SVG export
- IndexedDB local save
- saved-project reopen on the same device
- responsive layout

## Tool-specific behavior

### Bar Graph Maker
- categorical labels + one or more numeric series
- grouped bars
- stacking can be added if cleanly supported

### Line Graph Maker
- one or more numeric series
- multiple-line support should be possible from shared series handling

### Pie Chart Maker
- one categorical label column + one numeric value series
- friendly recovery when data has multiple series

### XY Graph Maker
- explicit X and Y columns
- point/line display appropriate to generic XY intent

### Scatter Plot Maker
- X/Y data
- trendline
- regression equation
- R²
- correlation where statistically appropriate

### Box Plot Maker
- raw numeric data input
- compute quartiles, median, IQR, whiskers, outliers
- calculations require unit tests

### Radar Chart Maker
- categories + multiple series where supported

### Histogram Maker
- raw numeric data
- sensible automatic bins
- manual bin settings may be progressive/advanced

### Dot Plot Maker
- one selected numeric column of raw observations
- repeated values stack vertically by frequency
- true numeric X-axis spacing
- minimal series and dot-size controls

### Supply and Demand Graph Maker
- explicit quantity, demand, and supply column mapping
- true numeric quantity axis with two connected curves
- exact or interpolated equilibrium detection within the supplied range
- no fabricated out-of-range equilibrium

## Phase 2 targets
- `/multiple-line-graph-maker/`
- `/error-bar-graph-maker/`
- `/normal-distribution-graph-maker/`
- `/line-of-best-fit-graph-maker/`

Standard-deviation-graph intent belongs on `/error-bar-graph-maker/` (DEC-040). Use the same URL for both workflows.

## Explicitly out of V1
- user accounts
- backend database
- cloud sync
- real-time collaboration
- public project galleries
- AI APIs
- unrestricted / Desmos-like calculator (bounded explicit equation graphing approved in DEC-018)
- network graph editor
- crochet/cross-stitch tools
- programmatic thin SEO page generation
- dozens of template pages


## Approved equation/XY extension — DEC-018
Add a working `/equation-graph-maker/` for explicit real-valued functions, using the shared editor, local worker evaluation, multiple expressions, pan/zoom and existing PNG/SVG export. Integrate coordinate-plane mode into XY instead of creating a second coordinate page. Scatter gains linear trendline and R². See DEC-018 and the SEO map for scope and URL ownership.

## Approved tree extension — DEC-019
A simple hierarchy tool at `/tree-graph-maker/`: node labels and parents, automatic layout, left-to-right/top-to-bottom direction, local autosave, JSON backups, and PNG/SVG export. Exactly one root, up to 50 nodes and 10 levels. No general network editor, probability calculation, or genealogy model.

## Approved supply-demand extension — DEC-022
Six scenario presets, price schedules, optional horizontal shifts and baseline comparison, monochrome styling and bounded linear coefficients sampled into the existing table. Existing inverse tables remain the migration default.
