import { createErrorBarSamples } from '../graph/statistics/errorBars';
import { createTreeSampleData } from '../graph/transforms/tree';
import type { GraphEditorConfig } from '../graph/configs/editor';

export interface ToolPageFeature {
  description: string;
  title: string;
}

export interface ToolPageFaq {
  answer: string;
  link?: { href: string; label: string };
  question: string;
}

export interface RelatedTool {
  description: string;
  href: string;
  name: string;
}

export interface ToolPageConfig {
  exampleImage?: { src: string; alt: string };
  connectedSchema?: boolean;
  alternateName?: string[];
  additionalSections?: Array<{
    id: string;
    intro: string;
    items: Array<{ description: string; title: string }>;
    title: string;
  }>;
  beforeComparisonSections?: Array<{
    id: string;
    intro: string;
    items: Array<{ description: string; title: string }>;
    title: string;
  }>;
  canonical: string;
  comparison: {
    first: { body: string; title: string };
    intro: string;
    second: { body: string; title: string };
    title: string;
  };
  definition: string[];
  definitionLink?: { before: string; href: string; label: string; after: string };
  editor: GraphEditorConfig;
  example: {
    caption: string;
    headers: string[];
    rows: string[][];
    walkthrough?: { title: string; steps: string[]; action: string };
  };
  faqs: ToolPageFaq[];
  features: ToolPageFeature[];
  h1: string;
  howTo: Array<{ description: string; title: string }>;
  intro: string;
  metaDescription: string;
  relatedHeading?: string;
  relatedTools: RelatedTool[];
  sectionHeadings: {
    definition: string;
    example: string;
    faq: string;
    faqIntro: string;
    features: string;
    howTo: string;
  };
  slug: string;
  title: string;
  useCases?: {
    intro: string;
    items: Array<{ description: string; title: string }>;
    title: string;
  };
}

const xySampleData = {
  columns: [
    { id: 'column-1', kind: 'number', name: 'X' },
    { id: 'column-2', kind: 'number', name: 'Y' },
  ],
  rows: [
    { cells: ['1', '2'], id: 'row-1' },
    { cells: ['2', '5'], id: 'row-2' },
    { cells: ['3', '4'], id: 'row-3' },
    { cells: ['4', '8'], id: 'row-4' },
    { cells: ['5', '7'], id: 'row-5' },
  ],
} as const;

const scatterSampleData = {
  columns: [
    { id: 'column-1', kind: 'number', name: 'Hours Studied' },
    { id: 'column-2', kind: 'number', name: 'Exam Score' },
  ],
  rows: [
    { cells: ['1', '52'], id: 'row-1' },
    { cells: ['2', '57'], id: 'row-2' },
    { cells: ['2.5', '63'], id: 'row-3' },
    { cells: ['4', '68'], id: 'row-4' },
    { cells: ['5', '74'], id: 'row-5' },
    { cells: ['6.5', '81'], id: 'row-6' },
    { cells: ['7', '85'], id: 'row-7' },
    { cells: ['8', '91'], id: 'row-8' },
  ],
} as const;

const barSampleData = {
  columns: [
    { id: 'column-1', kind: 'label', name: 'Category' },
    { id: 'column-2', kind: 'number', name: 'Sales' },
    { id: 'column-3', kind: 'number', name: 'Profit' },
  ],
  rows: [
    { cells: ['Jan', '120', '32'], id: 'row-1' },
    { cells: ['Feb', '180', '49'], id: 'row-2' },
    { cells: ['Mar', '240', '71'], id: 'row-3' },
    { cells: ['Apr', '210', '63'], id: 'row-4' },
  ],
} as const;

const lineSampleData = {
  columns: [
    { id: 'column-1', kind: 'label', name: 'Date' },
    { id: 'column-2', kind: 'number', name: 'Product A Sales' },
    { id: 'column-3', kind: 'number', name: 'Product B Sales' },
  ],
  rows: [
    { cells: ['2026-01-01', '620', '580'], id: 'row-1' },
    { cells: ['2026-01-05', '710', '640'], id: 'row-2' },
    { cells: ['2026-01-10', '760', '700'], id: 'row-3' },
    { cells: ['2026-01-20', '820', '740'], id: 'row-4' },
    { cells: ['2026-02-01', '870', '810'], id: 'row-5' },
    { cells: ['2026-02-10', '840', '790'], id: 'row-6' },
    { cells: ['2026-03-01', '940', '880'], id: 'row-7' },
  ],
} as const;

const pieSampleData = {
  columns: [
    { id: 'column-1', kind: 'label', name: 'Category' },
    { id: 'column-2', kind: 'number', name: 'Value' },
  ],
  rows: [
    { cells: ['Product A', '40'], id: 'row-1' },
    { cells: ['Product B', '30'], id: 'row-2' },
    { cells: ['Product C', '20'], id: 'row-3' },
    { cells: ['Product D', '10'], id: 'row-4' },
  ],
} as const;

const boxPlotSampleData = {
  columns: [
    { id: 'column-1', kind: 'number', name: 'Class A' },
    { id: 'column-2', kind: 'number', name: 'Class B' },
  ],
  rows: [
    { cells: ['72', '81'], id: 'row-1' },
    { cells: ['84', '76'], id: 'row-2' },
    { cells: ['67', '89'], id: 'row-3' },
    { cells: ['91', '92'], id: 'row-4' },
    { cells: ['76', '78'], id: 'row-5' },
    { cells: ['88', '85'], id: 'row-6' },
    { cells: ['94', '90'], id: 'row-7' },
    { cells: ['71', '74'], id: 'row-8' },
    { cells: ['82', '87'], id: 'row-9' },
    { cells: ['79', '80'], id: 'row-10' },
  ],
} as const;

const radarSampleData = {
  columns: [
    { id: 'column-1', kind: 'label', name: 'Metric' },
    { id: 'column-2', kind: 'number', name: 'Team A' },
    { id: 'column-3', kind: 'number', name: 'Team B' },
  ],
  rows: [
    { cells: ['Speed', '80', '70'], id: 'row-1' },
    { cells: ['Quality', '90', '85'], id: 'row-2' },
    { cells: ['Cost', '65', '78'], id: 'row-3' },
    { cells: ['Support', '88', '82'], id: 'row-4' },
    { cells: ['Reliability', '92', '89'], id: 'row-5' },
  ],
} as const;

const histogramSampleData = {
  columns: [
    { id: 'column-1', kind: 'number' as const, name: 'Score' },
  ],
  rows: [
    { cells: ['72'], id: 'row-1' },
    { cells: ['84'], id: 'row-2' },
    { cells: ['67'], id: 'row-3' },
    { cells: ['91'], id: 'row-4' },
    { cells: ['76'], id: 'row-5' },
    { cells: ['88'], id: 'row-6' },
    { cells: ['94'], id: 'row-7' },
    { cells: ['71'], id: 'row-8' },
    { cells: ['82'], id: 'row-9' },
    { cells: ['79'], id: 'row-10' },
    { cells: ['65'], id: 'row-11' },
    { cells: ['86'], id: 'row-12' },
    { cells: ['90'], id: 'row-13' },
    { cells: ['74'], id: 'row-14' },
    { cells: ['81'], id: 'row-15' },
  ],
};

const dotPlotSampleData = {
  columns: [
    { id: 'column-1', kind: 'number' as const, name: 'Value' },
  ],
  rows: ['12', '14', '14', '15', '15', '15', '16', '17', '17', '18', '18', '18', '18', '19', '20', '20', '21', '22', '22', '24']
    .map((value, index) => ({ cells: [value], id: `row-${index + 1}` })),
};

const supplyDemandSampleData = {
  columns: [
    { id: 'column-1', kind: 'number' as const, name: 'Quantity' },
    { id: 'column-2', kind: 'number' as const, name: 'Demand' },
    { id: 'column-3', kind: 'number' as const, name: 'Supply' },
  ],
  rows: [
    ['10', '90', '20'],
    ['20', '80', '30'],
    ['30', '70', '40'],
    ['40', '60', '50'],
    ['50', '50', '60'],
    ['60', '40', '70'],
    ['70', '30', '80'],
  ].map((cells, index) => ({ cells, id: `row-${index + 1}` })),
};

