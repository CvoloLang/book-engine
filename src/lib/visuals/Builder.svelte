<script lang="ts">
  import { t, normalizeUiLocale, type TranslationKey } from '$lib/i18n';
  import { ChevronRight, Box, Layers, Plus, Trash2, Lock, Info, SlidersHorizontal } from '@lucide/svelte';
  import { parseDiagramDocument, type DiagramFormat } from '../../../scripts/lib/diagram-formats.ts';
  import { renderDiagramFigure } from '@cvolo/visuals';
  import { appendElement, availableProperties, canAppend, editDocument, elementAt, elementTree,
    numericProperties, palette, removeElement, setElementProperty, type ElementPath, type PaletteKind, type Property } from './builder';

  let { source, format, locale, onChange }: {
    source: string; format: DiagramFormat; locale: string; onChange: (value: string) => void;
  } = $props();
  let selected = $state<ElementPath>([]);
  let kind = $state<PaletteKind>('node');
  let error = $state('');
  let parsed = $derived.by(() => {
    try { return parseDiagramDocument(source, format); }
    catch { return undefined; }
  });
  let entries = $derived(parsed ? elementTree(parsed) : []);
  let node = $derived(parsed ? elementAt(parsed, selected) : undefined);
  let parent = $derived(parsed && selected.length ? elementAt(parsed, selected.slice(0, -1)) : undefined);
  let properties = $derived(node ? availableProperties(node, parent) : []);

  function select(path: ElementPath) {
    selected = path;
    error = '';
  }

  function apply(edit: (document: Record<string, unknown>) => ElementPath | void) {
    error = '';
    try {
      let nextPath = selected;
      const next = editDocument(source, format, document => {
        const updated = edit(document);
        if (updated) nextPath = updated;
      });
      // Check the exact same authored model before replacing any draft.
      renderDiagramFigure(JSON.stringify(parseDiagramDocument(next, format)), normalizeUiLocale(locale), 'builder');
      onChange(next);
      selected = nextPath;
    } catch (cause) {
      error = cause instanceof Error ? cause.message : String(cause);
    }
  }

  function setProperty(property: Property, input: HTMLInputElement) {
    apply(document => setElementProperty(document, selected, property, input.value));
    if (error) input.value = String(node?.[property] ?? '');
  }

  function computed(value: unknown) {
    return value !== undefined && typeof value !== 'string' && typeof value !== 'number';
  }

  const labels: Record<string, TranslationKey> = {
    node: 'builder.label.card',
    text: 'builder.label.text',
    metric: 'builder.label.metric',
    math: 'builder.label.formula',
    rect: 'builder.label.rectangle',
    circle: 'builder.label.circle',
    line: 'builder.label.line',
    row: 'builder.label.horizontalLayout',
    column: 'builder.label.verticalLayout',
    group: 'builder.label.group',
    grid: 'builder.label.grid',
    canvas: 'builder.label.freeCanvas',
    chart: 'builder.label.chart',
    title: 'builder.label.title',
    code: 'builder.label.value',
    latex: 'builder.label.laTeX',
    x: 'builder.label.xPosition',
    y: 'builder.label.yPosition',
    width: 'builder.label.width',
    height: 'builder.label.height',
    gap: 'builder.label.spacing',
    columns: 'builder.label.columns'
  };

  function label(key: string) { return labels[key] ? t(locale, labels[key]) : key; }

  function isContainer(key: string) {
    return ['row','column','group','grid','canvas','cells','section','stackFlow','ellipse'].includes(key);
  }

  let canRemove = $derived(Boolean(node && selected.length && Array.isArray(parent?.children) && parent.children.length > 1));
  let targetPath = $derived(canAppend(node) ? selected : canAppend(parent) ? selected.slice(0,-1) : undefined);
  let target = $derived(parsed && targetPath ? elementAt(parsed,targetPath) : undefined);
</script>

