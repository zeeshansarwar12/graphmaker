import { readBarWorkspace, writeBarWorkspace, barDraftLimit } from '../../lib/storage/barDrafts';
import type { BarTemplate } from '../../content/barTemplates';
import {readTreeWorkspace, writeTreeWorkspace, treeRememberKey, treeDraftLimit} from '../../lib/storage/treeDrafts';
import type {TreeDraft} from '../../lib/storage/treeDrafts';
import type {GraphProject} from '../../lib/storage/graphProject';
import {readSupplyWorkspace, writeSupplyWorkspace} from '../../lib/storage/supplyDrafts';
import {createSupplyDemandTemplateData} from '../../content/supplyDemandTemplates';
import { createTreeTemplateData } from '../../content/treeTemplates';
import { lazy, Suspense, useCallback, useEffect, useEffectEvent, useMemo, useReducer, useRef, useState } from 'react';
import { xyColumns, xyLabels } from '../../graph/transforms/xy';
import { coordinatePlane, cartesianError } from '../../graph/configs/cartesian';
import type { CartesianSettings } from '../../graph/configs/cartesian';
import { addColumn, addRow, updateCell } from '../../graph/transforms/tabularData';
import { ErrorBarControls, ErrorBarResults } from './ErrorBarControls';
import { createErrorBarSamples, errorBarTable, errorSummaryHeaders, rawErrorBars, summaryErrorBars, visibleErrorSummary } from '../../graph/statistics/errorBars';
import { editorGraphTools as graphTools } from '../../content/graphTools';
import type { ChangeEvent, ReactNode } from 'react';

import {
  createDownloadFilename,
  downloadDataUrl,
  downloadTextFile,
  serializeDatasetAsCsv,
} from '../../graph/exporters/download';
import type { GraphEditorConfig } from '../../graph/configs/editor';
import {
  createDefaultGraphSettings,
  getVisibleSeriesIndexes,
  graphSettingsReducer,
} from '../../graph/configs/graphSettings';
import {
  createAdaptiveSettings,
  createSuggestedLabels,
  detectDataShape,
  hasMixedSeriesScale,
} from '../../graph/transforms/dataInterpretation';
import { ScatterResults } from './ScatterResults';
import { createPieData, createScatterData } from '../../graph/transforms/chartData';
import { createHistogramData } from '../../graph/transforms/histogram';
import { createDotPlotData, createDotPlotSuggestedLabels } from '../../graph/transforms/dotPlot';
import {
  createSupplyDemandData,
  createSupplyDemandSuggestedLabels,
} from '../../graph/transforms/supplyDemand';
import {
  createBoxPlotData,
  createBoxPlotSuggestedLabels,
} from '../../graph/statistics/boxPlot';
import {
  boxSummaryFromRaw, boxSummaryHeaderIndexes, boxSummaryTable, createBoxSummaryExample,
  prepareBoxSummaryImport, validateBoxSummary,
} from '../../graph/statistics/boxSummary';
import { createSampleData } from '../../graph/transforms/tabularData';
import type { TabularData } from '../../graph/transforms/tabularData';
import {
  deleteCurrentProject,
  loadCurrentProject,
  saveCurrentProject,
} from '../../lib/storage/indexedDb';
import {
  createProjectSnapshot,
  deserializeGraphProject,
  serializeGraphProject,
} from '../../lib/storage/graphProject';
import { CustomizePanel } from './CustomizePanel';
import { DataGrid } from './DataGrid';
import { GraphCanvas } from './GraphCanvas';
import type { GraphCanvasHandle } from './GraphCanvas';

const emptyErrorSummary = errorBarTable(errorSummaryHeaders, [errorSummaryHeaders.map(() => '')], true);
const sampleErrorSummary = createErrorBarSamples().summary;
const emptyBoxSummary = boxSummaryTable();
const BarTemplateControls = lazy(() => import('./BarTemplateControls'));
const SupplyDemandResults = lazy(() => import('./SupplyDemandResults'));
const SupplyDemandInput = lazy(() => import('./SupplyDemandInput'));
const TreeInput = lazy(() => import('./TreeInput'));
const EquationInput = lazy(() => import('./EquationInput'));

interface GraphEditorProps {
  config: GraphEditorConfig;
}

type RenderedChartType = 'bar' | 'boxplot' | 'dotplot' | 'histogram' | 'line' | 'pie' | 'radar' | 'scatter' | 'supplydemand' | 'xy' | 'equation' | 'tree';

function ButtonIcon({ children }: { children: ReactNode }) {
  return <span aria-hidden="true" className="text-brand text-base leading-none">{children}</span>;
}

function createConfiguredData(config: GraphEditorConfig): TabularData {
  if (!config.sampleData) return createSampleData();
  return {
    columns: config.sampleData.columns.map((column) => ({ ...column })),
    rows: config.sampleData.rows.map((row) => ({ ...row, cells: [...row.cells] })),
  };
}

function createConfiguredSettings(config: GraphEditorConfig) {
  const defaults = createDefaultGraphSettings();
  return {
    ...defaults,
    ...config.initialSettings,
    hiddenSeriesIds: [...(config.initialSettings?.hiddenSeriesIds ?? defaults.hiddenSeriesIds)],
    seriesColors: [...(config.initialSettings?.seriesColors ?? defaults.seriesColors)],
  };
}