export const xyToolPageConfig = {
  exampleImage: {
    src: '/images/examples/xy-graph-maker.svg',
    alt: 'XY graph connecting three points in each of two series, Y1 and Y2, at X values −2, 0, and 3.',
  },
  canonical: '/xy-graph-maker/',
  comparison: {
    first: {
      body: 'Choose an XY graph when numeric X spacing and the path between points matter. X values such as 1, 2 and 10 keep their unequal spacing even when connected. Points join in table order, so arrange rows in the sequence you want to draw.',
      title: 'Use an XY graph',
    },
    intro: 'Both charts use paired numeric values. The difference is whether the sequence between points carries meaning.',
    second: {
      body: 'Choose a scatter plot for independent observations, clusters or outliers. Use Scatter Plot Maker to add a linear trendline, regression equation and R². Leave observations unconnected when there is no meaningful path between them.',
      title: 'Use a scatter plot',
    },
    title: 'When to use XY vs Scatter',
  },
  definition: [
    'An XY graph places numeric X values on the horizontal axis and numeric Y values on the vertical axis. This XY plotter can draw one or more Y series against a shared X column. Each row supplies one coordinate pair per series.',
    'Unlike a category chart, the spacing on both axes is proportional to the numbers. Use it to plot X and Y coordinates, compare measurements or draw ordered paths. Put the input or independent variable on X and the measured response on Y when that fits your experiment; label axes with units such as Time (s) and Distance (m).',
  ],
  editor: {
    graphType: 'xy',
    initialSettings: {
      showValueLabels: false,
      title: 'Y by X',
      xAxisTitle: 'X',
      xyConnectPoints: true,
      yAxisTitle: 'Y',
    },
    sampleData: {
      columns: xySampleData.columns.map((column) => ({ ...column })),
      rows: xySampleData.rows.map((row) => ({ ...row, cells: [...row.cells] })),
    },
    slug: '/xy-graph-maker/',
  },
  example: {
    caption: 'Paste these three columns to compare two Y series against one shared X column. The first row plots (-2, -4) for Y1 and (-2, 3) for Y2. Zero and positive coordinates work the same way. This worked example is separate from the initial sample above.',
    headers: ['X', 'Y1', 'Y2'],
    rows: [['-2', '-4', '3'], ['0', '0', '5'], ['3', '6', '7']],
    walkthrough: {
      title: 'Plot the X and Y coordinates in this table',
      steps: [
        'Read each row across: X comes first. The first row gives the Y1 point (-2, -4) and the Y2 point (-2, 3). Both points share X = -2, but sit at different heights.',
        'Locate (-2, -4) by moving 2 units left of the origin and 4 units down. The other Y1 points are (0, 0) and (3, 6). From X = 0 to X = 3, the horizontal gap is 3 units; from X = -2 to X = 0, it is 2 units.',
        'Copy the table with its headers and paste it into the first X cell above. Each Y column becomes its own series. Leave Connect points on for a path in row order, or turn it off for separate points. Use Customize → Coordinate plane to include the origin.',
      ],
      action: 'Back to graph editor',
    },
  },
  faqs: [
    {
      answer: 'Yes. The XY graph maker is free to use, requires no signup, and does not add a watermark to exported graphs.',
      question: 'Is the XY graph maker free?',
    },
    {
      answer: 'Use one numeric X column followed by one or more numeric Y columns, for example X, Y1 and Y2. Each row pairs the shared X value with each Y value. Use Add series for another Y column, then name and color it in the editor. Blank or invalid pairs are not plotted; connected paths leave a gap at missing values.',
      question: 'How should I arrange X and Y data?',
    },
    {
      answer: 'Yes. Turn off Connect points above the preview to display the coordinate pairs as unconnected points.',
      question: 'Can I make an XY graph without connecting the points?',
    },
    {
      answer: 'Yes. Upload a CSV or XLSX file, or paste a table copied from Excel or Google Sheets. Processing happens in your browser.',
      question: 'Can I import data from Excel or CSV?',
    },
    {
      answer: 'Use XY for coordinate plotting and ordered paths with true numeric spacing. Use Scatter Plot Maker for independent observations and linear regression with R². Both plot numeric X/Y pairs; choose based on the job you need to do.',
      question: 'What is the difference between an XY graph and a scatter plot?',
    },
    {
      question: 'Can I plot negative coordinates on a four-quadrant plane?',
      answer: 'Yes. Enter positive, negative or zero coordinates. Open Customize and choose Coordinate plane for a -10 to 10 grid with axes crossing at the origin and equal unit scale. Adjust the axis minimum, maximum and grid spacing, then choose Apply axes. Keep zero inside both ranges to show the origin.',
    },
    {
      question: 'How do I label points or click to plot coordinates?',
      answer: 'Choose Add point names and enter names such as A or B in the table. In Customize, turn on Show value labels to display names and coordinates. Enable Click to plot to add a point to the first Y series; Snap to grid uses the chosen grid spacing, or whole units when spacing is automatic. You can always enter or edit coordinates in the table.',
    },
    {
      question: 'Can I enter an equation instead of coordinate pairs?',
      answer: 'Use Equation Graph Maker in Related graph makers below to type a formula such as y = 2x + 3 or y = x² directly. This XY tool plots coordinate pairs you enter, paste or import; it does not calculate an equation from the table.',
    },
    {
      question: 'Should I download PNG or SVG?',
      answer: 'Choose PNG for slides, documents or sharing on the web. Choose SVG when you need a scalable graphic that stays sharp as it is resized. Print graph opens the browser print view with the title and graph.',
    },
  ],
  features: [
    { title: 'Connected paths with numeric spacing', description: 'Join points in table order, including unequal X intervals, or switch to separate points.' },
    { title: 'Multiple Y series', description: 'Compare several Y columns against one shared X column, with names, colors and visibility controls.' },
    { title: 'Adjustable coordinate plane', description: 'Set axis bounds, grid spacing and origin axes. Use equal unit scale for coordinate diagrams.' },
    { title: 'Point names and click-to-plot', description: 'Label points with names and coordinates, or add points to the first series by clicking or tapping the grid.' },
    { title: 'Private spreadsheet imports', description: 'Paste from Excel or Google Sheets, or upload CSV/XLSX files. Processing stays in your browser.' },
    { title: 'Download or print', description: 'Export PNG for slides and web use, SVG for scalable graphics, or print the graph.' },
  ],
  h1: 'XY Graph Maker',
  howTo: [
    { title: 'Add X and Y values', description: 'Enter one X column and one or more Y columns. Type, paste a spreadsheet table, or upload CSV/XLSX. Name axes with units that match your data.' },
    { title: 'Choose how points display', description: 'Connect points in table order or show them separately. Open Customize for axis bounds, grid spacing, coordinate-plane mode and point labels.' },
    { title: 'Customize and export', description: 'Name and color your series. Download PNG for slides or the web, choose SVG for scalable graphics, or select Print graph.' },
  ],
  intro: 'Plot X and Y coordinates online. Enter or paste coordinate pairs, connect points in table order, and download your graph as PNG or SVG.',
  metaDescription: 'Paste X and Y coordinates from a spreadsheet, plot or connect your points, and download a PNG or SVG. Free to use, with no signup.',
  relatedTools: [
    { name: 'Equation Graph Maker', description: 'Enter a mathematical expression instead of coordinate pairs.', href: '/equation-graph-maker/' },
    { name: 'Scatter Plot Maker', description: 'Plot independent observations and explore relationships between two variables.', href: '/scatter-plot-maker/' },
    { name: 'Line Graph Maker', description: 'Show changes and trends across categories or dates.', href: '/line-graph-maker/' },
    { name: 'Supply and Demand Graph Maker', description: 'Map quantity, demand, and supply curves and estimate their equilibrium.', href: '/supply-and-demand-graph-maker/' },
    { name: 'Bar Graph Maker', description: 'Compare numeric values across named categories.', href: '/bar-graph-maker/' },
  ],
  sectionHeadings: {
    definition: 'What is an XY graph?',
    example: 'Example XY dataset',
    faq: 'XY graph maker FAQ',
    faqIntro: 'Answers to common questions about plotting paired numeric data.',
    features: 'XY graph maker features',
    howTo: 'How to make an XY graph',
  },
  slug: '/xy-graph-maker/',
  title: 'XY Graph Maker — Plot X and Y Values Online | GraphMaker',
  useCases: {
    title: 'When to use an XY graph',
    intro: 'Use XY graphs when the numeric coordinates and the order of measurements matter.',
    items: [
      { title: 'Trace an ordered path', description: 'Connect coordinates in table order to show a measured sequence.' },
      { title: 'Plot irregular intervals', description: 'Keep unequal numeric X intervals proportional instead of treating them as categories.' },
      { title: 'Show separate coordinates', description: 'Turn off Connect points when each numeric pair should stand alone.' },
    ],
  },
} satisfies ToolPageConfig;

export const scatterToolPageConfig = {
  exampleImage: {
    src: '/images/examples/scatter-plot-maker.svg',
    alt: 'Scatter plot of eight observations showing exam scores rising from 52 to 91 as study time increases from 1 to 8 hours.',
  },
  canonical: '/scatter-plot-maker/',
  comparison: {
    first: {
      body: 'Use a scatter plot when every X/Y pair is an independent observation. Separate points make clusters, gaps, unusual observations, and possible relationships easier to see.',
      title: 'Use a scatter plot',
    },
    intro: 'Both charts use numeric axes and paired values, but they communicate different relationships between observations.',
    second: {
      body: 'Use an XY graph when the order between X values matters and connecting consecutive points helps explain a path, measurement sequence, or changing response.',
      title: 'Use an XY graph',
    },
    title: 'Scatter Plot vs XY Graph',
  },
  definition: [
    'A scatter plot displays paired numeric observations as separate points on two value axes. The horizontal position comes from the X value and the vertical position comes from the Y value.',
    'Because points are not connected, the chart emphasizes the overall pattern of the observations rather than a sequence between them. This makes it useful for spotting association, clusters, spread, and outliers.',
  ],
  editor: {
    graphType: 'scatter',
    initialSettings: {
      showLegend: false,
      showValueLabels: false,
      title: 'Exam Score by Hours Studied',
      xAxisTitle: 'Hours Studied',
      yAxisTitle: 'Exam Score',
    },
    sampleData: {
      columns: scatterSampleData.columns.map((column) => ({ ...column })),
      rows: scatterSampleData.rows.map((row) => ({ ...row, cells: [...row.cells] })),
    },
    slug: '/scatter-plot-maker/',
  },
  example: {
    caption: 'Each row represents one student. Paste the two columns with their headers, or choose Load example in the editor. Hours Studied maps to X and Exam Score maps to Y.',
    headers: ['Hours Studied', 'Exam Score'],
    rows: scatterSampleData.rows.map((row) => [...row.cells]),
  },
  faqs: [
    {
      answer: 'Yes. You can create and export a scatter plot for free without signing up or adding a watermark.',
      question: 'Is the scatter plot maker free?',
    },
    {
      answer: 'Use at least two numeric columns. Choose which column supplies X values and which supplies Y values in the mapping controls above the preview.',
      question: 'How do I choose the X and Y columns?',
    },
    {
      answer: 'Yes. Paste a table or upload CSV and XLSX files. The editor maps valid numeric pairs and reports rows with missing or invalid values.',
      question: 'Can I import scatter data from Excel or CSV?',
    },
    {
      answer: 'Scatter plots leave independent observations unconnected. XY graphs are useful when ordered points form a meaningful sequence or path.',
      question: 'What is the difference between a scatter plot and an XY graph?',
    },
    {
      answer: 'Yes. The results below the preview show the least-squares equation and R². Enable Linear trendline and R² to draw the fit. Correlation calculations are not included. Constant X cannot be fitted; R² is undefined for constant Y.',
      question: 'Does this tool calculate a trendline or correlation?',
    },
    {
      question: 'How do I find the regression equation from a data table?',
      answer: 'Paste the paired values and check the X and Y mapping. Read the equation, slope and intercept under Line of best fit results. Expand Show calculation to see the steps for your data.',
    },
    {
      question: 'What does R² mean on a scatter plot?',
      answer: 'R² is the share of observed Y variation accounted for by the fitted line. For example, R² = 0.80 means the line accounts for 80% of the observed variation in Y.',
    },
  ],
  features: [
    { title: 'Explicit X/Y mapping', description: 'Choose which numeric columns appear on the horizontal and vertical axes.' },
    { title: 'Header-aware tooltips', description: 'Point tooltips use the actual column names from your data.' },
    { title: 'Many observations', description: 'Plot multiple coordinate pairs with adaptive point sizing for larger datasets.' },
    { title: 'Local processing', description: 'Pasted and uploaded data stays in your browser.' },
    { title: 'CSV and Excel import', description: 'Upload CSV or XLSX files, or paste directly from a spreadsheet.' },
    { title: 'PNG and SVG export', description: 'Download a clean image for reports, slides, and assignments.' },
  ],
  h1: 'Scatter Plot Maker',
  howTo: [
    { title: 'Add paired numeric data', description: 'Enter two or more numeric columns, paste a table, or upload CSV or Excel data.' },
    { title: 'Map X and Y', description: 'Check the detected columns above the preview. To change them, open Customize and use the X column and Y column selectors under Scatter columns.' },
    { title: 'Add a line of best fit and export', description: 'Read the equation and R² below the preview. Turn on Linear trendline and R² to draw the line. Download PNG or SVG for the chart, CSV for the data, or a project backup to reopen your work.' },
  ],
  intro: 'Paste paired X and Y values or upload a CSV or Excel file. Add a line of best fit to see its equation and R², then download your scatter plot as PNG or SVG.',
  metaDescription: 'Make a free scatter plot with a line of best fit, equation, and R². Paste numeric X and Y data or upload CSV or Excel, then export PNG or SVG.',
  relatedTools: [
    { name: 'Equation Graph Maker', description: 'Enter a mathematical expression instead of coordinate pairs.', href: '/equation-graph-maker/' },
    { name: 'XY Graph Maker', description: 'Plot paired numeric values and optionally connect consecutive points.', href: '/xy-graph-maker/' },
    { name: 'Line Graph Maker', description: 'Show changes and trends across categories or dates.', href: '/line-graph-maker/' },
    { name: 'Bar Graph Maker', description: 'Compare numeric values across named categories.', href: '/bar-graph-maker/' },
  ],
  sectionHeadings: {
    definition: 'What is a scatter plot?',
    example: 'Example scatter data',
    faq: 'Scatter plot maker FAQ',
    faqIntro: 'Answers to common questions about plotting paired observations.',
    features: 'Scatter plot maker features',
    howTo: 'How to make a scatter plot',
  },
  slug: '/scatter-plot-maker/',
  title: 'Free Scatter Plot Maker with Line of Best Fit | GraphMaker',
  useCases: {
    intro: 'Scatter plots work best when each coordinate pair is a separate observation and you want to understand the overall pattern.',
    items: [
      { title: 'Compare two measurements', description: 'Explore how values such as height and weight vary together.' },
      { title: 'Inspect experiments', description: 'Plot an input against a measured response without implying a connected sequence.' },
      { title: 'Find clusters and outliers', description: 'See dense groups, gaps, and observations that sit away from the rest.' },
    ],
    title: 'When to use a scatter plot',
  },
} satisfies ToolPageConfig;