<section data-visual-builder class="structure">
  <div class="intro">
    <Info size={15} class="shrink-0 text-violet-500" />
    <p>{t(locale, 'builder.selectAnElementToEdit')}</p>
  </div>
  <div class="section">
    <h2 class="section-title">{t(locale, 'builder.diagramStructure')} <span>{entries.length}</span></h2>
    {#if !parsed || !entries.length}
      <p class="hint">{t(locale, 'builder.correctTheSourceToSee')}</p>
    {:else}
      <div class="tree" role="group" aria-label={t(locale, 'builder.elements')}>
        {#each entries as entry (entry.path.join('.'))}
          <button type="button" data-builder-path={entry.path.join('.')} aria-pressed={selected.join('.') === entry.path.join('.')}
            onclick={() => select(entry.path)} style:padding-left={Math.min(10 + entry.depth * 14, 90) + 'px'}
            title={entry.label + ' (' + entry.kind + ')'} class="tree-item">
            {#if entry.opaque}<Lock size={14} class="shrink-0"/>
            {:else if isContainer(entry.kind)}<Layers size={14} class="shrink-0"/>
            {:else}<Box size={14} class="shrink-0"/>{/if}
            <span class="tree-label">{entry.opaque ? (t(locale, 'builder.template')) : entry.label === entry.kind ? label(entry.kind) : entry.label}</span>
            <span class="kind">{entry.kind}</span>
            {#if selected.join('.') === entry.path.join('.')}<ChevronRight size={12} class="shrink-0"/>{/if}
          </button>
        {/each}
      </div>
    {/if}
    <div class="insert">
      <label for="builder-kind" class="field-label">{t(locale, 'builder.insertElement')}</label>
      <div class="insert-row">
        <select id="builder-kind" data-builder-kind bind:value={kind} class="field" aria-label={t(locale, 'builder.elementKind')}>
          {#each palette as item}<option value={item}>{label(item)} ({item})</option>{/each}
        </select>
        <button type="button" data-builder-add class="primary" disabled={!targetPath || (target?.kind === 'cells' && kind !== 'node')}
          onclick={() => { if (targetPath) apply(document => appendElement(document, targetPath!, kind)); }} aria-label={t(locale, 'builder.addElement')}><Plus size={17}/></button>
      </div>
      <p class="hint">{target ? (t(locale, 'builder.into')) + label(String(target.kind)) : (t(locale, 'builder.selectAContainerWithLiteral'))}</p>
    </div>
  </div>
  <div class="section">
    <h2 class="section-title"><SlidersHorizontal size={14}/>{t(locale, 'builder.properties')}</h2>
    {#if node}
      <div class="selection">
        <div class="min-w-0">
          <strong>{label(String(node.kind))}</strong>
          <p class="path" title={'body' + selected.map(i => '.children[' + i + ']').join('')}>{'body' + selected.map(i => '.children[' + i + ']').join('')}</p>
        </div>
        <button type="button" class="remove" data-builder-remove disabled={!canRemove} onclick={() => apply(document => removeElement(document, selected))}
          title={t(locale, 'builder.removeElement')} aria-label={t(locale, 'builder.removeElement')}><Trash2 size={15}/></button>
      </div>
      <div class="fields">
        {#each properties as property}
          {@const value = node[property]}
          <label class="property">
            <span class="field-label">{label(property)} <span class="kind">{property}</span></span>
            {#if computed(value)}
              <span class="locked" title={JSON.stringify(value)}><Lock size={12}/>{t(locale, 'builder.expressionEditInCode')}</span>
            {:else}
              <input data-builder-property={property} type={(numericProperties as readonly string[]).includes(property) ? 'number' : 'text'}
                step="any" value={String(value ?? '')} placeholder={t(locale, 'builder.autoUnset')}
                onchange={event => setProperty(property, event.currentTarget)} class="field" />
            {/if}
          </label>
        {/each}
      </div>
    {:else}
      <p class="hint">{t(locale, 'builder.selectAnElementTemplatesAre')}</p>
    {/if}
    {#if error}<p data-builder-error role="alert" class="error">{error}</p>{/if}
  </div>
  <details class="help">
    <summary>{t(locale, 'builder.howDoesThisPanelWork')}</summary>
    <p>{t(locale, 'builder.containersOrganizeChildElementsSelecting')}</p>
  </details>
</section>

<style>
  .structure { display:flex; flex-direction:column; gap:0; min-width:0; font-size:13px; }
  .intro { display:flex; align-items:flex-start; gap:8px; padding:12px; color:inherit; line-height:1.5; border-bottom:1px solid var(--work-border); }
  .intro p { margin:0; font-size:12px; opacity:.85; }
  .section { padding:12px; border-bottom:1px solid var(--work-border); min-width:0; }
  .section-title { display:flex; align-items:center; gap:7px; font-size:12px; font-weight:600; margin:0 0 10px; }
  .section-title span { margin-left:auto; font-size:11px; opacity:.6; }
  .tree { max-height:260px; overflow:auto; }
  .tree-item { display:flex; align-items:center; gap:7px; width:100%; min-height:32px; padding:5px 8px; text-align:left; border-radius:5px; cursor:pointer; color:inherit; }
  .tree-item:hover { background:var(--work-hover); }
  .tree-item[aria-pressed="true"] { background:var(--work-active); }
  .tree-label { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .kind { font-family:ui-monospace,monospace; font-size:10px; opacity:.65; flex-shrink:0; }
  .insert { margin-top:14px; display:grid; gap:6px; }
  .insert-row { display:grid; grid-template-columns:minmax(0,1fr) 34px; gap:6px; }
  .field { display:block; width:100%; min-width:0; height:34px; color:inherit; background:var(--work-bg); border:1px solid var(--work-border); border-radius:5px; padding:5px 8px; font-size:12px; }
  .field:focus { outline:1px solid #8b5cf6; outline-offset:-1px; }
  .field-label { display:flex; align-items:center; justify-content:space-between; gap:6px; font-size:12px; font-weight:500; }
  .primary, .remove { display:grid; place-items:center; width:34px; height:34px; border-radius:5px; cursor:pointer; }
  .primary { background:#6d28d9; color:white; }
  .primary:hover { background:#7c3aed; }
  .remove { border:1px solid var(--work-border); color:inherit; }
  .remove:hover { background:var(--work-hover); }
  button:disabled { opacity:.4; cursor:default; }
  .hint { margin:0; font-size:11px; opacity:.7; line-height:1.45; overflow-wrap:anywhere; }
  .selection { display:flex; justify-content:space-between; align-items:center; gap:6px; padding:8px; border:1px solid var(--work-border); border-radius:6px; margin-bottom:12px; }
  .path { margin:3px 0 0; font-family:ui-monospace,monospace; font-size:10px; opacity:.65; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .fields { display:grid; gap:10px; }
  .property { display:grid; gap:4px; min-width:0; }
  .locked { display:flex; align-items:center; gap:5px; padding:8px; background:var(--work-bg); border-radius:5px; font-size:11px; opacity:.8; }
  .error { color:#dc2626; font-size:12px; line-height:1.5; overflow-wrap:anywhere; margin-top:10px; }
  :global(.dark) .error { color:#fca5a5; }
  .help { padding:12px; font-size:12px; opacity:.85; line-height:1.5; }
  .help summary { cursor:pointer; font-weight:500; }
  .help p { margin-top:8px; }
</style>