export function GraphEditor({ config }: GraphEditorProps) {
  const dataSectionRef = useRef<HTMLElement>(null);
  const graphCanvasRef = useRef<GraphCanvasHandle>(null);
  const previewSectionRef = useRef<HTMLElement>(null);
  const projectInputRef = useRef<HTMLInputElement>(null);
  const tableBackupRef = useRef<GraphProject['tableBackup']>(undefined);
  const createdAtRef = useRef(new Date().toISOString());
  const [data, setData] = useState(() => createConfiguredData(config));
  const isErrorBarPage = config.slug === '/error-bar-graph-maker/';
  const [errorSummaryData, setErrorSummaryData] = useState<TabularData | undefined>(
    () => isErrorBarPage ? sampleErrorSummary : undefined,
  );
  const isBoxPlotPage = config.slug === '/box-plot-maker/';
  const [boxSummaryData, setBoxSummaryData] = useState<TabularData>();
  const isTreePage=config.graphType==='tree';
  const isSupplyPage=config.graphType==='supplydemand';
  const isBarPage=['/bar-graph-maker/','/grouped-bar-chart-maker/','/horizontal-bar-graph-maker/','/stacked-bar-graph-maker/'].includes(config.slug);
  const [rememberTrees,setRememberTrees]=useState(true);
  const rememberTreesRef=useRef(true);
  const draftsRef=useRef<TreeDraft[]>([]);
  const activeDraftRef=useRef('initial');
  const [draftRevision,setDraftRevision]=useState(0);
  function snapshotTree(){return createProjectSnapshot({tableBackup:tableBackupRef.current,createdAt:createdAtRef.current,data,graphType:selectedChartType,settings});}
  const storeDraft=useCallback((project:GraphProject)=>{
    const draft={id:activeDraftRef.current,project};
    const index=draftsRef.current.findIndex(item=>item.id===draft.id);
    if(index<0) draftsRef.current=[...draftsRef.current,draft];else draftsRef.current=draftsRef.current.map((item,i)=>i===index?draft:item);
  },[]);
  const persistProject=useCallback(async (project:GraphProject)=>{
    if(isBarPage){storeDraft(project);return writeBarWorkspace(config.slug,{activeId:activeDraftRef.current,drafts:draftsRef.current});}
    if(isSupplyPage){storeDraft(project);return writeSupplyWorkspace({activeId:activeDraftRef.current,drafts:draftsRef.current});}
    if(!isTreePage) return saveCurrentProject(project,config.slug);
    storeDraft(project);
    if(rememberTreesRef.current) await writeTreeWorkspace({activeId:activeDraftRef.current,drafts:draftsRef.current});
  },[isTreePage,isSupplyPage,isBarPage,config.slug,storeDraft]);
  function restoreDraft(project:GraphProject){setIsSampleData(false);tableBackupRef.current=project.tableBackup;setData(project.data);dispatchSettings({type:'replace-settings',value:project.settings});setSelectedChartType(project.graphType);createdAtRef.current=project.createdAt;setTreeFitRequest(value=>value+1);setSavedState(null);}
  function openDraft(id:string){storeDraft(snapshotTree());const draft=draftsRef.current.find(item=>item.id===id);if(!draft)return;activeDraftRef.current=id;restoreDraft(draft.project);setDraftRevision(value=>value+1);if(isSupplyPage||isBarPage)void persistProject(draft.project).catch(()=>setStorageError('Could not save your graph collection. Download a project backup to keep your work.'));}
  async function changeRemember(checked:boolean){
    rememberTreesRef.current=checked;setRememberTrees(checked);
    try{localStorage.setItem(treeRememberKey,String(checked));if(checked)await persistProject(snapshotTree());else{await writeTreeWorkspace(null);await deleteCurrentProject(config.slug);}setIsStorageAvailable(true);setStorageError(null);}
    catch{setIsStorageAvailable(false);setStorageError('Could not update saved copies. Browser storage may be unavailable. Download a project backup to keep your work.');}
  }
  const [equationBusy, setEquationBusy] = useState(true);
  const [treeFitRequest, setTreeFitRequest] = useState(0);
  const [isSampleData, setIsSampleData] = useState(true);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [isProjectReady, setIsProjectReady] = useState(false);
  const [isResetConfirming, setIsResetConfirming] = useState(false);
  const [isStorageAvailable, setIsStorageAvailable] = useState(true);
  const [projectError, setProjectError] = useState<string | null>(null);
  // Storage completion owns only storage feedback, never export or capacity errors.
  const [storageError, setStorageError] = useState<string | null>(null);
  const [projectNotice, setProjectNotice] = useState<string | null>(null);
  const [selectedChartType, setSelectedChartType] = useState<RenderedChartType>(config.graphType);
  const [savedState, setSavedState] = useState<{ data: TabularData; boxSummaryData?: TabularData; errorSummaryData?: TabularData; settings: ReturnType<typeof createConfiguredSettings>; chartType: RenderedChartType } | null>(null);
  const [saveStatus, setSaveStatus] = useState<'checking' | 'error' | 'saved' | 'saving'>('checking');
  const [settings, dispatchSettings] = useReducer(
    graphSettingsReducer,
    config,
    createConfiguredSettings,
  );

  const isErrorBar = isErrorBarPage && selectedChartType === 'bar';
  const isErrorSummary = isErrorBar && settings.errorBarInputMode === 'summary';
  const errorSummary = errorSummaryData ?? emptyErrorSummary;
  const summaryErrorsAndGroups = useMemo(
    () => summaryErrorBars(errorSummary, settings.errorBarKind ?? 'sd'),
    [errorSummary, settings.errorBarKind],
  );
  const rawErrorsAndGroups = useMemo(
    () => isErrorBar && !isErrorSummary ? rawErrorBars(data, settings.errorBarRawKind ?? 'sd') : { groups: [], errors: [] },
    [data, isErrorBar, isErrorSummary, settings.errorBarRawKind],
  );
  const errorBars = useMemo(() => isErrorBar ? {
    groups: isErrorSummary ? summaryErrorsAndGroups.groups : rawErrorsAndGroups.groups,
    invalid: isErrorSummary ? summaryErrorsAndGroups.rowErrors.size > 0 : rawErrorsAndGroups.errors.length > 0,
  } : undefined, [isErrorBar, isErrorSummary, summaryErrorsAndGroups, rawErrorsAndGroups]);

  const isSummaryMode = isBoxPlotPage && selectedChartType === 'boxplot' && settings.boxPlotInputMode === 'summary';
  const summaryTable = boxSummaryData ?? emptyBoxSummary;
  const summaryErrors = useMemo(() => isSummaryMode ? validateBoxSummary(summaryTable).errors : new Map<string, string[]>(), [isSummaryMode, summaryTable]);
  const chartSettings = !isSummaryMode && settings.boxPlotInputMode === 'summary'
    ? { ...settings, boxPlotInputMode: 'raw' as const } : settings;

  function fillBoxSummary() {
    const converted = boxSummaryFromRaw(data);
    if (!converted) {
      setProjectError('Add compatible numeric observations in Raw data before filling a summary.');
      return;
    }
    if (summaryTable.rows.some(row => row.cells.some(cell => cell.trim()))
      && !window.confirm('Replace the current summary with values calculated from your raw data?')) return;
    setBoxSummaryData(converted);
    setProjectError(null);
    setProjectNotice('Filled the summary using the true minimum and maximum.');
  }

  const openBoxSummaryExample = useEffectEvent(() => {
    if (window.location.hash !== '#box-summary-example') return;
    window.history.replaceState(window.history.state, '', '#editor');
    if (summaryTable.rows.some(row => row.cells.some(cell => cell.trim()))
      && !window.confirm('Load the five-number summary example? This replaces the summary table and keeps your raw data.')) return;
    if (selectedChartType !== 'boxplot') selectChartType('boxplot');
    setBoxSummaryData(createBoxSummaryExample());
    dispatchSettings({ type: 'set-box-plot-input-mode', value: 'summary' });
    setProjectError(null);
    setProjectNotice('Loaded the five-number summary example.');
    window.requestAnimationFrame(() => dataSectionRef.current?.scrollIntoView({ block: 'start' }));
  });

  useEffect(() => {
    if (!isBoxPlotPage || !isProjectReady) return;
    const handleHash = () => openBoxSummaryExample();
    window.addEventListener('hashchange', handleHash);
    handleHash();
    return () => window.removeEventListener('hashchange', handleHash);
  }, [isBoxPlotPage, isProjectReady]);

  function applyBarTemplate(template: BarTemplate) {
    if(!isBarPage||template.page!==config.slug)return;
    storeDraft(snapshotTree());
    if(draftsRef.current.length>=barDraftLimit){setProjectError('You have 20 graphs on this page. Delete a graph from My graphs before opening another template.');return;}
    const next=createProjectSnapshot({createdAt:new Date().toISOString(),graphType:'bar',
      data:{columns:template.data.columns.map(column=>({...column})),rows:template.data.rows.map(row=>({...row,cells:[...row.cells]}))},
      settings:{...createDefaultGraphSettings(),title:template.name,orientation:template.orientation,barLayout:template.page==='/stacked-bar-graph-maker/'?'stacked':'grouped',xAxisTitle:template.xAxisTitle,yAxisTitle:template.yAxisTitle,showLegend:true,showValueLabels:true}});
    activeDraftRef.current=crypto.randomUUID();restoreDraft(next);storeDraft(next);setDraftRevision(value=>value+1);
    window.history.replaceState(null,'','#editor');
    setProjectError(null);setProjectNotice(`Opened ${template.name}. Your previous graph is available in My graphs.`);
    void persistProject(next).catch(()=>setStorageError('Your graphs remain available this session, but saving failed. Download project backups to keep them.'));
    window.requestAnimationFrame(()=>previewSectionRef.current?.scrollIntoView({behavior:'smooth',block:'start'}));
  }

  function scrollToEditorSection(section: 'customize' | 'data' | 'preview') {
    if (section === 'customize') {
      setIsCustomizeOpen(true);
      window.requestAnimationFrame(() => {
        document.getElementById('customize-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      return;
    }

    const target = section === 'data' ? dataSectionRef.current : previewSectionRef.current;
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const interpretation = useMemo(() => detectDataShape(data), [data]);
  const scatterData = useMemo(
    () => createScatterData(data, settings.scatterXColumnId, settings.scatterYColumnId),
    [data, settings.scatterXColumnId, settings.scatterYColumnId],
  );
  const pieData = useMemo(
    () => createPieData(data, settings.pieSeriesColumnId),
    [data, settings.pieSeriesColumnId],
  );
  const histogramData = useMemo(
    () => createHistogramData(data, settings.histogramSeriesColumnId, settings.histogramBinCount),
    [data, settings.histogramBinCount, settings.histogramSeriesColumnId],
  );
  const dotPlotData = useMemo(
    () => createDotPlotData(data, settings.dotPlotSeriesColumnId),
    [data, settings.dotPlotSeriesColumnId],
  );
  const supplyDemandData = useMemo(
    () => createSupplyDemandData(data, {
      demandColumnId: settings.supplyDemandDemandColumnId,
      supplyColumnId: settings.supplyDemandSupplyColumnId,
      xColumnId: settings.supplyDemandXColumnId,
    }),
    [
      data,
      settings.supplyDemandDemandColumnId,
      settings.supplyDemandSupplyColumnId,
      settings.supplyDemandXColumnId,
    ],
  );
  const boxPlotData = useMemo(() => createBoxPlotData(data), [data]);
  const activeSeriesColumnIndexes = selectedChartType === 'tree' ? [] : selectedChartType === 'boxplot'
    ? isSummaryMode ? [] : boxPlotData.groups.map((group) => group.columnIndex)
    : selectedChartType === 'histogram'
    ? histogramData.numericColumnIndexes
    : selectedChartType === 'dotplot'
    ? dotPlotData.numericColumnIndexes
    : selectedChartType === 'supplydemand'
    ? [supplyDemandData.demandColumnIndex, supplyDemandData.supplyColumnIndex]
      .filter((index): index is number => index !== null)
    : selectedChartType === 'xy' || selectedChartType === 'equation'
    ? xyColumns(data).slice(1)
    : (selectedChartType === 'scatter') && scatterData.yColumnIndex !== null
      ? [scatterData.yColumnIndex]
      : interpretation.seriesColumnIndexes;
  const seriesDefinitions = activeSeriesColumnIndexes.map((columnIndex, index) => ({
    columnId: data.columns[columnIndex].id,
    columnIndex,
    name: data.columns[columnIndex]?.name.trim() || `Series ${index + 1}`,
  }));
  const seriesNames = seriesDefinitions.map((series) => series.name);
  const seriesColumnIds = seriesDefinitions.map((series) => series.columnId);
  const visibleSeriesIndexes = getVisibleSeriesIndexes(settings, seriesColumnIds);
  const visibleSeriesColumnIndexes = visibleSeriesIndexes
    .map((index) => seriesDefinitions[index].columnIndex);
  const hasVisibleMixedScale = selectedChartType !== 'tree' && selectedChartType !== 'equation' && selectedChartType !== 'boxplot' && selectedChartType !== 'dotplot' && selectedChartType !== 'histogram' && selectedChartType !== 'supplydemand'
    && hasMixedSeriesScale(data, visibleSeriesColumnIndexes);
  const dimensionName = interpretation.dimensionColumnIndex === null
    ? 'None'
    : data.columns[interpretation.dimensionColumnIndex]?.name.trim() || 'Unnamed column';
  const selectedChartLabel = selectedChartType === 'tree' ? 'Tree' : selectedChartType === 'line'
    ? 'Line'
    : selectedChartType === 'boxplot'
      ? 'Box Plot'
    : selectedChartType === 'histogram'
      ? 'Histogram'
    : selectedChartType === 'dotplot'
      ? 'Dot Plot'
    : selectedChartType === 'pie'
      ? 'Pie'
    : selectedChartType === 'radar'
      ? 'Radar'
    : selectedChartType === 'supplydemand'
      ? 'Supply & Demand'
      : selectedChartType === 'equation' ? 'Equation' : selectedChartType === 'scatter' ? 'Scatter' : selectedChartType === 'xy' ? 'XY' : 'Bar';
  const recommendedRenderedType = interpretation.recommendation === 'Line'
    ? 'line'
    : interpretation.recommendation === 'Box Plot'
      ? 'boxplot'
    : interpretation.recommendation === 'Histogram'
      ? 'histogram'
    : interpretation.recommendation === 'Bar'
      ? 'bar'
      : interpretation.recommendation === 'Pie'
        ? 'pie'
        : interpretation.recommendation === 'Scatter' ? 'scatter' : null;
  const recommendationLabel = interpretation.recommendation === 'Scatter'
    ? 'Scatter plot'
    : `${interpretation.recommendation} chart`;
  const hasUsableScatterColumns = scatterData.xColumnIndex !== null && scatterData.yColumnIndex !== null;
  const suppressRecommendation = isErrorBar || isSummaryMode || selectedChartType === 'tree' || selectedChartType === 'equation' || (selectedChartType === 'xy' && hasUsableScatterColumns)
    || (selectedChartType === 'scatter' && hasUsableScatterColumns)
    || (selectedChartType === 'dotplot' && dotPlotData.isCompatible)
    || (selectedChartType === 'supplydemand' && supplyDemandData.isCompatible)
    || (selectedChartType === 'radar' && interpretation.columns[0]?.type === 'text/category');
  const hasDifferentRecommendation = selectedChartLabel !== interpretation.recommendation
    && !suppressRecommendation;
  const isSelectedChartIncompatible = hasDifferentRecommendation && (
    ((selectedChartType === 'scatter' || selectedChartType === 'xy') && !hasUsableScatterColumns)
    || (selectedChartType === 'pie' && !pieData.isCompatible)
    || (selectedChartType === 'histogram' && !histogramData.isCompatible)
    || (selectedChartType === 'dotplot' && !dotPlotData.isCompatible)
    || (selectedChartType === 'supplydemand' && !supplyDemandData.isCompatible)
    || (selectedChartType === 'boxplot' && !boxPlotData.isCompatible)
    || (selectedChartType === 'radar' && interpretation.columns[0]?.type !== 'text/category')
  );
  const detectedRelationship = selectedChartType === 'supplydemand'
    ? `${supplyDemandData.xName || 'Quantity'} → ${[supplyDemandData.demandName, supplyDemandData.supplyName].filter(Boolean).join(', ') || 'Demand, Supply'}`
    : scatterData.xColumnIndex !== null && scatterData.yColumnIndex !== null
    && (interpretation.shape === 'numeric-xy' || selectedChartType === 'scatter' || selectedChartType === 'xy')
    ? `${scatterData.xName || 'X'} → ${scatterData.yName || 'Y'}`
    : [dimensionName !== 'None' ? dimensionName : '', seriesNames.join(', ')].filter(Boolean).join(' → ') || 'No usable columns';

  function selectChartType(chartType: RenderedChartType) {
    if (chartType === selectedChartType) return;
    if (selectedChartType === 'equation' && tableBackupRef.current) {
      const backup = tableBackupRef.current;
      tableBackupRef.current = undefined;
      setData(backup.data);
      dispatchSettings({type:'replace-settings',value:{...backup.settings,equations:settings.equations}});
      setSelectedChartType(chartType);
      setProjectNotice('Restored your table and chart settings.');
      return;
    }
    if (chartType === 'equation') {
      tableBackupRef.current = {data,settings};
      setProjectNotice('Equation graphs calculate X/Y points. Your table is preserved; switch back to a table chart to restore it.');
    }
    if (chartType === 'tree' && selectedChartType !== 'tree') {
      dispatchSettings({ type: 'replace-settings', value: { ...settings, title: 'Tree graph', orientation: 'horizontal' } });
    }
    if (chartType === 'equation') dispatchSettings({type:'replace-settings',value:{...settings,cartesian:{...coordinatePlane,xStep:null,yStep:null},title:'Equation graph',xAxisTitle:'X',yAxisTitle:'Y',showValueLabels:false}});
    if (chartType === 'boxplot') {
      const labels = createBoxPlotSuggestedLabels(data);
      if (labels) dispatchSettings({ type: 'replace-settings', value: { ...settings, ...labels } });
    }
    if (chartType === 'dotplot') {
      const labels = createDotPlotSuggestedLabels(data, settings.dotPlotSeriesColumnId);
      if (labels) dispatchSettings({ type: 'replace-settings', value: { ...settings, ...labels } });
    }
    if (chartType === 'supplydemand') {
      dispatchSettings({
        type: 'replace-settings',
        value: { ...settings, ...createSupplyDemandSuggestedLabels(data) },
      });
    }
    setSelectedChartType(chartType);
  }

  function setDotPlotSeries(columnId: string) {
    const labels = createDotPlotSuggestedLabels(data, columnId);
    dispatchSettings({
      type: 'replace-settings',
      value: {
        ...settings,
        ...(labels ?? {}),
        dotPlotSeriesColumnId: columnId,
      },
    });
  }

  function setSupplyDemandColumn(role: 'demand' | 'supply' | 'x', columnId: string) {
    const actionType = role === 'x'
      ? 'set-supply-demand-x-column'
      : role === 'demand'
        ? 'set-supply-demand-demand-column'
        : 'set-supply-demand-supply-column';
    const selectedColumn = data.columns.find((column) => column.id === columnId);
    dispatchSettings({
      type: 'replace-settings',
      value: {
        ...settings,
        ...(role === 'x' && selectedColumn ? { xAxisTitle: selectedColumn.name || 'Quantity' } : {}),
        ...(actionType === 'set-supply-demand-x-column' ? { supplyDemandXColumnId: columnId } : {}),
        ...(actionType === 'set-supply-demand-demand-column' ? { supplyDemandDemandColumnId: columnId } : {}),
        ...(actionType === 'set-supply-demand-supply-column' ? { supplyDemandSupplyColumnId: columnId } : {}),
      },
    });
  }

  function toggleSeriesVisibility(columnId: string): boolean {
    const seriesIndex = seriesColumnIds.indexOf(columnId);
    if (seriesIndex === -1) return false;
    const isVisible = visibleSeriesIndexes.includes(seriesIndex);
    if (isVisible && visibleSeriesIndexes.length === 1) return false;
    dispatchSettings({
      columnId,
      seriesColumnIds,
      type: 'toggle-series-visibility',
    });
    return true;
  }

  function setScatterColumn(axis: 'x' | 'y', columnId: string) {
    const selectedIndex = scatterData.numericColumnIndexes.find((index) => data.columns[index]?.id === columnId);
    if (selectedIndex === undefined) return;
    const xIndex = axis === 'x' ? selectedIndex : scatterData.xColumnIndex;
    const yIndex = axis === 'y' ? selectedIndex : scatterData.yColumnIndex;
    if (xIndex === null || yIndex === null || xIndex === yIndex) return;
    const xName = data.columns[xIndex]?.name.trim() || 'X';
    const yName = data.columns[yIndex]?.name.trim() || 'Y';
    dispatchSettings({
      type: 'replace-settings',
      value: {
        ...settings,
        scatterXColumnId: data.columns[xIndex].id,
        scatterYColumnId: data.columns[yIndex].id,
        title: `${yName} by ${xName}`,
        xAxisTitle: xName,
        yAxisTitle: yName,
      },
    });
  }

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        if(isBarPage){
          const workspace=await readBarWorkspace(config.slug);
          if(cancelled)return;
          if(workspace){draftsRef.current=workspace.drafts;activeDraftRef.current=workspace.activeId;const project=workspace.drafts.find(d=>d.id===workspace.activeId)!.project;tableBackupRef.current=project.tableBackup;setData(project.data);dispatchSettings({type:'replace-settings',value:project.settings});setSelectedChartType(project.graphType);createdAtRef.current=project.createdAt;setIsSampleData(false);setDraftRevision(value=>value+1);setSaveStatus('saving');return;}
        }
        if(isSupplyPage){
          const workspace=await readSupplyWorkspace();
          if(cancelled)return;
          if(workspace){draftsRef.current=workspace.drafts;activeDraftRef.current=workspace.activeId;const project=workspace.drafts.find(item=>item.id===workspace.activeId)!.project;tableBackupRef.current=project.tableBackup;setData(project.data);dispatchSettings({type:'replace-settings',value:project.settings});setSelectedChartType(project.graphType);createdAtRef.current=project.createdAt;setIsSampleData(false);setDraftRevision(value=>value+1);setSaveStatus('saving');return;}
        }
        if(isTreePage){
          const remember=localStorage.getItem(treeRememberKey)!=='false';rememberTreesRef.current=remember;setRememberTrees(remember);
          if(!remember){setSaveStatus('saved');return;}
          const workspace=await readTreeWorkspace();
          if(cancelled)return;
          if(workspace){draftsRef.current=workspace.drafts;activeDraftRef.current=workspace.activeId;const project=workspace.drafts.find(item=>item.id===workspace.activeId)!.project;tableBackupRef.current=project.tableBackup;setData(project.data);dispatchSettings({type:'replace-settings',value:project.settings});setSelectedChartType(project.graphType);createdAtRef.current=project.createdAt;setIsSampleData(false);setDraftRevision(value=>value+1);setSaveStatus('saving');return;}
        }
        const stored = await loadCurrentProject(config.slug);
        if (cancelled) return;

        const storedProjectMatchesPage = stored.status === 'ready'
          && (config.slug === '/' || isErrorBarPage || stored.project.graphType === config.graphType || (isBoxPlotPage && !!stored.project.boxSummaryData) || (stored.project.graphType === 'equation' && !!stored.project.tableBackup));

        if (storedProjectMatchesPage) {
          tableBackupRef.current = stored.project.tableBackup;
          if (isBoxPlotPage) setBoxSummaryData(stored.project.boxSummaryData);
          if (isErrorBarPage) setErrorSummaryData(stored.project.errorSummaryData);
          setData(stored.project.data);
          dispatchSettings({ type: 'replace-settings', value: stored.project.settings });
          setSelectedChartType(stored.project.graphType);
          createdAtRef.current = stored.project.createdAt;
          setIsSampleData(false);
          setProjectNotice('Restored your previous project from this device.');
        } else if (stored.status === 'ready') {
          await deleteCurrentProject(config.slug);
          if (cancelled) return;
          tableBackupRef.current = undefined;
    setData(createConfiguredData(config));
          dispatchSettings({ type: 'replace-settings', value: createConfiguredSettings(config) });
          setSelectedChartType(config.graphType);
          createdAtRef.current = new Date().toISOString();
          setIsSampleData(true);
          setProjectNotice('Opened this tool with its recommended chart preset.');
        } else if (stored.status === 'corrupt') {
          await deleteCurrentProject(config.slug);
          if (cancelled) return;
          setProjectError('The saved local project was corrupted, so a new graph was opened instead.');
        }
        setSaveStatus('saving');
      } catch {
        if (!cancelled) {
          setIsStorageAvailable(false);
          setSaveStatus('error');
          setStorageError('Local saving is unavailable in this browser. Export a project file to keep a copy.');
        }
      } finally {
        if (!cancelled) setIsProjectReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [config,isTreePage,isSupplyPage,isBarPage,isBoxPlotPage,isErrorBarPage]);

  useEffect(() => {
    if (!isProjectReady || !isStorageAvailable) return;

    const timer = window.setTimeout(() => {
      setSaveStatus('saving');
      const project = createProjectSnapshot({tableBackup:tableBackupRef.current, boxSummaryData, errorSummaryData,
        createdAt: createdAtRef.current,
        data,
        graphType: selectedChartType,
        settings,
      });

      void persistProject(project)
        .then(() => {
          setStorageError(null);
          setSavedState({ data, boxSummaryData, errorSummaryData, settings, chartType: selectedChartType });
          setSaveStatus('saved');
        })
        .catch(() => {
          setIsStorageAvailable(false);
          setSaveStatus('error');
          setStorageError('Local saving is unavailable in this browser. Export a project file to keep a copy.');
        });
    }, 350);

    return () => window.clearTimeout(timer);
  }, [config.slug, data, boxSummaryData, errorSummaryData, isProjectReady, isStorageAvailable, selectedChartType, settings,rememberTrees,persistProject]);

  const setEquationData = useCallback((nextData: TabularData) => { setData(nextData); }, []);
  function setCartesian(axes: CartesianSettings) { const error=cartesianError(axes); if(error) {setProjectError(error);return;} dispatchSettings({type:'replace-settings', value:{...settings,cartesian:axes}}); }
  function addPointNames() {
    const next = addColumn(data, 'Point name');
    next.columns[next.columns.length - 1] = {...next.columns[next.columns.length - 1], kind:'label'};
    updateData(next,'structure');
  }
  function plotCoordinate(x: number, y: number) {
    const detected = xyColumns(data); const indexes = detected.length ? detected : data.columns.flatMap((column,index) => column.kind === 'number' ? [index] : []); if (indexes.length < 2) return;
    let next = addRow(data); const row = next.rows.length - 1;
    next = updateCell(next, next.rows[row].id, next.columns[indexes[0]].id, String(x));
    next = updateCell(next, next.rows[row].id, next.columns[indexes[1]].id, String(y));
    updateData(next);
  }
  function updateData(nextData: TabularData, intent: 'edit' | 'replace' | 'structure' = 'edit', pastedTitle?: string) {
    setData(nextData);
    setIsSampleData(false);
    if (selectedChartType === 'tree' || isErrorBar) return;
    if (intent === 'replace') {
      const adaptiveSettings = createAdaptiveSettings(nextData, settings);
      const boxPlotLabels = selectedChartType === 'boxplot'
        ? createBoxPlotSuggestedLabels(nextData)
        : null;
      const dotPlotLabels = selectedChartType === 'dotplot'
        ? createDotPlotSuggestedLabels(nextData)
        : null;
      const supplyDemandLabels = selectedChartType === 'supplydemand'
        ? createSupplyDemandSuggestedLabels(nextData)
        : null;
      dispatchSettings({
        type: 'replace-settings',
        value: { ...adaptiveSettings, ...boxPlotLabels, ...dotPlotLabels, ...supplyDemandLabels, ...(selectedChartType === 'supplydemand' && settings.supplyDemandInputMode === 'schedule' ? {xAxisTitle:'Quantity',yAxisTitle:'Price'} : {}), ...(selectedChartType === 'xy' ? xyLabels(nextData) : {}), ...(pastedTitle ? {title:pastedTitle} : {}) },
      });
    } else if (intent === 'structure' || settings.title === 'Untitled Graph') {
      const suggested = selectedChartType === 'xy' ? xyLabels(data) : selectedChartType === 'supplydemand'
        ? createSupplyDemandSuggestedLabels(data)
        : selectedChartType === 'dotplot'
        ? createDotPlotSuggestedLabels(data, settings.dotPlotSeriesColumnId)
          ?? createSuggestedLabels(data, interpretation)
        : createSuggestedLabels(data, interpretation);
      const defaults = createDefaultGraphSettings();
      const labelsAreAutomatic = isSampleData || (
        settings.title === suggested.title
        && settings.xAxisTitle === suggested.xAxisTitle
        && settings.yAxisTitle === suggested.yAxisTitle
      ) || (
        settings.title === defaults.title
        && settings.xAxisTitle === defaults.xAxisTitle
        && settings.yAxisTitle === defaults.yAxisTitle
      );
      if (labelsAreAutomatic) {
        const nextLabels = selectedChartType === 'xy' ? xyLabels(nextData) : selectedChartType === 'supplydemand'
          ? createSupplyDemandSuggestedLabels(nextData)
          : selectedChartType === 'dotplot'
          ? createDotPlotSuggestedLabels(nextData, settings.dotPlotSeriesColumnId)
          : createSuggestedLabels(nextData);
        dispatchSettings({
          type: 'replace-settings',
          value: { ...settings, ...(nextLabels ?? {}) },
        });
      }
    }
  }

  async function saveNow() {
    setSaveStatus('saving');
    try {
      await persistProject(createProjectSnapshot({tableBackup:tableBackupRef.current, boxSummaryData, errorSummaryData,
        createdAt: createdAtRef.current,
        data,
        graphType: selectedChartType,
        settings,
      }));
      setIsStorageAvailable(true);
      setStorageError(null);
      setProjectNotice(null);
      setSavedState({ data, boxSummaryData, errorSummaryData, settings, chartType: selectedChartType });
      setSaveStatus('saved');
      return true;
    } catch {
      setIsStorageAvailable(false);
      setSaveStatus('error');
      setStorageError('Local saving is unavailable in this browser. Export a project file to keep a copy.');
      return false;
    }
  }

  async function exportGraph(type: 'png' | 'svg') {
    if (selectedChartType === 'equation' && equationBusy) { setProjectError('Wait for the equation graph to finish updating before exporting.'); return; }
    try {
      const dataUrl = await graphCanvasRef.current?.exportImage(type);
      if (!dataUrl) {setProjectError('Add valid data before exporting the graph.');return;}
      downloadDataUrl(dataUrl, createDownloadFilename(settings.title, type));
      setProjectError(null);
      setProjectNotice(`${type.toUpperCase()} generated—check your downloads.`);
    } catch {setProjectError(`${type.toUpperCase()} export failed. Try again or choose another format.`);}
  }

  function exportCsv() {
    downloadTextFile(
      serializeDatasetAsCsv(isErrorSummary ? visibleErrorSummary(errorSummary, settings.errorBarKind ?? 'sd') : isSummaryMode ? summaryTable : data),
      createDownloadFilename(settings.title, 'csv'),
      'text/csv;charset=utf-8',
    );
  }

  function exportProject() {
    const project = createProjectSnapshot({tableBackup:tableBackupRef.current, boxSummaryData, errorSummaryData,
      createdAt: createdAtRef.current,
      data,
      graphType: selectedChartType,
      settings,
    });
    downloadTextFile(
      serializeGraphProject(project),
      createDownloadFilename(settings.title, 'graphmaker.json'),
      'application/json',
    );
  }

  async function importProject(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const parsed = deserializeGraphProject(await file.text());
      if (!parsed.ok) {
        setProjectError(parsed.error);
        return;
      }
      const hasBoxSummaryEdits = isBoxPlotPage && boxSummaryData?.rows.some(row => row.cells.some(cell => cell.trim()));
      if (((isBoxPlotPage || isErrorBarPage) && !isSampleData || hasBoxSummaryEdits)
        && !window.confirm('Replace the current project with this backup?')) return;
      tableBackupRef.current = parsed.project.tableBackup;
      if (isBoxPlotPage) setBoxSummaryData(parsed.project.boxSummaryData);
      if (isErrorBarPage) setErrorSummaryData(parsed.project.errorSummaryData);
      setData(parsed.project.data);
      dispatchSettings({ type: 'replace-settings', value: parsed.project.settings });
      setSelectedChartType(parsed.project.graphType);
      createdAtRef.current = parsed.project.createdAt;
      setIsSampleData(false);
      setProjectError(null);
      setProjectNotice(`Imported ${file.name}. It will be saved locally on this device.`);
      setSaveStatus('saving');
    } catch {
      setProjectError('This project file could not be opened. Choose a valid GraphMaker JSON file.');
    }
  }

  async function resetGraph(loadScatterExample = false) {
    const createdAt = new Date().toISOString();
    try {
      await deleteCurrentProject(config.slug);
    } catch {
      // The new project will still replace the old record during the next autosave.
    }

    tableBackupRef.current = undefined;
    setBoxSummaryData(undefined);
    setErrorSummaryData(isErrorBarPage ? sampleErrorSummary : undefined);
    setData(createConfiguredData(config));
    dispatchSettings({
      type: 'replace-settings',
      value: loadScatterExample ? { ...createConfiguredSettings(config), showTrendline: true } : createConfiguredSettings(config),
    });
    setSelectedChartType(config.graphType);
    createdAtRef.current = createdAt;
    setIsSampleData(true);
    setIsCustomizeOpen(false);
    setIsResetConfirming(false);
    setProjectError(null);
    setProjectNotice(loadScatterExample ? 'Loaded the study-hours example with a line of best fit.' : 'Started a new graph.');
    setSaveStatus('saving');
  }

  const currentSaveStatus = saveStatus === 'saved' && (savedState?.data !== data || savedState?.boxSummaryData !== boxSummaryData || savedState?.errorSummaryData !== errorSummaryData || savedState?.settings !== settings || savedState?.chartType !== selectedChartType) ? 'saving' : saveStatus;

  return (
    <section
      aria-labelledby="editor-heading"
      aria-busy={!isProjectReady}
      inert={!isProjectReady}
      className="border-border bg-surface shadow-editor overflow-hidden rounded-xl border"
      data-graph-type={config.graphType}
    >
      <h2 className="sr-only" id="editor-heading">Graph editor</h2>

      {!isProjectReady && (
        <p className="border-border bg-surface-subtle border-b px-4 py-2 text-center text-sm font-medium" role="status">
          Loading your locally saved graph…
        </p>
      )}

      <fieldset className="contents" disabled={!isProjectReady}>

      {config.slug === '/' ? <>
      <label className="border-border block border-b p-3 text-sm font-semibold lg:hidden">
        Chart type
        <select className="border-border focus:border-brand mt-2 min-h-11 w-full rounded-md border bg-white px-3" value={selectedChartType} onChange={(event) => selectChartType(event.target.value as RenderedChartType)}>
          {graphTools.map((tool) => <option key={tool.type} value={tool.type}>{tool.label}</option>)}
        </select>
      </label>
      <div aria-label="Choose a graph type" className="border-border hidden min-w-0 flex-wrap gap-2 border-b p-3 lg:flex" role="radiogroup">
        {graphTools.map(({ label, icon, type: renderedType }) => {
          const isSelected = renderedType === selectedChartType;

          return (
            <button
              aria-checked={isSelected}
              role="radio"
              tabIndex={isSelected ? 0 : -1}
              onKeyDown={(event) => {
                const directions: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
                const direction = directions[event.key];
                if (direction === undefined && event.key !== 'Home' && event.key !== 'End') return;
                event.preventDefault();
                const index = graphTools.findIndex((tool) => tool.type === selectedChartType);
                const next = event.key === 'Home' ? 0 : event.key === 'End' ? graphTools.length - 1 : (index + direction + graphTools.length) % graphTools.length;
                selectChartType(graphTools[next].type);
                event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
              }}
              className={isSelected
                ? 'bg-brand shrink-0 rounded-md border border-brand px-3.5 py-2 text-sm font-semibold text-white shadow-sm'
                : 'border-border text-text hover:border-slate-300 hover:bg-surface-subtle shrink-0 rounded-md border bg-white px-3.5 py-2 text-sm font-medium'}
              key={label}
              onClick={() => renderedType && selectChartType(renderedType)}
              type="button"
            >
              <span aria-hidden="true" className="mr-2" data-chart-icon={renderedType}>{icon}</span>
              {label}
            </button>
          );
        })}
      </div>

      </> : (
        <div className={`border-border flex min-w-0 flex-wrap items-end justify-between gap-3 border-b p-3 ${isBarPage ? 'bar-mobile-toolbar' : ''}`} data-specialist-toolbar>
          <div className="flex min-w-0 flex-wrap items-end gap-4">
            <p className="self-center text-sm font-semibold" aria-live="polite">
              {isErrorBar ? 'Error bars' : selectedChartType === 'bar' && interpretation.seriesColumnIndexes.length > 1
                ? (settings.barLayout === 'stacked' ? 'Stacked bars' : 'Grouped bars')
                : graphTools.find(tool => tool.type === selectedChartType)?.name}
            </p>
            {selectedChartType === 'bar' && !isErrorBar && (
              <fieldset className="min-w-0 text-sm">
                <legend className="font-semibold">Bar orientation</legend>
                <div className="mt-1 flex flex-wrap gap-x-4">
                  {(['vertical', 'horizontal'] as const).map(orientation => (
                    <label key={orientation} className="flex min-h-11 cursor-pointer items-center gap-2">
                      <input type="radio" name="bar-orientation" value={orientation}
                        className="accent-brand h-4 w-4"
                        checked={settings.orientation === orientation}
                        onChange={() => dispatchSettings({ type: 'set-orientation', value: orientation })} />
                      {orientation === 'vertical' ? 'Vertical' : 'Horizontal'}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
          </div>
          {selectedChartType === 'bar' && !isErrorBar && <fieldset className="min-w-0 text-sm">
            <legend className="font-semibold">Bar layout</legend>
            <div className="mt-1 flex flex-wrap gap-x-4">
              {(['grouped', 'stacked'] as const).map(layout => <label key={layout} className="flex min-h-11 cursor-pointer items-center gap-2">
                <input type="radio" name="bar-layout" className="accent-brand h-4 w-4" checked={(settings.barLayout ?? 'grouped') === layout}
                  onChange={() => dispatchSettings({ type: 'set-bar-layout', value: layout })} />
                {layout === 'grouped' ? 'Grouped' : 'Stacked'}
              </label>)}
            </div>
          </fieldset>}
          <label className="text-text-muted w-full text-sm font-medium sm:w-auto">
            Change chart type
            <select className="border-border text-text focus:border-brand mt-1 block min-h-11 w-full rounded-md border bg-white px-3 sm:w-52"
              value={selectedChartType} onChange={event => selectChartType(event.target.value as RenderedChartType)}>
              {graphTools.map(tool => <option key={tool.type} value={tool.type}>{tool.label}</option>)}
            </select>
          </label>
        </div>
      )}

      <nav aria-label="Editor sections" className="border-border bg-surface sticky top-0 z-10 grid grid-cols-3 border-b p-2 lg:hidden">
        <button className="text-text hover:bg-surface-subtle min-h-10 rounded-md px-2 text-sm font-semibold" onClick={() => scrollToEditorSection('preview')} type="button">
          Preview
        </button>
        <button className="text-text hover:bg-surface-subtle min-h-10 rounded-md px-2 text-sm font-semibold" onClick={() => scrollToEditorSection('data')} type="button">
          Edit data
        </button>
        <button aria-label="Open customization" className="text-text hover:bg-surface-subtle min-h-10 rounded-md px-2 text-sm font-semibold" onClick={() => scrollToEditorSection('customize')} type="button">
          Customize
        </button>
      </nav>

      <div className={isSummaryMode ? "grid min-w-0 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]" : "grid min-w-0 lg:grid-cols-[2fr_3fr]"}>
        <section aria-labelledby="data-heading" className="border-border order-2 min-w-0 scroll-mt-14 border-t p-4 sm:p-5 lg:order-1 lg:border-t-0 lg:border-r" id="data-editor" ref={dataSectionRef}>
          {isErrorBar && <ErrorBarControls settings={settings} data={errorSummary}
            rowErrors={summaryErrorsAndGroups.rowErrors} onChange={next => { setErrorSummaryData(next); setIsSampleData(false); }}
            onSettings={changes => dispatchSettings({ type: 'replace-settings', value: { ...settings, ...changes } })} />}
          {isBoxPlotPage && selectedChartType === 'boxplot' && <fieldset className="border-border mb-4 rounded-md border p-3" id="box-summary-example">
            <legend className="px-1 text-sm font-semibold">Box plot input mode</legend>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {(['raw', 'summary'] as const).map(mode => <label className="flex min-h-10 items-center gap-2 text-sm font-medium" key={mode}>
                <input className="accent-brand" type="radio" name="box-plot-input-mode" checked={isSummaryMode === (mode === 'summary')}
                  onChange={() => {
                    dispatchSettings({ type: 'set-box-plot-input-mode', value: mode });
                    setProjectError(null);
                  }} />
                {mode === 'raw' ? 'Raw data' : 'Five-number summary'}
              </label>)}
            </div>
            {isSummaryMode && <>
              <button className="button-secondary mt-2" type="button" onClick={fillBoxSummary}>Fill from my raw data</button>
              <p className="text-text-muted mt-1 text-sm">Uses each group’s true minimum and maximum, including any outliers in the raw data.</p>
            </>}
          </fieldset>}
          {config.graphType === 'scatter' && <button
            className="button-secondary mb-3"
            onClick={() => {
              if (isSampleData || window.confirm('Replace your current graph with the study-hours example?')) {
                void resetGraph(true);
              }
            }}
            type="button"
          >Load example</button>}
          {isBarPage && <Suspense fallback={<p role="status">Loading bar templates…</p>}><BarTemplateControls page={config.slug} ready={isProjectReady} drafts={draftsRef.current} activeId={activeDraftRef.current} title={settings.title} onApply={applyBarTemplate} onOpen={openDraft} onDelete={()=>{
            if(draftsRef.current.length<2||!window.confirm('Delete this graph from My graphs? Download a project backup first if needed.'))return;
            draftsRef.current=draftsRef.current.filter(d=>d.id!==activeDraftRef.current);const next=draftsRef.current[0];activeDraftRef.current=next.id;restoreDraft(next.project);setDraftRevision(value=>value+1);
            void persistProject(next.project).catch(()=>setStorageError('Could not update saved graphs. Download a project backup.'));
          }} /></Suspense>}
          {isSupplyPage && <div className="border-border bg-surface-subtle mb-4 rounded-md border p-3" data-draft-revision={draftRevision}>
            <label className="block text-sm font-semibold">My graphs<select aria-label="My graphs" className="border-border mt-2 min-h-10 w-full rounded-md border bg-white px-3" value={activeDraftRef.current} onChange={event=>openDraft(event.target.value)}>
              {!draftsRef.current.length && <option value={activeDraftRef.current}>{settings.title}</option>}
              {draftsRef.current.map((draft,index)=><option key={draft.id} value={draft.id}>{draft.id===activeDraftRef.current?settings.title:draft.project.settings.title} · {index+1}</option>)}
            </select></label>
            <p className="text-text-muted mt-2 text-xs leading-5">Templates keep previous graphs. Up to 20 saved in this browser.</p>
            {draftsRef.current.length>1 && <button className="text-text-muted mt-2 text-sm underline" type="button" onClick={()=>{if(!window.confirm('Delete this graph from My graphs? Download a project backup first if needed.'))return;draftsRef.current=draftsRef.current.filter(d=>d.id!==activeDraftRef.current);const next=draftsRef.current[0];activeDraftRef.current=next.id;restoreDraft(next.project);setDraftRevision(value=>value+1);void persistProject(next.project).catch(()=>setStorageError('Could not update saved graphs. Download a project backup.'));}}>Delete current graph</button>}
          </div>}
          {isTreePage && <div className="border-border mb-4 rounded-md border p-3" data-draft-revision={draftRevision}>
            <label className="flex items-start gap-2 text-sm font-semibold"><input type="checkbox" disabled={!isProjectReady} className="mt-1" checked={rememberTrees} onChange={event=>{void changeRemember(event.target.checked);}}/>Remember my diagrams on this device</label>
            <p className="text-text-muted mt-2 text-xs leading-5">Saves diagrams in this browser. Uncheck to remove saved tree copies and keep drafts only until this page closes. No cloud backup.</p>
            <label className="mt-3 block text-sm font-semibold">My diagrams<select aria-label="My diagrams" className="border-border mt-1 w-full rounded-md border bg-white p-2" value={activeDraftRef.current} onChange={event=>openDraft(event.target.value)}>
              {!draftsRef.current.length && <option value={activeDraftRef.current}>{settings.title}</option>}
              {draftsRef.current.map((draft,index)=><option key={draft.id} value={draft.id}>{draft.id===activeDraftRef.current?settings.title:draft.project.settings.title} · {index+1}</option>)}
            </select></label>
            {draftsRef.current.length>1 && <button className="text-text-muted mt-2 text-sm underline" type="button" onClick={()=>{if(!window.confirm('Delete this diagram? Download a project backup first if you need a copy.'))return;draftsRef.current=draftsRef.current.filter(d=>d.id!==activeDraftRef.current);const next=draftsRef.current[0];activeDraftRef.current=next.id;restoreDraft(next.project);setDraftRevision(value=>value+1);}}>Delete current diagram</button>}
          </div>}
          {selectedChartType === 'tree'
            ? <Suspense fallback={<p role="status">Loading tree editor…</p>}><TreeInput isReady={isProjectReady} data={data} isSampleData={isSampleData} onChange={updateData} onApplyTemplate={template => {
              if(draftsRef.current.length>=treeDraftLimit){setProjectError('You have 20 diagrams. Delete a draft before opening another template.');return;}
              storeDraft(snapshotTree());
              activeDraftRef.current=crypto.randomUUID();
              createdAtRef.current=new Date().toISOString();
              const next=createProjectSnapshot({tableBackup:tableBackupRef.current,createdAt:createdAtRef.current,data:createTreeTemplateData(template),graphType:'tree',settings:{...settings,title:template.title,orientation:template.orientation}});
              storeDraft(next);restoreDraft(next);setDraftRevision(value=>value+1);
              requestAnimationFrame(() => previewSectionRef.current?.scrollIntoView({block:'start'}));
              setIsSampleData(true);setProjectNotice('Opened a new diagram. Your previous diagram is available in My diagrams.');
            }} /></Suspense>
            : selectedChartType === 'equation'
            ? <Suspense fallback={<p role="status">Loading equation input…</p>}><EquationInput settings={settings} dispatch={dispatchSettings} onData={setEquationData} onBusy={setEquationBusy} /></Suspense>
            : selectedChartType === 'supplydemand'
            ? <Suspense fallback={<p role="status">Loading economics controls…</p>}><SupplyDemandInput key={activeDraftRef.current} data={data} settings={settings} isReady={isProjectReady} isSampleData={isSampleData} onChange={updateData} onSettings={value=>dispatchSettings({type:'replace-settings',value})} onApplyTemplate={template=>{
              if(!isSupplyPage){setProjectError('Open the Supply and Demand Graph Maker page to use templates with saved drafts. Your current graph is unchanged.');return false;}
              storeDraft(snapshotTree());
              if(draftsRef.current.length>=treeDraftLimit){setProjectError('You have 20 graphs. Delete a graph from My graphs before opening another template.');return false;}
              activeDraftRef.current=crypto.randomUUID();
              const next=createProjectSnapshot({createdAt:new Date().toISOString(),data:createSupplyDemandTemplateData(),graphType:'supplydemand',settings:{...settings,title:template.name,xAxisTitle:'Quantity',yAxisTitle:'Price',supplyDemandInputMode:'schedule',supplyDemandDemandShift:template.demandShift,supplyDemandSupplyShift:template.supplyShift,supplyDemandShowOriginal:true,supplyDemandDemandColumnId:null,supplyDemandSupplyColumnId:null,supplyDemandXColumnId:null}});
              storeDraft(next);restoreDraft(next);setDraftRevision(value=>value+1);setIsSampleData(true);setProjectNotice('Opened a new graph. Your previous graph is available in My graphs.');
              if(isSupplyPage)void persistProject(next).catch(()=>setStorageError('Your graphs are available for this session, but saving failed. Download project backups to keep them.'));
              return true;
            }}/></Suspense>
            : <>{isErrorSummary ? null : isSummaryMode ? <DataGrid key="box-summary" data={summaryTable} isSampleData={false}
              protectData fixedTable={{
                prepareImport: prepareBoxSummaryImport,
                hasHeader: row => boxSummaryHeaderIndexes(row).filter(index => index >= 0).length >= 2,
                rowErrors: summaryErrors,
              }}
              headingLabel="Summary data"
              onChange={next => setBoxSummaryData(next.rows.length ? next : emptyBoxSummary)}
            /> : <DataGrid key="raw" data={data} isSampleData={isSampleData} onChange={updateData} protectData={isBoxPlotPage || isErrorBar} />}{rawErrorsAndGroups.errors.length > 0 && <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-rose-900" aria-live="polite">
              {rawErrorsAndGroups.errors.map(error => <li key={error}>{error}</li>)}
            </ul>}{selectedChartType === 'xy' && <div className="mt-3"><p className="text-sm text-text-muted">Use X followed by one or more Y columns. Optional point names appear with coordinate labels.</p>{!data.columns.some(column => column.kind === 'label') && <button className="button-secondary mt-2" onClick={addPointNames} type="button">Add point names</button>}</div>}</>}

        </section>

        <section aria-labelledby="preview-heading" className="order-1 min-w-0 scroll-mt-14 p-4 sm:p-5 lg:order-2" ref={previewSectionRef}>
          <h3 className="sr-only" id="preview-heading">Graph preview</h3>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 data-print-title className="min-w-0 flex-1 break-words text-lg leading-6 font-bold sm:truncate">
              {settings.title.trim() || 'Untitled graph'}
            </h3>
            <div className="flex flex-wrap items-center gap-3">
              {selectedChartType === 'xy' && (
                <label className="flex min-h-10 items-center gap-2 text-sm font-semibold">
                  <input
                    checked={settings.xyConnectPoints}
                    className="accent-brand h-4 w-4"
                    onChange={(event) => dispatchSettings({
                      type: 'set-xy-connect-points',
                      value: event.target.checked,
                    })}
                    type="checkbox"
                  />
                  Connect points
                </label>
              )}
              {selectedChartType === 'xy' && <label className="flex min-h-10 items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={settings.xyPlotOnClick} onChange={event => dispatchSettings({type:'replace-settings',value:{...settings,xyPlotOnClick:event.target.checked}})} />Click to plot</label>}
              {selectedChartType === 'scatter' && <label className="flex min-h-10 items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={settings.showTrendline}
                  onChange={event => dispatchSettings({ type: 'replace-settings', value: { ...settings, showTrendline: event.target.checked } })}
                />
                Linear trendline and R²
              </label>}
              {selectedChartType === 'xy' && settings.xyPlotOnClick && <label className="flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" checked={settings.xySnapToGrid} onChange={event => dispatchSettings({type:'replace-settings',value:{...settings,xySnapToGrid:event.target.checked}})} />Snap to grid</label>}
              {(selectedChartType === 'xy' || selectedChartType === 'equation') && <button type="button" className="button-secondary graph-print-button" onClick={() => window.print()}>Print graph</button>}
              <button
                aria-controls="customize-panel"
                aria-expanded={isCustomizeOpen}
                className="button-secondary"
                onClick={() => setIsCustomizeOpen((isOpen) => !isOpen)}
                type="button"
              >
                <ButtonIcon>⚙</ButtonIcon>Customize
              </button>
            </div>
          </div>

          {isCustomizeOpen && (
            <CustomizePanel
              errorBars={isErrorBar}
              chartType={selectedChartType}
              dispatch={dispatchSettings}
              onDotPlotSeriesChange={setDotPlotSeries}
              onScatterColumnChange={setScatterColumn}
              onSupplyDemandColumnChange={setSupplyDemandColumn}
              scatterMapping={selectedChartType === 'scatter' && hasUsableScatterColumns ? {
                columns: scatterData.numericColumnIndexes.map((index) => ({
                  id: data.columns[index].id,
                  name: data.columns[index].name || `Column ${index + 1}`,
                })),
                xColumnId: data.columns[scatterData.xColumnIndex!].id,
                yColumnId: data.columns[scatterData.yColumnIndex!].id,
              } : undefined}
              series={isErrorBar ? [{ name: 'Mean', columnId: 'column-2' }] : seriesDefinitions}
              settings={chartSettings}
              supplyDemandMapping={selectedChartType === 'supplydemand' ? {
                columns: data.columns.map((column, index) => ({
                  id: column.id,
                  name: column.name || `Column ${index + 1}`,
                })),
                demandColumnId: supplyDemandData.demandColumnIndex === null
                  ? ''
                  : data.columns[supplyDemandData.demandColumnIndex].id,
                supplyColumnId: supplyDemandData.supplyColumnIndex === null
                  ? ''
                  : data.columns[supplyDemandData.supplyColumnIndex].id,
                xColumnId: supplyDemandData.xColumnIndex === null
                  ? ''
                  : data.columns[supplyDemandData.xColumnIndex].id,
              } : undefined}
            />
          )}

          {!isErrorBar && !isSummaryMode && selectedChartType !== 'tree' && selectedChartType !== 'equation' && <section aria-label="Detected data" className="border-border bg-surface-subtle mt-3 rounded-md border px-3 py-2 text-sm">
            <p className="text-text-muted flex flex-wrap items-center gap-x-1.5 gap-y-1">
              <span><span className="text-text font-semibold">Detected:</span> {detectedRelationship}</span>
              <span aria-hidden="true">·</span>
              {suppressRecommendation
                ? <span><span className="text-text font-semibold">Chart:</span> {selectedChartLabel}</span>
                : <span><span className="text-text font-semibold">Recommended:</span> {recommendationLabel}</span>}
              {hasDifferentRecommendation && recommendedRenderedType && !isSelectedChartIncompatible && (
                <button className="text-brand font-semibold underline underline-offset-2" onClick={() => selectChartType(recommendedRenderedType)} type="button">
                  Switch to {interpretation.recommendation}
                </button>
              )}
            </p>
            {selectedChartType === 'scatter' && scatterData.extraNumericColumnCount > 0 && (
              <p className="text-text-muted mt-1">{scatterData.extraNumericColumnCount} additional numeric column{scatterData.extraNumericColumnCount === 1 ? ' is' : 's are'} available in Customize.</p>
            )}
            {selectedChartType === 'pie' && pieData.isCompatible && pieData.numericColumnIndexes.length > 1 && (
              <p className="text-text-muted mt-1">Pie chart uses {pieData.seriesName || 'the first numeric series'}. Change series in Customize.</p>
            )}
            {selectedChartType === 'histogram' && histogramData.isCompatible && histogramData.numericColumnIndexes.length > 1 && (
              <p className="text-text-muted mt-1">Histogram uses {histogramData.seriesName || 'the first numeric series'}. Change series in Customize.</p>
            )}
            {selectedChartType === 'dotplot' && dotPlotData.isCompatible && dotPlotData.numericColumnIndexes.length > 1 && (
              <p className="text-text-muted mt-1">Dot plot uses {dotPlotData.seriesName || 'the first numeric series'}. Change the selected series in Customize.</p>
            )}
            {selectedChartType === 'boxplot' && !isSummaryMode && boxPlotData.isCompatible && (
              <p className="text-text-muted mt-1">Box plot groups: {boxPlotData.groups.map((group) => group.name).join(', ') || 'None'}.</p>
            )}
          </section>}
          {hasVisibleMixedScale && (
            <p className="mt-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900" role="status">
              These series use very different scales. Hide a series for a clearer comparison.
            </p>
          )}
          {selectedChartType === 'pie' && interpretation.pointCount > 8 && (
            <p className="mt-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900" role="status">
              Pie charts are harder to read with many categories. Bar chart may be clearer.
            </p>
          )}

          {selectedChartType === 'supplydemand' && <a className="text-brand mt-3 inline-block min-h-10 text-sm font-semibold underline" href="#supply-shifts" onClick={()=>{requestAnimationFrame(()=>{const target=document.getElementById('supply-shifts') as HTMLDetailsElement|null;if(target){target.open=true;target.scrollIntoView({block:'start',behavior:'smooth'});target.querySelector('input')?.focus({preventScroll:true});}});}}>Adjust shifts →</a>}
          <div data-print-graph className="mt-2 w-full overflow-hidden">
            <GraphCanvas
              onRetryChart={() => { if(isTreePage && !rememberTreesRef.current){setProjectError('Download a project backup before reloading. Session-only diagrams will be lost when this page closes.');return;} void saveNow().then(saved => {if(saved) window.location.reload();}); }}
              treeFitRequest={treeFitRequest}
              chartType={selectedChartType}
              data={isSummaryMode ? summaryTable : data}
              errorBars={errorBars}
              incompatibleAction={isSelectedChartIncompatible && recommendedRenderedType ? {
                label: `Switch to ${interpretation.recommendation}`,
                onClick: () => selectChartType(recommendedRenderedType),
              } : undefined}
              onRenameTreeNode={(id, label) => updateData({...data, rows: data.rows.map(row => row.cells[0].trim() === id ? {...row,cells:[row.cells[0],label,row.cells[2]]} : row)})}
              onToggleSeries={toggleSeriesVisibility}
              ref={graphCanvasRef}
              settings={chartSettings}
              onPlotPoint={selectedChartType === 'xy' && settings.xyPlotOnClick ? plotCoordinate : undefined}
              onViewportChange={selectedChartType === 'equation' ? setCartesian : undefined}
            />
          </div>

          {isErrorBar && !isErrorSummary && !errorBars?.invalid && <ErrorBarResults groups={rawErrorsAndGroups.groups} />}
          {isSummaryMode && <p className="text-text-muted my-3 text-sm">Whiskers show the minimum and maximum. Outliers can't be identified from a five-number summary.</p>}
          {config.graphType === 'scatter' && selectedChartType === 'scatter' && (
            <ScatterResults points={scatterData.points} skipped={scatterData.skippedRowCount} xName={scatterData.xName} yName={scatterData.yName} />
          )}
          {selectedChartType === 'supplydemand' && <Suspense fallback={null}><SupplyDemandResults data={data} settings={settings}/></Suspense>}
          <div className="border-border flex flex-wrap items-center justify-between gap-3 border-t pt-4">
            <div className="flex flex-wrap gap-2">
              <button className="button-secondary" onClick={() => exportGraph('png')} type="button"><ButtonIcon>▧</ButtonIcon>PNG</button>
              <button className="button-secondary" onClick={() => exportGraph('svg')} type="button"><ButtonIcon>⌁</ButtonIcon>SVG</button>
              <button className="button-secondary" onClick={exportCsv} type="button"><ButtonIcon>▤</ButtonIcon>CSV</button>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="button-secondary" disabled={isTreePage && !rememberTrees} onClick={saveNow} type="button"><ButtonIcon>♡</ButtonIcon>Save locally</button>
              <button className="button-primary" onClick={() => exportGraph('png')} type="button"><ButtonIcon>↓</ButtonIcon>{selectedChartType === 'supplydemand' ? 'Download PNG' : 'Download'}</button>
            </div>
          </div>

          <div className="border-border mt-3 flex flex-wrap items-center justify-between gap-3 border-t pt-3">
            <p className="text-text-muted text-xs" role="status">
              {isTreePage && !rememberTrees && 'Session only. Diagrams are not saved on this device.'}
              {(!isTreePage || rememberTrees) && currentSaveStatus === 'checking' && 'Checking this device for a saved project…'}
              {(!isTreePage || rememberTrees) && currentSaveStatus === 'saving' && 'Saving locally…'}
              {(!isTreePage || rememberTrees) && currentSaveStatus === 'saved' && 'Autosaved on this device. No cloud backup.'}
              {(!isTreePage || rememberTrees) && currentSaveStatus === 'error' && 'Local autosave unavailable.'}
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
              <button className="text-text-muted hover:text-text font-medium" onClick={() => setIsResetConfirming(true)} type="button">New graph</button>
              <button className="text-text-muted hover:text-text font-medium" onClick={() => projectInputRef.current?.click()} type="button">Import project</button>
              <button className="text-text-muted hover:text-text font-medium" onClick={exportProject} type="button">Download project backup</button>
              <input
                accept=".json,application/json"
                aria-label="Choose GraphMaker project file"
                hidden
                onChange={importProject}
                ref={projectInputRef}
                type="file"
              />
            </div>
          </div>

          {isResetConfirming && (
            <div className="border-border bg-surface-subtle mt-3 flex flex-wrap items-center justify-between gap-3 rounded-md border px-3 py-2" role="alertdialog" aria-labelledby="reset-graph-heading">
              <div>
                <p className="font-semibold" id="reset-graph-heading">Start a new graph?</p>
                <p className="text-text-muted text-sm">This replaces the current data and settings on this device.</p>
              </div>
              <div className="flex gap-2">
                <button className="button-secondary" onClick={() => setIsResetConfirming(false)} type="button">Cancel</button>
                <button className="button-primary" onClick={() => void resetGraph()} type="button">Reset graph</button>
              </div>
            </div>
          )}

          {projectError && <p className="mt-3 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800" role="alert">{projectError}</p>}
          {storageError && <p className="mt-3 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800" role="alert">{storageError}</p>}
          {projectNotice && <p className="text-success mt-3 text-sm font-medium" role="status">{projectNotice}</p>}
        </section>
      </div>
      </fieldset>
    </section>
  );
}