export const barToolPageConfig = {
  definitionLink: {
    before: 'If your bars compare means, use the ', href: '/error-bar-graph-maker/',
    label: 'Error Bar Graph Maker', after: ' to show how much the observations vary.',
  },
  connectedSchema: true,
  alternateName: ['Bar Chart Maker'],
  canonical: '/bar-graph-maker/',
  comparison: {
    first: {
      body: 'A bar graph can place categories on either axis. Horizontal bars are especially useful when category names are long or when ranked comparisons need more room.',
      title: 'Bar graph',
    },
    intro: 'The terms are often used interchangeably, but orientation is the practical distinction most people mean.',
    second: {
      body: 'A column chart is a vertical bar graph: categories run along the horizontal axis and values rise upward. The default editor view uses this familiar layout.',
      title: 'Column chart',
    },
    title: 'Bar Graph vs Column Chart',
  },
  definition: [
    'A bar graph compares numeric values across distinct categories. Each bar starts from a common baseline, so differences in length or height are easy to compare.',
    'When the table contains multiple numeric columns, this bar graph creator places the series side by side as grouped bars. That makes related measures such as sales and profit readable without stacking their values.',
  ],
  editor: {
    graphType: 'bar',
    initialSettings: {
      orientation: 'vertical',
      showLegend: true,
      showValueLabels: true,
      title: 'Monthly Sales and Profit',
      xAxisTitle: 'Category',
      yAxisTitle: 'Value',
    },
    sampleData: {
      columns: barSampleData.columns.map((column) => ({ ...column })),
      rows: barSampleData.rows.map((row) => ({ ...row, cells: [...row.cells] })),
    },
    slug: '/bar-graph-maker/',
  },
  example: {
    caption: 'The first column supplies category labels. Every following numeric column becomes a separate grouped bar series.',
    headers: ['Category', 'Sales', 'Profit'],
    rows: barSampleData.rows.map((row) => [...row.cells]),
  },
  faqs: [
    {
      answer: 'Yes. This free bar chart maker works in your browser without signup and exports graphs without a watermark.',
      question: 'Is this bar graph maker free?',
    },
    {
      answer: 'Put category names in the first column and one or more numeric series in the columns that follow. The online bar graph maker detects that structure automatically.',
      question: 'How should I arrange bar graph data?',
    },
    {
      answer: 'Yes. Add one numeric column per series. For double or clustered comparisons, use the',
      link: { href: '/grouped-bar-chart-maker/', label: 'Grouped Bar Chart Maker' },
      question: 'Can I create grouped bars with multiple series?',
    },
    {
      answer: 'Yes. Paste a table copied from a spreadsheet or upload CSV and XLSX files. Your data is processed locally in the browser.',
      question: 'Can I import data from Excel or CSV?',
    },
    {
      answer: 'Value labels are hidden automatically when a dataset has more than 15 categories, reducing overlap while tooltips keep individual values available.',
      question: 'What happens with a large dataset?',
    },
  ],
  features: [
    { title: 'Vertical or horizontal bars', description: 'Switch the bar orientation to suit your category labels and layout.' },
    { title: 'Automatic series legend', description: 'Use actual column headers to identify each series when the table contains more than one.' },
    { title: 'Live updates', description: 'See the graph change immediately as you edit, paste, or replace table values.' },
    { title: 'Readable large datasets', description: 'Reduce crowded axis ticks and hide value labels automatically when the table grows.' },
    { title: 'CSV and Excel import', description: 'Upload CSV or XLSX files, or paste directly from Excel and Google Sheets.' },
    { title: 'PNG and SVG export', description: 'Download a clean graph for reports, presentations, and assignments.' },
  ],
  h1: 'Bar Graph Maker',
  howTo: [
    { title: 'Add categories and values', description: 'Type into the sample table, paste spreadsheet data, or upload a CSV or Excel file.' },
    { title: 'Compare one or more series', description: 'Keep category names in the first column and add a numeric column for each measure you want to compare.' },
    { title: 'Customize and export', description: 'Edit the title, axes, colors, labels, and orientation, then download the graph as PNG or SVG.' },
  ],
  intro: 'Use this free bar chart maker to compare categories with no signup. Enter, paste, or upload data and display multiple numeric series in a clear bar chart.',
  metaDescription: 'Create a bar graph online for free. Paste data or import CSV and Excel files, compare multiple series, and export PNG or SVG with no signup.',
  relatedTools: [
    { name: 'Grouped Bar Chart Maker', description: 'Compare two or more datasets with double, clustered, or side-by-side bars.', href: '/grouped-bar-chart-maker/' },
    { name: 'Stacked Bar Graph Maker', description: 'Compare totals and component values with segmented bars.', href: '/stacked-bar-graph-maker/' },
    { name: 'Horizontal Bar Chart Maker', description: 'Compare ranked categories with sideways bars and readable labels.', href: '/horizontal-bar-graph-maker/' },
    { name: 'Line Chart Maker', description: 'Show changes and trends across categories or dates.', href: '/line-graph-maker/' },
    { name: 'Tree Diagram Maker', description: 'Show parent–child hierarchies instead of comparing numeric values.', href: '/tree-graph-maker/' },
  ],
  sectionHeadings: {
    definition: 'What is a bar graph?',
    example: 'Example bar graph data',
    faq: 'Bar graph maker FAQ',
    faqIntro: 'Answers to common questions about creating bar graphs from category data.',
    features: 'Bar graph maker features',
    howTo: 'How to make a bar graph',
  },
  slug: '/bar-graph-maker/',
  title: 'Bar Graph Maker — Free Online Bar Chart Creator | GraphMaker',
  useCases: {
    intro: 'Bar graphs work best when you need to compare amounts across separate names, groups, or time periods.',
    items: [
      { title: 'Compare categories', description: 'Show differences between products, regions, teams, survey answers, or other named groups.' },
      { title: 'Compare several measures', description: 'Place related series such as sales and profit next to each other for each category.' },
      { title: 'Present discrete periods', description: 'Compare totals for months, quarters, or years when the emphasis is on separate values rather than a continuous trend.' },
    ],
    title: 'When to use a bar graph',
  },
} satisfies ToolPageConfig;

export const lineToolPageConfig = {
  alternateName: ['Line Chart Maker'],
  additionalSections: [
    {
      id: 'multiple-line-graphs',
      intro: 'A multiple line graph uses the same horizontal scale for two or more numeric series, making differences in direction, timing, and magnitude easier to compare.',
      items: [
        { title: 'One column per line', description: 'Keep dates or categories in the first column, then add one numeric column for every line you want to plot.' },
        { title: 'Headers become legend labels', description: 'Names such as Product A Sales and Product B Sales appear in the legend and tooltips, so each line stays identifiable.' },
        { title: 'Control visible series', description: 'Use the shared customization controls or legend to focus on the lines that matter without changing your source table.' },
      ],
      title: 'Multiple line graphs',
    },
  ],
  canonical: '/line-graph-maker/',
  comparison: {
    first: {
      body: 'Use a line graph when order and continuity matter. Connecting values makes direction, turning points, and the rate of change easier to follow across dates or ordered categories.',
      title: 'Use a line graph',
    },
    intro: 'Both charts compare values, but they emphasize different relationships in the data.',
    second: {
      body: 'Use a bar graph when the main job is comparing separate categories. Bar length supports direct magnitude comparisons without implying continuity between adjacent groups.',
      title: 'Use a bar graph',
    },
    title: 'Line Graph vs Bar Graph',
  },
  definition: [
    'A line graph connects numeric observations across an ordered horizontal scale. It is especially useful for showing how one or more measurements change over time.',
    'This line graph creator detects valid dates and spaces them on a true time axis. For named categories, it keeps evenly spaced category positions instead. Each numeric column becomes its own line.',
  ],
  editor: {
    graphType: 'line',
    initialSettings: {
      showLegend: true,
      showValueLabels: true,
      title: 'Product Sales Over Time',
      xAxisTitle: 'Date',
      yAxisTitle: 'Count',
    },
    sampleData: {
      columns: lineSampleData.columns.map((column) => ({ ...column })),
      rows: lineSampleData.rows.map((row) => ({ ...row, cells: [...row.cells] })),
    },
    slug: '/line-graph-maker/',
  },
  example: {
    caption: 'The first column contains dates. Product A Sales and Product B Sales use comparable units and scales on the same true time axis.',
    headers: lineSampleData.columns.map((column) => column.name),
    rows: lineSampleData.rows.map((row) => [...row.cells]),
  },
  faqs: [
    {
      answer: 'Yes. This free line graph maker works without signup and exports clean graphs without a watermark.',
      question: 'Is this line graph maker free?',
    },
    {
      answer: 'Use dates or ordered category labels in the first column and numeric values in the columns that follow. The online line graph maker chooses a time or category axis automatically.',
      question: 'How should I arrange line graph data?',
    },
    {
      answer: 'Yes. Add a numeric column for each line. The sample compares Product A Sales and Product B Sales in the same units on one shared Y axis. Column headers become legend labels and tooltips; use comparable scales for a readable comparison.',
      question: 'Can I create a graph with multiple lines?',
    },
    {
      answer: 'Valid date and date-time values use a proportional time axis, so a ten-day gap is displayed wider than a one-day gap. The first and last dates remain explicit axis bounds.',
      question: 'Does the graph use real spacing between dates?',
    },
    {
      answer: 'Yes. Paste spreadsheet data or upload CSV and XLSX files. The line graph generator processes the data locally in your browser.',
      question: 'Can I import data from Excel or CSV?',
    },
  ],
  features: [
    { title: 'True time axis', description: 'Detect valid dates and preserve proportional spacing between irregular observations.' },
    { title: 'Category support', description: 'Use evenly spaced labels when the first column contains named or ordered categories.' },
    { title: 'Multiple series', description: 'Turn every numeric column into a separate line with clear header-based legend labels.' },
    { title: 'Readable large datasets', description: 'Reduce tick density and hide point and value labels automatically as datasets grow.' },
    { title: 'CSV and Excel import', description: 'Upload CSV or XLSX files, or paste directly from Excel and Google Sheets.' },
    { title: 'PNG and SVG export', description: 'Download a polished graph for reports, presentations, and assignments.' },
  ],
  h1: 'Line Graph Maker',
  howTo: [
    { title: 'Add dates or categories', description: 'Enter values manually, paste a spreadsheet table, or upload CSV or Excel data.' },
    { title: 'Add one or more series', description: 'Place each measurement in its own numeric column and use clear headers for legend labels.' },
    { title: 'Customize and export', description: 'Adjust titles, grid, colors, and labels, then download the result as PNG or SVG.' },
  ],
  intro: 'Use this free line chart maker to plot dates or categories, compare multiple numeric series, and see your line graph update live. No signup required.',
  metaDescription: 'Create a line graph online for free. Plot dates on a true time axis, compare multiple series, import CSV or Excel, and export PNG or SVG.',
  relatedTools: [
    { name: 'Bar Chart Maker', description: 'Compare numeric values across separate named categories.', href: '/bar-graph-maker/' },
    { name: 'XY Graph Maker', description: 'Plot paired numeric values and optionally connect consecutive points.', href: '/xy-graph-maker/' },
    { name: 'Supply and Demand Graph Maker', description: 'Draw economics curves against quantity and identify an in-range equilibrium.', href: '/supply-and-demand-graph-maker/' },
    { name: 'Scatter Plot Maker', description: 'Plot independent numeric observations without connecting lines.', href: '/scatter-plot-maker/' },
  ],
  sectionHeadings: {
    definition: 'What is a line graph?',
    example: 'Example line graph data',
    faq: 'Line graph maker FAQ',
    faqIntro: 'Answers to common questions about time axes, categories, and multiple line series.',
    features: 'Line graph maker features',
    howTo: 'How to make a line graph',
  },
  slug: '/line-graph-maker/',
  title: 'Line Graph Maker — Multiple Line Charts Online | GraphMaker',
  useCases: {
    intro: 'Line graphs work best for ordered observations where the path between values helps explain change.',
    items: [
      { title: 'Track change over time', description: 'Show daily, monthly, quarterly, or yearly measurements on a proportional date scale.' },
      { title: 'Compare trends', description: 'See whether several metrics rise, fall, converge, or diverge across the same period.' },
      { title: 'Follow an ordered sequence', description: 'Connect measurements across stages or other ordered categories when continuity matters.' },
    ],
    title: 'When to use a line graph',
  },
} satisfies ToolPageConfig;

export const pieToolPageConfig = {
  canonical: '/pie-chart-maker/',
  comparison: {
    first: {
      body: 'Use a pie chart when one numeric series forms a meaningful whole and a small number of slices makes the largest and smallest shares easy to recognize.',
      title: 'Use a pie chart',
    },
    intro: 'Both charts compare categories, but a pie chart emphasizes share of a whole while a bar graph supports more precise comparisons.',
    second: {
      body: 'Use a bar graph for many categories, close values, negative numbers, or comparisons that do not add up to a meaningful total.',
      title: 'Use a bar graph',
    },
    title: 'Pie Chart vs Bar Graph',
  },
  definition: [
    'A pie chart divides one total into proportional slices. Each category supplies a label, and its numeric value determines its share of the complete circle.',
    'This pie graph maker calculates percentages automatically from the selected value column. It works best with a small number of nonnegative categories whose values represent parts of one whole.',
  ],
  editor: {
    graphType: 'pie',
    initialSettings: {
      showLegend: true,
      showValueLabels: true,
      title: 'Product Share',
      xAxisTitle: 'Category',
      yAxisTitle: 'Value',
    },
    sampleData: {
      columns: pieSampleData.columns.map((column) => ({ ...column })),
      rows: pieSampleData.rows.map((row) => ({ ...row, cells: [...row.cells] })),
    },
    slug: '/pie-chart-maker/',
  },
  example: {
    caption: 'The category column supplies slice labels, while the Value column produces shares of 40%, 30%, 20%, and 10%.',
    headers: ['Category', 'Value'],
    rows: pieSampleData.rows.map((row) => [...row.cells]),
  },
  faqs: [
    {
      answer: 'Yes. This free pie chart maker works without signup and exports clean charts without a watermark.',
      question: 'Is this pie chart maker free?',
    },
    {
      answer: 'Place slice names in the first category column and nonnegative numbers in one value column. The online pie chart maker calculates each percentage from the total.',
      question: 'How should I arrange pie chart data?',
    },
    {
      answer: 'Percentages are calculated automatically by dividing each slice value by the sum of all selected values. Tooltips retain the original value and its share.',
      question: 'How are pie chart percentages calculated?',
    },
    {
      answer: 'Open Customize and deliberately choose one numeric column under Pie value series. A pie chart represents one total at a time.',
      question: 'What if my table has multiple numeric columns?',
    },
    {
      answer: 'Negative values and all-zero totals cannot form valid slices, so the pie chart generator explains which values need correction. Numeric X/Y-only data is redirected to Scatter instead.',
      question: 'What data is incompatible with a pie chart?',
    },
  ],
  features: [
    { title: 'Automatic percentages', description: 'Calculate every slice as a share of the selected series total.' },
    { title: 'Deliberate series selection', description: 'Choose which numeric column supplies values when the table contains multiple series.' },
    { title: 'Readable legends', description: 'Use category names in a scrollable legend that remains usable with longer labels.' },
    { title: 'Compatibility guidance', description: 'Explain invalid values and suggest Scatter or Bar when another chart better fits the data.' },
    { title: 'CSV and Excel import', description: 'Upload CSV or XLSX files, or paste directly from Excel and Google Sheets.' },
    { title: 'PNG and SVG export', description: 'Download a polished chart for reports, presentations, and assignments.' },
  ],
  h1: 'Pie Chart Maker',
  howTo: [
    { title: 'Add categories and values', description: 'Enter data manually, paste a two-column table, or upload a CSV or Excel file.' },
    { title: 'Confirm the value series', description: 'For tables with several numeric columns, open Customize and select the series that represents the whole.' },
    { title: 'Customize and export', description: 'Adjust the title, legend, colors, and labels, then download the chart as PNG or SVG.' },
  ],
  intro: 'Create a pie chart online for free with no signup. Paste or upload category values, calculate shares automatically, and see the chart update live.',
  metaDescription: 'Create a pie chart online for free. Calculate percentages automatically, import CSV or Excel data, and export PNG or SVG with no signup.',
  relatedTools: [
    { name: 'Bar Graph Maker', description: 'Compare many categories or close values more precisely.', href: '/bar-graph-maker/' },
    { name: 'Line Graph Maker', description: 'Show changes and trends across dates or ordered categories.', href: '/line-graph-maker/' },
    { name: 'Radar Chart Maker', description: 'Compare several metrics across one or more profiles.', href: '/radar-chart-maker/' },
  ],
  sectionHeadings: {
    definition: 'What is a pie chart?',
    example: 'Example pie chart data',
    faq: 'Pie chart maker FAQ',
    faqIntro: 'Answers to common questions about percentages, value series, and compatible pie chart data.',
    features: 'Pie chart maker features',
    howTo: 'How to make a pie chart',
  },
  slug: '/pie-chart-maker/',
  title: 'Pie Chart Maker — Create Percentage Charts | GraphMaker',
  useCases: {
    intro: 'Pie charts are most effective when a small set of categories represents every part of one meaningful total.',
    items: [
      { title: 'Show composition', description: 'Explain how products, channels, expenses, or responses contribute to a complete total.' },
      { title: 'Highlight dominant shares', description: 'Make a clearly largest or smallest category immediately recognizable.' },
      { title: 'Present simple percentages', description: 'Communicate a short breakdown when approximate proportions matter more than fine differences.' },
    ],
    title: 'When to use a pie chart',
  },
} satisfies ToolPageConfig;

export const boxPlotToolPageConfig = {
  definitionLink: {
    before: 'You can also ',
    href: '/error-bar-graph-maker/', label: 'plot group means with error bars',
    after: ' to compare standard deviation or standard error across groups.',
  },
  exampleImage: {
    src: '/images/examples/box-plot-maker.svg',
    alt: 'Box plots of test scores for Class A and Class B. The medians are 80.5 and 83, with no outliers in either class.',
  },
  additionalSections: [
    {
      id: 'quartile-method',
      title: 'Quartile method',
      intro: 'GraphMaker uses median-of-halves quartiles. Results can differ slightly from Excel and Google Sheets defaults.',
      items: [
        { title: 'Sort and split', description: 'Sort the observations and split them into lower and upper halves. For an odd count, exclude the overall median from both halves.' },
        { title: 'Take each half’s median', description: 'Q1 is the median of the lower half; Q3 is the median of the upper half.' },
        { title: 'Compare methods carefully', description: 'The Class A sample gives Q1 = 72 and Q3 = 88. Inclusive percentile interpolation, such as QUARTILE.INC, gives 73 and 87 instead.' },
      ],
    },
    {
      id: 'quartiles-and-outliers',
      intro: 'In Raw data mode, the editor calculates quartiles for each numeric group and uses the 1.5×IQR rule to separate whiskers from potential outliers.',
      items: [
        { title: 'Quartiles', description: 'Q1 marks the 25th percentile, the median marks the center, and Q3 marks the 75th percentile of the sorted observations.' },
        { title: 'Whiskers', description: 'Whiskers extend to the smallest and largest observations that remain within 1.5 times the interquartile range.' },
        { title: 'Outliers', description: 'Values beyond the whisker fences appear as individual points so unusual observations remain visible instead of being discarded.' },
      ],
      title: 'Quartiles and outliers',
    },
  ],
  beforeComparisonSections: [
    {
      id: 'read-box-plot',
      intro: 'Read the center first, then compare spread, whiskers, and isolated points across groups.',
      items: [
        { title: 'Find the median', description: 'The line inside each box marks the median, so it gives a quick view of the typical value in that group.' },
        { title: 'Compare the box', description: 'The box spans Q1 to Q3. A taller or wider box means the middle half of the data is more spread out.' },
        { title: 'Check whiskers and points', description: 'Raw data whiskers show the non-outlier range. In summary mode they mark the entered minimum and maximum.' },
      ],
      title: 'How to read a box plot',
    },
  ],
  canonical: '/box-plot-maker/',
  comparison: {
    first: {
      body: 'Use a box plot to compare medians, quartiles, spread, and outliers across one or more groups. It summarizes a distribution without showing every repeated value.',
      title: 'Use a box plot',
    },
    intro: 'Both charts describe distributions, but they answer different questions about shape and summary statistics.',
    second: {
      body: 'Use a histogram when you want to see the detailed shape of one numeric distribution, including peaks, gaps, skew, and how observations fall into bins.',
      title: 'Use a histogram',
    },
    title: 'Box Plot vs Histogram',
  },
  definition: [
    'A box plot summarizes numeric observations with a median, first quartile (Q1), third quartile (Q3), whiskers, and individual outlier points. It is also called a box-and-whisker plot.',
    'For raw observations, each numeric column is a group. In summary mode, each row gives one group’s minimum, quartiles, median, and maximum.',
    'Work directly in your browser. Paste raw observations or a five-number summary, or import data from CSV or Excel, then customize and export without an account.',
  ],
  editor: {
    graphType: 'boxplot',
    initialSettings: {
      orientation: 'vertical',
      showGrid: true,
      showOutliers: true,
      title: 'Class Score Distribution',
      xAxisTitle: 'Class',
      yAxisTitle: 'Score',
    },
    sampleData: {
      columns: boxPlotSampleData.columns.map((column) => ({ ...column })),
      rows: boxPlotSampleData.rows.map((row) => ({ ...row, cells: [...row.cells] })),
    },
    slug: '/box-plot-maker/',
  },
  example: {
    caption: 'Each numeric column is one group. Keep the group name in the header and place one raw observation in each cell below it.',
    headers: ['Class A', 'Class B'],
    rows: boxPlotSampleData.rows.map((row) => [...row.cells]),
  },
  faqs: [
    {
      answer: 'Yes. The free box plot maker works without signup and exports clean PNG or SVG files without a watermark.',
      question: 'Is this box plot maker free?',
    },
    {
      answer: 'Place each group in its own numeric column. The header becomes the group label, and every cell below it is treated as a raw observation.',
      question: 'How should I arrange data for multiple box plots?',
    },
    {
      answer: 'The box-and-whisker plot maker calculates Q1, the median, Q3, and the interquartile range. Whiskers stop at the most extreme values within 1.5×IQR, and values beyond those fences are plotted separately.',
      question: 'How are quartiles, whiskers, and outliers calculated?',
    },
    {
      question: 'Can I make a box plot from a five-number summary?',
      answer: 'Yes. Choose Five-number summary and enter a group name, minimum, Q1, median, Q3 and maximum. The box spans Q1 to Q3, and the whiskers reach the entered extremes.',
    },
    {
      question: 'Why are no outliers shown in summary mode?',
      answer: 'A summary gives the endpoints and quartiles. It does not identify individual observations beyond the outlier fences. Use Raw data mode to calculate and display potential outliers.',
    },
    {
      question: 'Which quartile method is used?',
      answer: 'GraphMaker uses median-of-halves: Q1 and Q3 are the medians of the lower and upper sorted halves, excluding the overall median when the count is odd. Results can differ slightly from Excel and Google Sheets defaults, including QUARTILE.INC, which uses inclusive percentile interpolation.',
    },
    {
      answer: 'Raw data ignores blanks and reports invalid numbers. In summary mode, a row needs a unique group name and five ordered numeric values before it can be plotted.',
      question: 'What happens to blanks or invalid values?',
    },
    {
      answer: 'The graph can still render, but the editor warns when a group has fewer than five valid observations because its quartiles may be unreliable.',
      question: 'How many values does a box plot need?',
    },
    {
      answer: 'Yes. Paste data copied from a spreadsheet or upload CSV and XLSX files. Processing stays in your browser.',
      question: 'Can I import data from Excel or CSV?',
    },
  ],
  features: [
    { title: 'Multiple numeric groups', description: 'Turn each numeric column into a separate labeled box for side-by-side comparison.' },
    { title: 'Five-number summaries', description: 'Enter minimum, Q1, median, Q3 and maximum for each group, or fill these values from raw observations.' },
    { title: 'Outlier detection', description: 'In Raw data mode, plot values beyond the 1.5×IQR fences as individual points.' },
    { title: 'Safe data cleanup', description: 'Ignore blank or invalid cells safely and show an actionable warning.' },
    { title: 'Spreadsheet imports', description: 'Paste tables or upload CSV and Excel files into the existing data grid.' },
    { title: 'Local save and export', description: 'Save on this device and download the finished graph as PNG, SVG, or CSV.' },
  ],
  h1: 'Box Plot Maker',
  howTo: [
    { title: 'Add your data', description: 'Enter raw observations by column or a five-number summary by row. You can also paste or upload a spreadsheet.' },
    { title: 'Review the distribution', description: 'Compare each group’s median, Q1, Q3, whiskers, and any outlier points in the live preview.' },
    { title: 'Customize and export', description: 'Adjust labels, orientation, colors, and outlier visibility, then download the finished chart.' },
  ],
  intro: 'Make a box and whisker plot from raw observations or a five-number summary. Compare groups, paste or upload data, and export your graph for free.',
  metaDescription: 'Make a box plot from raw data or a five-number summary. Compare groups, calculate quartiles and outliers from raw data, and export your graph for free.',
  relatedHeading: 'Related tools',
  relatedTools: [
    { name: 'Histogram Maker', description: 'Explore the detailed shape and frequency of one numeric distribution.', href: '/histogram-maker/' },
    { name: 'Dot Plot Maker', description: 'Keep individual observations visible and stack repeated values by frequency.', href: '/dot-plot-maker/' },
    { name: 'Scatter Plot Maker', description: 'Plot paired numeric observations and inspect relationships or unusual points.', href: '/scatter-plot-maker/' },
    { name: 'Bar Graph Maker', description: 'Compare aggregate values across named categories.', href: '/bar-graph-maker/' },
  ],
  sectionHeadings: {
    definition: 'What is a box plot?',
    example: 'Example box plot data',
    faq: 'Box plot maker FAQ',
    faqIntro: 'Answers about raw data, five-number summaries, quartiles, and outliers.',
    features: 'Box plot maker features',
    howTo: 'How to make a box plot',
  },
  slug: '/box-plot-maker/',
  title: 'Box Plot Maker — Box and Whisker Plots Online | GraphMaker',
} satisfies ToolPageConfig;

export const radarToolPageConfig = {
  additionalSections: [
    {
      id: 'radar-scales',
      intro: 'Every axis in a radar chart shares one scale so the shape remains comparable across metrics and series.',
      items: [
        { title: 'Percentage-like values', description: 'When every value falls between 0 and 100, the chart uses a consistent 0–100 scale.' },
        { title: 'Other numeric ranges', description: 'For larger values, the radar chart generator chooses a rounded maximum above the highest observation.' },
        { title: 'Comparable units matter', description: 'Use metrics with compatible meanings or normalize them first; otherwise the polygon shape can give a misleading comparison.' },
      ],
      title: 'How radar scales work',
    },
  ],
  canonical: '/radar-chart-maker/',
  comparison: {
    first: {
      body: 'Use a radar chart to compare the overall profile of one or more series across the same set of metrics. The polygon shape makes relative strengths and weaknesses easy to scan.',
      title: 'Use a radar chart',
    },
    intro: 'Radar and bar charts can compare the same measurements, but they emphasize different aspects of the data.',
    second: {
      body: 'Use a bar chart when precise value comparison and straightforward ranking matter most, especially when there are many categories or readers need to judge small differences.',
      title: 'Use a bar chart',
    },
    title: 'Radar Chart vs Bar Chart',
  },
  definition: [
    'A radar chart places each metric on an axis radiating from a shared center. Values are connected into a polygon, making the overall profile of each series visible at a glance. Radar charts are also called spider charts or web charts.',
    'This radar graph maker uses the first text column for axis labels and turns every numeric column into a separate series. Real column headers appear in the legend, so teams, products, candidates, or scenarios remain clearly identified.',
    'Use the online radar chart maker to paste data or import CSV and Excel files, then customize and export the chart directly in your browser.',
  ],
  editor: {
    graphType: 'radar',
    initialSettings: {
      radarFilled: true,
      showGrid: true,
      showLegend: true,
      showValueLabels: false,
      title: 'Team Comparison by Metric',
      yAxisTitle: '',
    },
    sampleData: {
      columns: radarSampleData.columns.map((column) => ({ ...column })),
      rows: radarSampleData.rows.map((row) => ({ ...row, cells: [...row.cells] })),
    },
    slug: '/radar-chart-maker/',
  },
  example: {
    caption: 'Put metric names in the first column and one comparable numeric series in each following column.',
    headers: ['Metric', 'Team A', 'Team B'],
    rows: radarSampleData.rows.map((row) => [...row.cells]),
  },
  faqs: [
    {
      answer: 'Yes. The free radar chart maker requires no signup and exports clean PNG or SVG files without a watermark.',
      question: 'Is this radar chart maker free?',
    },
    {
      answer: 'Use a text column first for metric names. Add one or more numeric columns after it; each numeric header becomes a legend label and radar series.',
      question: 'How should I arrange radar chart data?',
    },
    {
      answer: 'Yes. The spider chart maker supports multiple numeric series, which are drawn on the same metric axes for profile comparison.',
      question: 'Can I compare multiple series?',
    },
    {
      answer: 'Values between 0 and 100 use a shared 0–100 scale. Other ranges use a sensible rounded maximum based on the largest value in the dataset.',
      question: 'How does the chart choose its scale?',
    },
    {
      answer: 'The editor shows an actionable message identifying the missing or invalid cell instead of drawing a misleading chart.',
      question: 'What happens when a value is missing or invalid?',
    },
    {
      answer: 'The chart still renders, but the editor warns when there are more than 12 metrics because labels and polygons can become difficult to read.',
      question: 'How many metrics should a radar chart contain?',
    },
    {
      answer: 'Yes. Paste a spreadsheet table or upload CSV and XLSX files. Your data remains in the browser.',
      question: 'Can I import radar data from Excel or CSV?',
    },
  ],
  features: [
    { title: 'Multiple series', description: 'Compare several teams, products, or options across one shared set of metrics.' },
    { title: 'Real legend labels', description: 'Use the original numeric column headers as series names in the chart legend.' },
    { title: 'Automatic scaling', description: 'Use 0–100 for percentage-like values and rounded maxima for other numeric ranges.' },
    { title: 'Readable metric guidance', description: 'Warn when too many axes may make the radar chart hard to interpret.' },
    { title: 'Spreadsheet imports', description: 'Paste tables or upload CSV and Excel files through the shared data grid.' },
    { title: 'Local save and export', description: 'Save on this device and download the finished chart as PNG, SVG, or CSV.' },
  ],
  h1: 'Radar Chart Maker',
  howTo: [
    { title: 'Add metrics and series', description: 'Enter metric names in the first column, then add one or more numeric series with clear headers.' },
    { title: 'Review the shared scale', description: 'Check that the metrics use comparable units and confirm the automatically selected range.' },
    { title: 'Customize and export', description: 'Adjust the fill, grid, legend, labels, and colors, then download the finished radar chart.' },
  ],
  intro: 'Compare strengths and patterns across multiple metrics with this online radar chart maker. Paste or upload data and create a polished spider chart for free.',
  metaDescription: 'Create radar and spider charts online from one or multiple data series. Import CSV or Excel data, use automatic scales, and export free with no signup.',
  relatedHeading: 'Related tools',
  relatedTools: [
    { name: 'Bar Graph Maker', description: 'Compare metric values precisely with familiar rectangular bars.', href: '/bar-graph-maker/' },
    { name: 'Pie Chart Maker', description: 'Show how categories contribute to one whole.', href: '/pie-chart-maker/' },
    { name: 'Line Graph Maker', description: 'Track one or more numeric series across ordered categories or time.', href: '/line-graph-maker/' },
  ],
  sectionHeadings: {
    definition: 'What is a radar chart?',
    example: 'Example radar chart data',
    faq: 'Radar chart maker FAQ',
    faqIntro: 'Answers about arranging metrics, comparing series, and choosing a readable scale.',
    features: 'Radar chart maker features',
    howTo: 'How to make a radar chart',
  },
  slug: '/radar-chart-maker/',
  title: 'Radar Chart Maker — Create Spider Charts Online | GraphMaker',
  useCases: {
    intro: 'Radar charts work best when a small set of comparable metrics describes an overall profile.',
    items: [
      { title: 'Team or candidate profiles', description: 'Compare strengths across skills, competencies, or performance measures.' },
      { title: 'Product comparisons', description: 'Contrast products or plans across shared attributes such as quality, cost, and support.' },
      { title: 'Before-and-after reviews', description: 'Show how a profile changes across the same assessment criteria.' },
    ],
    title: 'When to use a radar chart',
  },
} satisfies ToolPageConfig;

export const histogramToolPageConfig = {
  additionalSections: [
    {
      id: 'histogram-bins',
      intro: 'A histogram groups nearby observations into intervals so the overall distribution is easier to see.',
      items: [
        { title: 'Automatic bin count', description: 'For n valid observations greater than one, the count is ceil(log2(n) + 1), limited to 2–30 bins. A single observation or identical values produce one bin.' },
        { title: 'Manual adjustment', description: 'Open Customize when you need to compare the same data with fewer or more intervals.' },
        { title: 'Frequency counts', description: 'Bins have equal widths. Each includes its lower boundary and excludes its upper boundary; the final bin also includes the maximum.' },
      ],
      title: 'How histogram bins work',
    },
  ],
  canonical: '/histogram-maker/',
  comparison: {
    first: {
      body: 'Use a histogram when the shape of one numeric distribution matters. Touching bars reveal concentrations, gaps, skew, and the frequency of value ranges.',
      title: 'Use a histogram',
    },
    intro: 'Both charts summarize raw numeric observations, but they answer different questions about a distribution.',
    second: {
      body: 'Use a box plot when you need a compact summary of median, quartiles, spread, and outliers, especially when comparing several groups.',
      title: 'Use a box plot',
    },
    title: 'Histogram vs Box Plot',
  },
  definition: [
    'A histogram displays the frequency distribution of numeric observations. Values are grouped into continuous intervals called bins, and the height of each touching bar shows how many observations fall in that range.',
    'Unlike a bar graph, a histogram uses numeric ranges rather than separate named categories. The order and width of the intervals carry meaning, so the bars touch instead of appearing as independent columns.',
    'This online histogram maker accepts pasted data plus CSV and Excel files, safely excludes invalid observations, and lets you review or adjust the automatic bin count before exporting.',
  ],
  editor: {
    graphType: 'histogram',
    initialSettings: {
      histogramBinCount: null,
      showGrid: true,
      showLegend: false,
      showValueLabels: true,
      title: 'Distribution of Scores',
      xAxisTitle: 'Score',
      yAxisTitle: 'Frequency',
    },
    sampleData: histogramSampleData,
    slug: '/histogram-maker/',
  },
  example: {
    caption: `These ${histogramSampleData.rows.length} sample observations each represent one measured score.`,
    headers: histogramSampleData.columns.map((column) => column.name),
    rows: histogramSampleData.rows.map((row) => [...row.cells]),
  },
  faqs: [
    { question: 'Is this histogram maker free?', answer: 'Yes. You can create and export a histogram without signing up or adding a watermark.' },
    { question: 'What data should I enter?', answer: 'Enter raw numeric observations in a column. Do not enter pre-counted categories unless you want a bar graph instead.' },
    { question: 'How are histogram bins selected?', answer: 'For n valid observations greater than one, automatic bins use ceil(log2(n) + 1), limited to 2–30. Identical values or a single observation use one bin. Customize lets you choose a manual count from 1–50.' },
    { question: 'What happens to blank or invalid cells?', answer: 'Blank cells are ignored. Invalid non-numeric values are excluded and reported beside the chart so the source data can be corrected.' },
    { question: 'Can I import values from Excel or CSV?', answer: 'Yes. Paste a spreadsheet column or upload CSV and XLSX files. Processing remains in your browser.' },
  ],
  features: [
    { title: 'Automatic bins', description: 'Generate a practical interval count based on the size of the dataset.' },
    { title: 'Adjustable intervals', description: 'Choose a manual bin count from Customize when a different level of detail is useful.' },
    { title: 'Safe data cleanup', description: 'Ignore blanks and clearly report non-numeric observations that were excluded.' },
    { title: 'Frequency tooltips', description: 'Inspect the numeric range and observation count represented by each bar.' },
    { title: 'Spreadsheet imports', description: 'Paste raw values or import them from CSV and Excel files through the shared editor.' },
    { title: 'Local save and export', description: 'Save the project on this device and export the finished histogram as PNG, SVG, or CSV.' },
  ],
  h1: 'Histogram Maker',
  howTo: [
    { title: 'Add raw observations', description: 'Enter one numeric value per row, or paste and import a spreadsheet column.' },
    { title: 'Review the bins', description: 'Use the automatic intervals or open Customize to select a different bin count.' },
    { title: 'Customize and export', description: 'Adjust labels, color, and grid visibility, then download the completed histogram.' },
  ],
  intro: 'Create a histogram from raw numeric data and inspect the shape of its distribution. Paste values or import CSV and Excel files, then export the result for free.',
  metaDescription: 'Create a histogram online from raw numeric data. Use automatic or adjustable bins, import CSV or Excel values, and export free with no signup.',
  relatedTools: [
    { name: 'Box Plot Maker', description: 'Compare spread and quartiles from raw data or a five-number summary.', href: '/box-plot-maker/' },
    { name: 'Dot Plot Maker', description: 'Show every raw observation and stack repeated values by frequency.', href: '/dot-plot-maker/' },
    { name: 'Bar Graph Maker', description: 'Compare values across separate named categories instead of continuous ranges.', href: '/bar-graph-maker/' },
    { name: 'Scatter Plot Maker', description: 'Explore the relationship between two numeric measurements.', href: '/scatter-plot-maker/' },
  ],
  sectionHeadings: {
    definition: 'What is a histogram?',
    example: 'Example histogram data',
    faq: 'Histogram maker FAQ',
    faqIntro: 'Answers about raw observations, intervals, imports, and excluded values.',
    features: 'Histogram maker features',
    howTo: 'How to make a histogram',
  },
  slug: '/histogram-maker/',
  title: 'Histogram Maker — Frequency Charts Online | GraphMaker',
  useCases: {
    intro: 'Histograms are useful when you want to understand how numeric observations are distributed across a continuous range.',
    items: [
      { title: 'Inspect score distributions', description: 'See where test results or ratings are concentrated and whether the values are balanced or skewed.' },
      { title: 'Review measurements', description: 'Study variation in laboratory results, dimensions, durations, or other repeated measurements.' },
      { title: 'Spot gaps and unusual ranges', description: 'Find empty intervals, multiple peaks, or thin tails that deserve closer investigation.' },
    ],
    title: 'When to use a histogram',
  },
} satisfies ToolPageConfig;

export const dotPlotToolPageConfig = {
  canonical: '/dot-plot-maker/',
  comparison: {
    first: {
      body: 'Choose a dot plot when you want readers to see every observation. Repeated values stack vertically, so exact values, small clusters, gaps, and unusual points remain visible.',
      title: 'Use a dot plot',
    },
    intro: 'Both charts show a numeric distribution, but they preserve different levels of detail.',
    second: {
      body: 'Choose a histogram for a larger dataset when grouped intervals communicate the overall distribution more clearly than individual observations.',
      title: 'Use a histogram',
    },
    title: 'Dot Plot vs Histogram',
  },
  definition: [
    'A dot plot places each raw numeric observation on a number line. When a value occurs more than once, its dots stack vertically to show the frequency without hiding any observations.',
    'The horizontal axis uses true numeric spacing, so the visual distance between 12 and 14 is twice the distance between 14 and 15. This makes a dot plot useful for inspecting exact values in a small or medium-sized dataset.',
  ],
  editor: {
    graphType: 'dotplot',
    initialSettings: {
      dotPlotSeriesColumnId: null,
      dotSize: 10,
      showGrid: true,
      showLegend: false,
      showValueLabels: false,
      title: 'Dot Plot of Value',
      xAxisTitle: 'Value',
      yAxisTitle: 'Frequency',
    },
    sampleData: dotPlotSampleData,
    slug: '/dot-plot-maker/',
  },
  example: {
    caption: `These ${dotPlotSampleData.rows.length} sample observations each become one dot. Repeated values stack into visible frequency columns.`,
    headers: dotPlotSampleData.columns.map((column) => column.name),
    rows: dotPlotSampleData.rows.map((row) => [...row.cells]),
  },
  faqs: [
    { question: 'Is this dot plot maker free?', answer: 'Yes. This free dot plot maker works online without signup and exports clean PNG and SVG files without a watermark.' },
    { question: 'What data works best in a dot plot?', answer: 'Use one numeric column of raw observations. Each row becomes one dot, and repeated numbers stack vertically.' },
    { question: 'How are repeated values displayed?', answer: `Every repeated observation receives the same horizontal position and the next available vertical stack position. In the sample, ${dotPlotSampleData.rows.filter((row) => row.cells[0] === '18').length} occurrences of 18 appear as ${dotPlotSampleData.rows.filter((row) => row.cells[0] === '18').length} dots above 18.` },
    { question: 'Can I choose between multiple numeric columns?', answer: 'Yes. The dot plot creator uses the first numeric series by default and lets you choose another series inside Customize. Columns are never merged silently.' },
    { question: 'Can I paste data or upload Excel and CSV files?', answer: 'Yes. Paste a spreadsheet column or upload CSV and Excel files. Your data is processed locally in the browser.' },
  ],
  features: [
    { title: 'Repeated-value stacking', description: 'Display every observation while stacking duplicate numeric values by frequency.' },
    { title: 'True numeric spacing', description: 'Position dots on a continuous numeric X-axis instead of evenly spaced categories.' },
    { title: 'Series selection', description: 'Choose one numeric column in Customize when the dataset contains several series.' },
    { title: 'Compatibility guidance', description: 'Get a clear explanation and a better chart recommendation when the data is categorical, time-based, or paired XY data.' },
    { title: 'Spreadsheet imports', description: 'Paste values or import CSV and Excel files through the shared graph editor.' },
    { title: 'Local save and export', description: 'Save on this device and export the finished dot plot as PNG, SVG, or CSV.' },
  ],
  h1: 'Dot Plot Maker',
  howTo: [
    { title: 'Add raw observations', description: 'Enter one numeric value per row, paste a spreadsheet column, or upload a CSV or Excel file.' },
    { title: 'Review the stacked dots', description: 'Confirm that repeated values stack vertically and use Customize to choose a series or adjust dot size.' },
    { title: 'Label and export', description: 'Use the real column header for the title and axis, then download the dot plot as PNG or SVG.' },
  ],
  intro: 'Create a dot plot from raw numeric observations in seconds. This online dot plot maker stacks repeated values, supports paste, CSV, and Excel, and requires no signup.',
  metaDescription: 'Create a dot plot online from raw numeric data. Stack repeated values, import CSV or Excel, customize dot size, and export free with no signup.',
  relatedTools: [
    { name: 'Histogram Maker', description: 'Group numeric observations into intervals to see the overall distribution shape.', href: '/histogram-maker/' },
    { name: 'Box Plot Maker', description: 'Show the median and quartiles from raw data or a five-number summary.', href: '/box-plot-maker/' },
    { name: 'Scatter Plot Maker', description: 'Plot paired numeric measurements to explore relationships between variables.', href: '/scatter-plot-maker/' },
  ],
  sectionHeadings: {
    definition: 'What is a dot plot?',
    example: 'Example dot plot data',
    faq: 'Dot plot maker FAQ',
    faqIntro: 'Answers about observations, repeated values, imports, and series selection.',
    features: 'Dot plot maker features',
    howTo: 'How to make a dot plot',
  },
  slug: '/dot-plot-maker/',
  title: 'Dot Plot Maker — Create a Dot Plot Online | GraphMaker',
  useCases: {
    intro: 'A dot plot generator is most useful when exact observations still matter and the dataset is small enough to read point by point.',
    items: [
      { title: 'Compare repeated measurements', description: 'See which scores, durations, or measured values occur most often without grouping them into bins.' },
      { title: 'Find gaps and clusters', description: 'Spot concentrations, empty ranges, and isolated observations along a true numeric scale.' },
      { title: 'Teach distributions', description: 'Show students how individual observations build a frequency distribution while keeping the raw values visible.' },
    ],
    title: 'When to use a dot plot',
  },
} satisfies ToolPageConfig;

export const supplyDemandToolPageConfig = {
  exampleImage: {
    src: '/images/examples/supply-and-demand-graph-maker.svg',
    alt: 'Supply and demand graph with a rising supply curve and a falling demand curve meeting at quantity 45 and price 55.',
  },
  beforeComparisonSections: [
    {
      id: 'equilibrium',
      intro: 'The graph maker intersects the straight segments between your entered points. It supports inverse-price tables and price schedules, with optional horizontal quantity shifts. Only a unique nonnegative intersection inside the supplied curves is reported.',
      items: [
        { title: 'Exact match', description: 'When the supplied curves meet at an entered point, that price and quantity are reported directly, provided the intersection is unique.' },
        { title: 'Between two rows', description: 'When the curves cross between adjacent quantities, the tool estimates the intersection using straight-line interpolation.' },
        { title: 'No in-range crossing', description: 'If the supplied curves never meet or cross, the graph reports that no equilibrium appears in the entered range.' },
      ],
      title: 'How equilibrium works',
    },
  ],
  canonical: '/supply-and-demand-graph-maker/',
  comparison: {
    first: {
      body: 'A demand curve shows how much buyers are willing and able to buy at different prices, holding other factors constant. It typically slopes downward.',
      title: 'Read the demand curve',
    },
    intro: 'Read both curves against the numeric quantity axis, then compare their vertical positions and intersection.',
    second: {
      body: 'A supply curve shows how much sellers are willing and able to sell at different prices, holding other factors constant. It typically slopes upward. The curves intersect at equilibrium.',
      title: 'Read the supply curve',
    },
    title: 'How to read supply and demand curves',
  },
  definition: [
    'A supply and demand graph plots quantity on the horizontal axis and price or value on the vertical axis. Demand commonly slopes downward while supply slopes upward, making their relationship easy to compare.',
    'This economics graph maker keeps quantity on a true numeric scale, so irregular gaps between entered quantities remain proportional. It also identifies an approximate equilibrium only when the supplied curves meet or cross inside the entered range.',
  ],
  editor: {
    graphType: 'supplydemand',
    initialSettings: {
      showEquilibrium: true,
      showGrid: true,
      showLegend: true,
      showValueLabels: false,
      title: 'Supply and Demand Graph',
      xAxisTitle: 'Quantity',
      yAxisTitle: 'Price / Value',
    },
    sampleData: supplyDemandSampleData,
    slug: '/supply-and-demand-graph-maker/',
  },
  example: {
    caption: 'This inverse-price example uses quantity followed by demand price and supply price. Its straight-line segments intersect at quantity 45 and price 55. Templates use the alternative textbook schedule: price with quantities demanded and supplied.',
    headers: ['Quantity', 'Demand', 'Supply'],
    rows: supplyDemandSampleData.rows.map((row) => [...row.cells]),
  },
  faqs: [
    { question: 'Can I create a graph from a supply and demand template?', answer: 'Yes. Choose one of six editable examples: equilibrium, demand increases or decreases, supply increases or decreases, and simultaneous demand decrease and supply increase. Each template opens as a new graph. Return to previous data, labels, shifts, and styling through My graphs.' },
    { question: 'Can I enter supply and demand equations?', answer: 'Open Generate from linear equations and enter coefficients for Qd = a − bP and Qs = c + dP. Applying generates a sampled price schedule that becomes your editable, saved source. This is a bounded linear model, not a general equation solver.' },
    { question: 'Does this supply and demand graph maker use AI?', answer: 'No. This economics graph maker plots the values you enter or import. Intersections are calculated from those supplied values; no AI prompt generation is used.' },
    { question: 'Why keep the original curves when showing a shift?', answer: 'Original and shifted curves make it easier to compare E₁ and E₂. You can hide the original curves when you only need the updated graph. A basic equilibrium template starts with just one curve pair.' },
    { question: 'Is this supply and demand graph maker free?', answer: 'Yes. The free supply and demand graph maker works online without signup or a watermark.' },
    { question: 'How should I arrange my data?', answer: 'Choose Quantity + demand and supply prices for inverse tables, or Price + quantities for textbook schedules. Select the matching format before importing or pasting. The format selector reinterprets values rather than converting them. Map columns in Customize.' },
    { question: 'How is equilibrium calculated?', answer: 'The supply demand graph generator intersects the straight-line segments connecting your data. It uses an entered intersection or interpolates between points, reporting only a unique nonnegative in-range equilibrium. Parallel, coincident, and multiple-intersection curves do not have a unique reported answer.' },
    { question: 'What if the curves never cross?', answer: 'No equilibrium is displayed outside your data. The editor reports that no equilibrium appears within the supplied quantity range.' },
    { question: 'Can I paste or upload economics data?', answer: 'Yes. Paste a spreadsheet table or upload CSV and Excel files. Processing and local saving remain in your browser.' },
  ],
  features: [
    { title: 'Editable graph templates', description: 'Start from six original supply and demand examples, then change the data and labels.' },
    { title: 'Before and after curve comparisons', description: 'Shift either curve horizontally, keep optional original curves, and compare equilibrium values. Use black-and-white styling for printed assignments.' },
    { title: 'Explicit curve mapping', description: 'Choose the quantity, demand, and supply columns without silently merging numeric series.' },
    { title: 'True numeric quantity axis', description: 'Preserve proportional spacing for regular or irregular quantity values.' },
    { title: 'Equilibrium detection', description: 'Report exact or interpolated intersections only when they occur inside the entered range.' },
    { title: 'Focused validation', description: 'Handle missing columns, blank cells, non-numeric values, and non-crossing curves without crashing.' },
    { title: 'CSV and Excel import', description: 'Paste data or upload CSV and XLSX files through the same data editor used on every graph page.' },
    { title: 'Local save and export', description: 'Save the project on this device and export the finished graph as PNG, SVG, or CSV.' },
  ],
  h1: 'Supply and Demand Graph Maker',
  howTo: [
    { title: 'Choose a template or add data', description: 'Load an editable example, or select the input format matching your three-column table before pasting or importing data.' },
    { title: 'Confirm the column mapping', description: 'Open Customize to select the price or quantity input column, demand series, and supply series when headers differ.' },
    { title: 'Compare equilibrium and export', description: 'Optionally shift a curve, compare original and new equilibrium, adjust axis titles, and download PNG or SVG.' },
  ],
  intro: 'Create a supply and demand graph online for free. Start with an editable template or your own data, compare curve shifts, estimate equilibrium, and download your graph without signup.',
  metaDescription: 'Start with a free, editable supply and demand graph template. Shift either curve, see how equilibrium price and quantity change, and download your graph.',
  relatedHeading: 'Related economics and graph tools',
  relatedTools: [
    { name: 'Line Graph Maker', description: 'Compare multiple connected series across categories or dates.', href: '/line-graph-maker/' },
    { name: 'XY Graph Maker', description: 'Plot paired values on true numeric X and Y axes.', href: '/xy-graph-maker/' },
    { name: 'Scatter Plot Maker', description: 'Explore relationships between paired numeric observations.', href: '/scatter-plot-maker/' },
  ],
  sectionHeadings: {
    definition: 'What is a supply and demand graph?',
    example: 'Example supply and demand data',
    faq: 'Supply and demand graph maker FAQ',
    faqIntro: 'Answers about curve mapping, equilibrium, imports, and non-crossing data.',
    features: 'Supply and demand graph maker features',
    howTo: 'How to make a supply and demand graph',
  },
  slug: '/supply-and-demand-graph-maker/',
  title: 'Supply and Demand Curve Generator — Free | GraphMaker',
  useCases: {
    intro: 'Use this online supply and demand graph maker when two value curves need to be compared against a shared quantity scale.',
    items: [
      { title: 'Economics assignments', description: 'Turn a classroom table into readable supply and demand curves with a clearly reported equilibrium.' },
      { title: 'Scenario comparisons', description: 'Visualize how buyer and seller values change across regular or irregular quantity levels.' },
      { title: 'Reports and presentations', description: 'Export a clean economics graph for documents, slides, worksheets, or teaching material.' },
    ],
    title: 'When to use this tool',
  },
} satisfies ToolPageConfig;


export const equationToolPageConfig = {
  canonical: '/equation-graph-maker/', slug: '/equation-graph-maker/',
  title: 'Equation Graph Maker — Plot Functions Online | GraphMaker',
  metaDescription: 'Graph equations like y = x² or sin(x) directly. Plot multiple functions, adjust axes, zoom and pan, then export PNG or SVG. Free, with no signup.',
  h1: 'Equation Graph Maker',
  intro: 'Enter an equation and plot its curve directly. Compare up to eight functions, adjust the coordinate plane, and download your graph as PNG or SVG.',
  editor: { graphType: 'equation', slug: '/equation-graph-maker/', initialSettings: { title: 'Equation graph', xAxisTitle: 'X', yAxisTitle: 'Y', showValueLabels: false, equations: ['y = 2x + 3'], cartesian: { xMin:-10,xMax:10,yMin:-10,yMax:10,xStep:null,yStep:null,origin:true,equalScale:true } }, sampleData: {columns:[{id:'equation-x',kind:'number',name:'X'},{id:'equation-0',kind:'number',name:'y = 2x + 3'}],rows:[]} },
  definition: ['An equation graph maker calculates points from an expression of the form y = f(x), then draws the curve on numeric X and Y axes. You do not need to calculate a table first.', 'This tool supports arithmetic, powers, parentheses and common real-valued functions. It samples the visible X range and leaves gaps where values are undefined or a segment cannot be resolved within its sampling limit.'],
  example: {caption:'For y = 2x + 3, these known values lie on the plotted line.',headers:['X','Y'],rows:[['-2','-1'],['0','3'],['2','7']]},
  howTo: [{title:'Enter an equation',description:'Type y = 2x + 3, y = x², or sin(x). Add more equations to compare their curves.'},{title:'Choose your view',description:'Open Customize to adjust bounds, zoom, pan, grid spacing and colors. Reset axes to return to the initial view.'},{title:'Download your graph',description:'Export PNG or SVG after the graph finishes calculating, or print the graph.'}],
  features: [{title:'Direct equation input',description:'Plot up to eight expressions with separate colors and visibility controls.'},{title:'Coordinate axes',description:'Control bounds, grid intervals and equal unit scale.'},{title:'Zoom and pan',description:'Explore the graph with chart gestures or accessible buttons in Customize.'},{title:'Local processing',description:'Expressions are calculated in your browser and saved on this device.'},{title:'PNG and SVG export',description:'Download the current graph view without a watermark.'}],
  comparison: {title:'Equation graphs or XY data?',intro:'Choose a tool based on the information you already have.',first:{title:'Use equations for formulas',body:'Enter a mathematical rule when you want the tool to calculate the curve, such as a parabola or sine wave.'},second:{title:'Use XY for measurements',body:'Use XY Graph Maker when you already have coordinate pairs, experimental observations or a spreadsheet table.'}},
  faqs:[{question:'Which equations can I graph?',answer:'Explicit functions y = f(x), such as y = 2x + 3, x^2 - 4, and sin(x). Implicit equations, inequalities, parametric plots and symbolic solving are not supported.'},{question:'Which functions and notation are supported?',answer:'Use +, -, *, /, ^, parentheses, x, pi, e, sin, cos, tan, sqrt, abs, exp, ln, log and log10. Implicit multiplication such as 2x and superscripts ² and ³ are supported. Trigonometry uses radians; ln and log are natural logarithms.'},{question:'Why does a curve have gaps?',answer:'Some functions are undefined in parts of their domain, such as 1/x at zero or sqrt(x) for negative X. The tool also leaves gaps when it reaches its sampling limit instead of connecting uncertain segments.'},{question:'Are my equations uploaded?',answer:'No. Equation calculation and local saving happen in your browser. Export a project file if you need a portable backup.'}],
  relatedTools:[{name:'XY Graph Maker',description:'Plot entered coordinate pairs and ordered numeric paths.',href:'/xy-graph-maker/'},{name:'Scatter Plot Maker',description:'Analyze observed X/Y data with a linear trendline and R².',href:'/scatter-plot-maker/'},{name:'Line Graph Maker',description:'Show changes across categories or dates.',href:'/line-graph-maker/'}],
  sectionHeadings:{howTo:'How to graph an equation',definition:'Graph a function from its equation',example:'A linear equation example',features:'Equation graph maker features',faq:'Equation graph maker FAQ',faqIntro:'Supported expressions, graph accuracy and local saving.'},
} satisfies ToolPageConfig;


export const treeToolPageConfig = {
  exampleImage: {
    src: '/images/examples/tree-graph-maker.svg',
    alt: 'Project tree diagram. The root is Project. Planning and Development are branches. Research and Design are leaves under Planning, and Testing is a leaf under Development.',
  },
  canonical: '/tree-graph-maker/', slug: '/tree-graph-maker/',
  h1: 'Tree Diagram Maker', title: 'Tree Diagram Maker & Generator — Free | GraphMaker',
  metaDescription: 'Create a tree diagram or tree chart from editable templates. Free tree diagram generator with local saving and PNG/SVG downloads. No signup.',
  intro: 'Create a tree diagram from an editable template or your own parent–child relationships. Build a tree chart, customize its branches, and download PNG or SVG without signup.',
  editor: { graphType: 'tree', slug: '/tree-graph-maker/', sampleData: createTreeSampleData(), initialSettings: { title: 'Project tree', orientation: 'horizontal' } },
  definition: [
    'A tree diagram shows how items branch from one root. Also called a tree graph or tree chart, it makes a hierarchy visible with connected nodes. Each remaining node has exactly one parent, so you can trace a unique path from the root to any item. Use it to organize a topic, break down a project, or explain a classification.',
    'This tree diagram maker arranges the branches automatically. It supports one root, up to 50 nodes, and 10 levels. Labels can contain up to 80 characters; long labels are shortened in the drawing and remain available in the editor and text description.',
    'This tool draws simple hierarchies. It does not calculate branch probabilities, train machine-learning decision trees, or model spouses and multiple parents in a genealogy.',
  ],
  example: { caption: 'Use unique IDs for relationships. The root has no Parent ID. Labels can repeat because parents reference IDs, not display names.', headers: ['ID', 'Label', 'Parent ID'], rows: createTreeSampleData().rows.map(row => row.cells) },
  howTo: [
    { title: 'Choose a template or start blank', description: 'Preview a blank hierarchy, project plan, organization chart, decision outline, website structure, or classification tree. Choose a template to open a new diagram. Your previous work stays in My diagrams. The diagram fits into view automatically; edit the root and its children to make it your own.' },
    { title: 'Choose each parent', description: 'Click a node to edit its label, or use the labeled fields in Edit data. Use Add child to grow the tree and the Parent dropdown to move a branch. Keep exactly one root.' },
    { title: 'Arrange and download', description: 'Choose a direction and color in Customize. Drag to pan, use + and − to zoom, or choose Fit to view. Download the whole diagram as PNG or SVG, or save a project backup.' },
  ],
  features: [
    { title: 'Editable tree diagram templates', description: 'Six original starting points load real nodes into the editor. Change the labels and parent relationships to make each template your own.' },
    { title: 'Automatic branch layout', description: 'Click any node to edit its label. Connections and spacing update when you add children or change a parent.' },
    { title: 'Pan, zoom, and fit', description: 'Drag the canvas to explore branches, zoom in for readable labels, and use Fit to view to see the whole tree. Choose left-to-right or top-to-bottom layout in Customize.' },
    { title: 'Structure checks', description: 'The tool checks unique IDs, missing parents, multiple roots, cycles, and supported size limits before drawing.' },
    { title: 'Spreadsheet imports', description: 'Paste or upload CSV and Excel tables with ID, Label, and Parent ID columns through Import or edit a table.' },
    { title: 'Local saving and backup', description: 'Keep separate drafts in My diagrams. Remember my diagrams on this device saves them in this browser; uncheck it for session-only editing. Download a project backup to move work to another browser.' },
    { title: 'PNG and SVG export', description: 'Download the entire tree diagram with no watermark. SVG preserves vector lines and text.' },
  ],
  comparison: { title: 'Tree diagram or bar graph?', intro: 'Choose the tool that matches what you want to explain.', first: { title: 'Tree diagrams show relationships', body: 'Use a tree for project breakdowns, categories, website sections, or reporting hierarchies where each item has one parent.' }, second: { title: 'Bar graphs compare amounts', body: 'Use a bar graph when you have numeric values for categories. Tree branches show structure rather than the size of a measurement.' } },
  useCases: { title: 'What can you make with a tree chart?', intro: 'Start with one root and organize its branches.', items: [
    { title: 'Project breakdowns', description: 'Split a project into phases, tasks, and subtasks.' },
    { title: 'Category trees', description: 'Arrange products, lessons, or subjects into a classification hierarchy.' },
    { title: 'Simple reporting structures', description: 'Show one reporting parent per team or role. Use labels for role names rather than complex personnel records.' },
  ] },
  faqs: [
    { question: 'How do I create a tree diagram from a template?', answer: 'Choose a template from the gallery or the Tree template selector to open a new diagram. Your current diagram remains available in My diagrams. Edit labels and choose a parent for each node. The tree diagram generator arranges the branches automatically. Export PNG, SVG, or a project backup when ready.' },
    { question: 'Is a tree chart the same as a tree diagram?', answer: 'Tree chart, tree diagram, and tree graph often describe the same branching hierarchy. This tool creates connected parent–child nodes. It does not create treemaps with nested rectangles or draw botanical trees.' },
    { question: 'Can I draw a tree diagram without dragging nodes?', answer: 'Yes. Use Add child and the Parent dropdown to draw a tree diagram through its relationships. The creator handles placement and connecting lines. Manual freehand drawing is not required.' },
    { question: 'Is this tree diagram creator free?', answer: 'Yes. Create and download PNG and SVG tree diagrams without signup or a watermark.' },
    { question: 'How do I import a tree from Excel or CSV?', answer: 'Open Import or edit a table. Use three columns in this order: ID, Label, Parent ID. Each ID must be unique and every parent must reference an existing ID. Leave Parent ID blank for exactly one root. Imports replace the current tree after confirmation.' },
    { question: 'What is the difference between a tree graph and a treemap?', answer: 'A tree graph draws nodes connected by branches. A treemap uses nested rectangles whose areas usually represent numeric values. This tool creates branching node diagrams, not treemaps.' },
    { question: 'Can I make a decision tree or probability tree?', answer: 'You can label branches as choices by naming their child nodes. This version does not support edge labels, probability multiplication, expected-value calculations, or machine-learning model training.' },
    { question: 'Can I create a family tree?', answer: 'Only a simple one-parent hierarchy. Family trees with couples, multiple parents, photos, or genealogy records need a dedicated genealogy tool.' },
    { question: 'What happens when I remove a branch?', answer: 'The tool asks you to confirm removal of the selected node and all its descendants. Download a project backup first if you want to keep a copy.' },
    { question: 'Does my tree data leave my browser?', answer: 'Tree editing, validation, saving, and downloads happen in your browser. Local projects can be lost when browser storage is cleared; download a project backup for safekeeping.' },
  ],
  relatedTools: [
    { name: 'Pie Chart Maker', description: 'Show how numeric category values make up a whole.', href: '/pie-chart-maker/' },
    { name: 'Bar Graph Maker', description: 'Compare numeric amounts across named categories.', href: '/bar-graph-maker/' },
    { name: 'Radar Chart Maker', description: 'Compare several numeric metrics across profiles.', href: '/radar-chart-maker/' },
  ],
  sectionHeadings: { howTo: 'How to create a tree diagram', definition: 'What is a tree diagram?', example: 'Tree diagram example: project structure', features: 'Tree diagram generator features', faq: 'Tree diagram questions', faqIntro: 'Parent–child relationships, imports, downloads, and supported limits.' },
} satisfies ToolPageConfig;

const errorBarSampleData = createErrorBarSamples().raw;
export const errorBarToolPageConfig = {
  canonical: '/error-bar-graph-maker/',
  slug: '/error-bar-graph-maker/',
  h1: 'Error Bar Graph Maker',
  title: 'Error Bar Graph Maker for Standard Deviation and SE',
  metaDescription: 'Make an error bar graph from raw observations or group means. Plot standard deviation, standard error, or custom whiskers on bars or points.',
  intro: 'Compare group means with standard deviation, standard error, or custom error bars.',
  editor: {
    graphType: 'bar',
    slug: '/error-bar-graph-maker/',
    initialSettings: {
      errorBarInputMode: 'summary',
      title: 'Group Means',
      xAxisTitle: 'Group',
      yAxisTitle: 'Value',
      showLegend: false,
    },
    sampleData: errorBarSampleData,
  },
  howTo: [
    { title: 'Enter your groups', description: 'Use Summary for group names, means, and errors. In Raw data, give each group its own column.' },
    { title: 'Choose the error bars', description: 'Select SD or SE. Summary mode also accepts custom errors and can convert SD to SE given the sample size.' },
    { title: 'Choose a style and export', description: 'Show means as bars or points, then download the graph as PNG or SVG.' },
  ],
  definition: [
    'An error bar draws a whisker below and above a plotted value. Each bar or point here marks a group mean. The whisker endpoints are the mean minus the lower error and the mean plus the upper error.',
    'Label the whiskers with the statistic you use so readers know how to interpret them.',
  ],
  exampleImage: {
    src: '/images/examples/error-bar-graph-maker.svg',
    alt: 'Bar chart comparing group means of 5 and 6, with sample standard deviation whiskers of 2.14 and 1.69 respectively.',
  },
  example: {
    caption: 'Each column is a group. The worked calculation below uses the Group A observations.',
    headers: errorBarSampleData.columns.map(column => column.name),
    rows: errorBarSampleData.rows.map(row => row.cells),
    walkthrough: {
      title: 'Calculate the mean, sample SD, and SE',
      steps: [
        'Add the eight values 2, 4, 4, 4, 5, 5, 7, 9. Their sum is 40, so the mean is 40 ÷ 8 = 5.',
        'Subtract 5 from each value and square the differences. The squared differences sum to 32. Divide by n − 1 and take the square root to get sample SD = √(32 ÷ 7) ≈ 2.1381.',
        'Divide the sample SD by √8 to get SE ≈ 0.7559. The whiskers extend this distance above and below the mean when you select SE.',
      ],
      action: 'Try the example in the editor',
    },
  },
  comparison: {
    title: 'SD vs SE: which error bar to use',
    intro: 'Choose based on the question your graph should answer.',
    first: { title: 'Standard deviation (SD)', body: 'Use SD to show how spread out the observations are within a group. Two groups can have the same mean and different SDs.' },
    second: { title: 'Standard error (SE)', body: 'Use SE to show the precision of an estimated mean. At the same SD, a larger sample gives a smaller SE because SE = SD ÷ √n.' },
  },
  features: [
    { title: 'Summary or raw data', description: 'Switch between your two tables without losing edits.' },
    { title: 'Sample statistics', description: 'See the count, mean, sample SD, and SE under the chart in Raw data mode.' },
    { title: 'Custom whiskers', description: 'Set separate lower and upper distances for asymmetric errors.' },
  ],
  faqs: [
    { question: 'How do I make a standard deviation graph?', answer: 'Enter observations by group in Raw data and choose SD, or enter the mean and SD per group in Summary. Download the plotted means and whiskers.' },
    { question: 'Should I use SD or SE?', answer: 'Use SD for observation spread and SE for the precision of the estimated mean. Name the statistic in the graph or its caption.' },
    { question: 'What do overlapping error bars tell me?', answer: 'Overlap shows that the drawn intervals share values. The interpretation depends on how the intervals were calculated. SD or SE overlap alone cannot establish statistical significance. Use a test suited to your study design.' },
    { question: 'Can I make error bars from the mean and SD only?', answer: 'Yes. In Summary, enter the group name, mean, and SD. To convert that SD to SE, also enter the sample size n.' },
  ],
  relatedTools: [
    { name: 'Bar Graph Maker', href: '/bar-graph-maker/', description: 'Compare category values directly.' },
    { name: 'Box Plot Maker', href: '/box-plot-maker/', description: 'Show median, quartiles, and potential outliers.' },
    { name: 'Scatter Plot Maker', href: '/scatter-plot-maker/', description: 'Inspect the relationship between paired values.' },
    { name: 'Dot Plot Maker', href: '/dot-plot-maker/', description: 'See individual values and repeated observations.' },
    { name: 'Histogram Maker', href: '/histogram-maker/', description: 'Study the shape of a distribution by binning values.' },
  ],
  sectionHeadings: {
    definition: 'What do error bars show?',
    example: 'Worked error bar example',
    faq: 'Error bar graph questions',
    faqIntro: 'How to choose and interpret error bars.',
    features: 'Error bar graph maker features',
    howTo: 'How to make an error bar graph',
  },
} satisfies ToolPageConfig;
