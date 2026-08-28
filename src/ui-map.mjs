import {
  LIGHT_GROUND, LIGHT_INK, LIGHT_TEXT_ACCENT, LIGHT_MARK_ACCENT,
  DARK_GROUND, DARK_INK, DARK_ACCENT, LIGHT_ANSI, DARK_ANSI, SHADOW,
} from './palette.mjs';

/**
 * Keys we deliberately do not set, so VS Code falls back to its own defaults.
 * Every entry needs a reason — an unexplained entry here is a coverage gap
 * wearing a disguise.
 */
export const INTENTIONALLY_UNSET = new Set([
  // ── High-contrast-theme-only ────────────────────────────────
  'contrastActiveBorder',
  'contrastBorder',

  // ── Deprecated aliases (superseded by the numbered/renamed keys we do set) ──
  'editorGutter.commentRangeForeground', // superseded by editorGutter.commentGlyphForeground
  'editorIndentGuide.background',        // superseded by editorIndentGuide.background1
  'editorIndentGuide.activeBackground',  // superseded by editorIndentGuide.activeBackground1

  // ── Colours VS Code computes better from its own defaults than we can specify ──
  'minimap.foregroundOpacity', // an opacity multiplier, not a hue; default (255) suits a flat, textured-free minimap
  'editorUnnecessaryCode.opacity', // opacity multiplier applied to existing token colour, not a hue
  'editorUnnecessaryCode.border', // an added border would double the emphasis the opacity dim already provides
  'tree.tableColumnsBorder', // sparse two-variant preview feature; VS Code's computed default (derived from tree.indentGuidesStroke, which we set) is adequate
  'scrollbar.background', // transparent by default so the slider composites directly over the underlying view rather than drawing a separate track
  // Selection/match text-colour overrides: leaving these unset preserves the
  // underlying token/ANSI colours showing through the highlight, instead of
  // flattening every selected character to one accent (semanticHighlighting
  // is enabled specifically so token colour survives contexts like this).
  'editor.selectionForeground',
  'editor.findMatchForeground',
  'editor.findMatchHighlightForeground',
  'terminal.selectionForeground',
  // Diagnostics: the squiggle is carried by *.foreground (set above). VS
  // Code's default (no filled box / no extra ring) keeps flagged lines
  // legible instead of turning every warning into a coloured slab — "colour
  // is earned, not decoration" argues against a background per diagnostic.
  'editorError.border',
  'editorError.background',
  'editorWarning.border',
  'editorWarning.background',
  'editorInfo.border',
  'editorInfo.background',
  'editorHint.border',
  // Ghost text (inline suggestions): conveyed by editorGhostText.foreground
  // (ink-3, set above) alone. A filled box would read as a UI chip inside
  // the editor canvas, which the doctrine reserves for zone fills with
  // structural meaning, not transient suggestion text.
  'editorGhostText.background',
  'editorGhostText.border',
  // Bracket match: leaves the matched bracket glyph's own token colour
  // untouched — the match is already conveyed by the background fill and
  // border set on editorBracketMatch above.
  'editorBracketMatch.foreground',
  // Gutter item background: the gutter already reads as flat editor canvas
  // (rule 3); a distinct box behind glyphs is not part of that treatment.
  'editorGutter.itemBackground',
  // Overview ruler track: left transparent so the ruler reads as part of
  // the editor canvas rather than a separate coloured strip.
  'editorOverviewRuler.background',
  // Snippet final-tabstop fill: the ring (editor.snippetFinalTabstopHighlightBorder,
  // set above) is the whole mark — an added fill would double the emphasis.
  'editor.snippetFinalTabstopHighlightBackground',
]);

function roles(variant) {
  const dark = variant === 'dark';
  return {
    dark,
    // grounds
    editorBg: dark ? DARK_GROUND.editor  : LIGHT_GROUND.paper,
    zoneBg:   dark ? DARK_GROUND.chrome1 : LIGHT_GROUND.zone,
    chromeBg: dark ? DARK_GROUND.chrome2 : LIGHT_GROUND.desk,
    statusBg: dark ? DARK_GROUND.status  : LIGHT_GROUND.desk,
    border:   dark ? DARK_GROUND.border  : LIGHT_GROUND.border,
    // inks
    ink1: dark ? DARK_INK.ink1 : LIGHT_INK.ink1,
    ink2: dark ? DARK_INK.ink2 : LIGHT_INK.ink2,
    ink3: dark ? DARK_INK.ink3 : LIGHT_INK.ink3,
    // Same weight as ink3, safe for UI text on the darker chrome grounds
    // (desk / paper-zone) where ink3 itself drops below 4.5:1. Dark's chrome
    // grounds are darker than its editor ground, so ink3 already clears
    // there — no separate dark value is defined (spec §3.2/§3.3).
    ink3Chrome: dark ? DARK_INK.ink3 : LIGHT_INK.ink3Chrome,
    ink4: dark ? DARK_INK.ink4 : LIGHT_INK.ink4,
    // accents — see spec 3.1. Marks keep the site hexes; text is darkened.
    markActive:   dark ? DARK_ACCENT.active   : LIGHT_MARK_ACCENT.active,
    markMetadata: dark ? DARK_ACCENT.metadata : LIGHT_MARK_ACCENT.metadata,
    markAlert:    dark ? DARK_ACCENT.alert    : LIGHT_MARK_ACCENT.alert,
    textActive:   dark ? DARK_ACCENT.active   : LIGHT_TEXT_ACCENT.active,
    textMetadata: dark ? DARK_ACCENT.metadata : LIGHT_TEXT_ACCENT.metadata,
    textAlert:    dark ? DARK_ACCENT.alert    : LIGHT_TEXT_ACCENT.alert,
    ansi: dark ? DARK_ANSI : LIGHT_ANSI,
  };
}

export function buildUiColors(variant) {
  const r = roles(variant);
  const c = {};
  // Text colour to use on top of a solid accent fill (badges, error labels).
  // Both LIGHT_GROUND.paper and DARK_GROUND.editor equal r.editorBg, so this
  // is just an alias kept for readability at call sites.
  const onMark = r.editorBg;

  // ── Base colors ─────────────────────────────────────────────
  c['focusBorder'] = r.markActive;              // rule 1: focus = changing now
  c['foreground'] = r.ink1;
  c['descriptionForeground'] = r.ink3Chrome;
  c['errorForeground'] = r.textAlert;
  c['disabledForeground'] = r.ink3Chrome;
  c['icon.foreground'] = r.ink2;
  c['widget.border'] = r.border;
  c['widget.shadow'] = `${SHADOW}26`;
  c['selection.background'] = `${r.markMetadata}3d`;
  c['sash.hoverBorder'] = r.markActive;
  c['window.activeBorder'] = r.border;
  c['window.inactiveBorder'] = r.border;
  c['textSeparator.foreground'] = r.ink4;
  c['textLink.foreground'] = r.textActive;
  c['textLink.activeForeground'] = r.textActive;
  c['textBlockQuote.background'] = r.zoneBg;
  c['textBlockQuote.border'] = r.border;
  c['textCodeBlock.background'] = r.zoneBg;
  c['textPreformat.background'] = r.zoneBg;
  c['textPreformat.border'] = r.border;
  c['textPreformat.foreground'] = r.ink1;
  c['markdownAlert.caution.foreground'] = r.textAlert;
  c['markdownAlert.important.foreground'] = r.textActive;
  c['markdownAlert.note.foreground'] = r.textMetadata;
  c['markdownAlert.tip.foreground'] = r.textMetadata;
  c['markdownAlert.warning.foreground'] = r.textMetadata;

  // ── Action Bar / toolbar ────────────────────────────────────
  c['actionBar.toggledBackground'] = r.zoneBg;
  c['toolbar.activeBackground'] = r.zoneBg;
  c['toolbar.hoverBackground'] = r.zoneBg;
  c['toolbar.hoverOutline'] = r.border;

  // ── Activity Bar ────────────────────────────────────────────
  c['activityBar.background'] = r.chromeBg;
  c['activityBar.foreground'] = r.ink1;
  c['activityBar.inactiveForeground'] = r.ink3Chrome;
  c['activityBar.border'] = r.border;
  c['activityBar.activeBackground'] = r.zoneBg;
  c['activityBar.activeBorder'] = r.markActive;      // rule 1
  c['activityBar.activeFocusBorder'] = r.markActive; // rule 1
  c['activityBar.dropBorder'] = r.markActive;
  c['activityBarBadge.background'] = r.textActive;   // fill carries text: darkened accent (spec §3.1 corollary)
  c['activityBarBadge.foreground'] = onMark;
  c['activityBarTop.background'] = r.chromeBg;
  c['activityBarTop.foreground'] = r.ink1;
  c['activityBarTop.inactiveForeground'] = r.ink3Chrome;
  c['activityBarTop.activeBackground'] = r.zoneBg;
  c['activityBarTop.activeBorder'] = r.markActive;
  c['activityBarTop.dropBorder'] = r.markActive;
  c['activityErrorBadge.background'] = r.textAlert;
  c['activityErrorBadge.foreground'] = onMark;
  c['activityWarningBadge.background'] = r.textMetadata;
  c['activityWarningBadge.foreground'] = onMark;

  // ── Agent session / AI status (newer chat/agent UI) ─────────
  c['agentSessionReadIndicator.foreground'] = r.ink3Chrome;
  c['agentSessionSelectedBadge.border'] = r.markActive;
  c['agentSessionSelectedUnfocusedBadge.border'] = r.border;
  c['agentStatusIndicator.background'] = r.markActive; // live/running: rule 1
  c['aiCustomizationManagement.sashBorder'] = r.border;

  // ── Badge ────────────────────────────────────────────────────
  c['badge.background'] = r.textActive; // fill carries text: darkened accent (spec §3.1 corollary)
  c['badge.foreground'] = onMark;

  // ── Banner ───────────────────────────────────────────────────
  c['banner.background'] = r.zoneBg;
  c['banner.foreground'] = r.ink1;
  c['banner.iconForeground'] = r.textMetadata;

  // ── Breadcrumbs ──────────────────────────────────────────────
  c['breadcrumb.background'] = r.editorBg;
  c['breadcrumb.foreground'] = r.ink3;
  c['breadcrumb.focusForeground'] = r.ink1;
  c['breadcrumb.activeSelectionForeground'] = r.ink1;
  c['breadcrumbPicker.background'] = r.zoneBg;

  // ── Button control ───────────────────────────────────────────
  c['button.background'] = r.ink1;
  c['button.foreground'] = r.editorBg;
  c['button.border'] = r.border;
  c['button.hoverBackground'] = r.ink2;
  c['button.secondaryBackground'] = r.zoneBg;
  c['button.secondaryForeground'] = r.ink1;
  c['button.secondaryBorder'] = r.border;
  c['button.secondaryHoverBackground'] = r.border;
  c['button.separator'] = r.border;

  // ── Charts (reuse ANSI hues — palette stays closed, see spec 3.4) ──
  c['chart.axis'] = r.ink4;
  c['chart.guide'] = r.ink4;
  c['chart.line'] = r.ink2;
  c['charts.foreground'] = r.ink2;
  c['charts.lines'] = r.ink2;
  c['charts.red'] = r.ansi.red;
  c['charts.blue'] = r.ansi.blue;
  c['charts.green'] = r.ansi.green;
  c['charts.yellow'] = r.ansi.yellow;
  c['charts.orange'] = r.markActive;
  c['charts.purple'] = r.ansi.magenta;

  // ── Chat / agent conversation UI ────────────────────────────
  c['chat.avatarBackground'] = r.zoneBg;
  c['chat.avatarForeground'] = r.ink1;
  c['chat.checkpointSeparator'] = r.border;
  c['chat.editedFileForeground'] = r.textActive;
  c['chat.linesAddedForeground'] = r.textMetadata;
  c['chat.linesRemovedForeground'] = r.textAlert;
  c['chat.requestBackground'] = r.zoneBg;
  c['chat.requestBorder'] = r.border;
  c['chat.requestBubbleBackground'] = r.zoneBg;
  c['chat.requestBubbleHoverBackground'] = r.border;
  c['chat.requestCodeBorder'] = r.border;
  c['chat.slashCommandBackground'] = r.zoneBg;
  c['chat.slashCommandForeground'] = r.textActive;
  c['chat.thinkingShimmer'] = r.markActive; // live/in-progress: rule 1
  c['chatManagement.sashBorder'] = r.border;

  // ── Checkbox ─────────────────────────────────────────────────
  c['checkbox.background'] = r.zoneBg;
  c['checkbox.border'] = r.border;
  c['checkbox.foreground'] = r.ink1;
  c['checkbox.disabled.background'] = r.zoneBg;
  c['checkbox.disabled.foreground'] = r.ink3Chrome;
  c['checkbox.selectBackground'] = r.zoneBg;
  c['checkbox.selectBorder'] = r.markActive;

  // ── Command Center ───────────────────────────────────────────
  c['commandCenter.background'] = r.chromeBg;
  c['commandCenter.foreground'] = r.ink2;
  c['commandCenter.border'] = r.border;
  c['commandCenter.activeBackground'] = r.zoneBg;
  c['commandCenter.activeForeground'] = r.ink1;
  c['commandCenter.activeBorder'] = r.markActive;
  c['commandCenter.inactiveForeground'] = r.ink3Chrome;
  c['commandCenter.inactiveBorder'] = r.border;
  c['commandCenter.debuggingBackground'] = r.statusBg;

  // ── Comments view ────────────────────────────────────────────
  c['commentsView.resolvedIcon'] = r.ink3Chrome;
  c['commentsView.unresolvedIcon'] = r.textMetadata;

  // ── Debug ────────────────────────────────────────────────────
  c['debugConsole.errorForeground'] = r.textAlert;
  c['debugConsole.warningForeground'] = r.textMetadata;
  c['debugConsole.infoForeground'] = r.ink2;
  c['debugConsole.sourceForeground'] = r.ink3Chrome;
  c['debugConsoleInputIcon.foreground'] = r.ink2;
  c['debugExceptionWidget.background'] = r.zoneBg;
  c['debugExceptionWidget.border'] = r.markAlert;
  c['debugIcon.breakpointForeground'] = r.markAlert;
  c['debugIcon.breakpointDisabledForeground'] = r.ink4;
  c['debugIcon.breakpointUnverifiedForeground'] = r.ink3Chrome;
  c['debugIcon.breakpointCurrentStackframeForeground'] = r.markActive; // current line: rule 1
  c['debugIcon.breakpointStackframeForeground'] = r.ink2;
  c['debugIcon.startForeground'] = r.markActive;
  c['debugIcon.restartForeground'] = r.markActive;
  c['debugIcon.continueForeground'] = r.markActive;
  c['debugIcon.pauseForeground'] = r.markActive;
  c['debugIcon.stepOverForeground'] = r.markActive;
  c['debugIcon.stepIntoForeground'] = r.markActive;
  c['debugIcon.stepOutForeground'] = r.markActive;
  c['debugIcon.stepBackForeground'] = r.markActive;
  c['debugIcon.stopForeground'] = r.textAlert;
  c['debugIcon.disconnectForeground'] = r.textAlert;
  c['debugTokenExpression.name'] = r.ink2;
  c['debugTokenExpression.type'] = r.ink2;
  c['debugTokenExpression.value'] = r.ink1;
  c['debugTokenExpression.string'] = r.textMetadata;
  c['debugTokenExpression.number'] = r.textMetadata;
  c['debugTokenExpression.boolean'] = r.textActive;
  c['debugTokenExpression.error'] = r.textAlert;
  c['debugToolBar.background'] = r.chromeBg;
  c['debugToolBar.border'] = r.border;
  c['debugView.exceptionLabelForeground'] = onMark;
  c['debugView.exceptionLabelBackground'] = r.textAlert;
  c['debugView.stateLabelForeground'] = r.ink1;
  c['debugView.stateLabelBackground'] = r.zoneBg;
  c['debugView.valueChangedHighlight'] = r.markActive; // rule 1: changing now

  // ── Diff editor ──────────────────────────────────────────────
  c['diffEditor.border'] = r.border;
  c['diffEditor.diagonalFill'] = r.ink4;
  c['diffEditor.insertedLineBackground'] = `${r.markMetadata}1f`;
  c['diffEditor.insertedTextBackground'] = `${r.markMetadata}33`;
  c['diffEditor.insertedTextBorder'] = r.markMetadata;
  c['diffEditor.removedTextBorder'] = r.markAlert;
  c['diffEditor.removedLineBackground'] = `${r.markAlert}1f`;
  c['diffEditor.removedTextBackground'] = `${r.markAlert}33`;
  c['diffEditor.move.border'] = r.ink4;
  c['diffEditor.moveActive.border'] = r.markActive;
  c['diffEditor.unchangedCodeBackground'] = r.editorBg;
  c['diffEditor.unchangedRegionBackground'] = r.zoneBg;
  c['diffEditor.unchangedRegionForeground'] = r.ink3Chrome;
  c['diffEditor.unchangedRegionShadow'] = `${SHADOW}26`;
  c['diffEditorGutter.insertedLineBackground'] = `${r.markMetadata}1f`;
  c['diffEditorGutter.removedLineBackground'] = `${r.markAlert}1f`;
  c['diffEditorOverview.insertedForeground'] = r.markMetadata;
  c['diffEditorOverview.removedForeground'] = r.markAlert;

  // ── Dropdown ─────────────────────────────────────────────────
  c['dropdown.background'] = r.zoneBg;
  c['dropdown.listBackground'] = r.zoneBg;
  c['dropdown.border'] = r.border;
  c['dropdown.foreground'] = r.ink1;

  // ── Editor ───────────────────────────────────────────────────
  c['editor.background'] = r.editorBg;
  c['editor.foreground'] = r.ink1;
  c['editorLineNumber.foreground'] = r.ink4;
  c['editorLineNumber.activeForeground'] = r.markActive;   // rule 1
  c['editorLineNumber.dimmedForeground'] = r.ink4;
  // Round-1 fix round 2 correction: the cursor is rule 1's primary example
  // of "orange means changing now" — it keeps the true site hex in BOTH
  // variants, full stop. editorCursor.background is a narrow special
  // case: the colour of a character glyph overlapped by a block cursor
  // (only relevant in block/underline cursor style). That glyph, not the
  // cursor itself, is what needs to be darkened to read on the mark. Paper
  // (3.11:1) and ink1 (4.35:1) both fail against #ff4f00; DARK_GROUND.editor
  // is the only palette value that clears the floor there (5.17:1) — used
  // here as a glyph colour, not a ground, constant across both variants.
  c['editorCursor.foreground'] = r.markActive;
  c['editorCursor.background'] = DARK_GROUND.editor;
  c['editor.lineHighlightBackground'] = r.zoneBg;          // rule 4: zone fill
  c['editor.lineHighlightBorder'] = r.border;
  c['editor.inactiveLineHighlightBackground'] = `${r.ink4}26`;
  c['editor.selectionBackground'] = `${r.markMetadata}3d`;
  c['editor.inactiveSelectionBackground'] = `${r.markMetadata}26`;
  c['editor.selectionHighlightBackground'] = `${r.markMetadata}26`;
  c['editor.selectionHighlightBorder'] = r.border;
  c['editorIndentGuide.background1'] = r.ink4;             // rule 3
  c['editorIndentGuide.activeBackground1'] = r.ink3;
  for (let i = 2; i <= 6; i++) {
    c[`editorIndentGuide.background${i}`] = r.ink4;
    c[`editorIndentGuide.activeBackground${i}`] = r.ink3;
  }
  c['editorRuler.foreground'] = r.ink4;                    // rule 3
  c['editorWhitespace.foreground'] = r.ink4;                // rule 3
  c['editor.compositionBorder'] = r.markActive;
  c['editor.findMatchBackground'] = `${r.markActive}4d`;
  c['editor.findMatchBorder'] = r.markActive;
  c['editor.findMatchHighlightBackground'] = `${r.markMetadata}33`;
  c['editor.findMatchHighlightBorder'] = r.markMetadata;
  c['editor.findRangeHighlightBackground'] = `${r.markMetadata}1f`;
  c['editor.findRangeHighlightBorder'] = r.border;
  c['editor.focusedStackFrameHighlightBackground'] = `${r.markActive}26`;
  c['editor.foldBackground'] = `${r.ink4}66`;
  c['editor.foldPlaceholderForeground'] = r.ink3;
  c['editor.hoverHighlightBackground'] = `${r.markMetadata}26`;
  c['editor.inlineValuesBackground'] = r.zoneBg;
  c['editor.inlineValuesForeground'] = r.ink3Chrome;
  c['editor.linkedEditingBackground'] = `${r.markActive}1f`;
  c['editor.placeholder.foreground'] = r.ink3;
  c['editor.rangeHighlightBackground'] = `${r.markMetadata}1f`;
  c['editor.rangeHighlightBorder'] = r.border;
  c['editor.snippetFinalTabstopHighlightBorder'] = r.markActive;
  c['editor.snippetTabstopHighlightBackground'] = `${r.ink4}66`;
  c['editor.snippetTabstopHighlightBorder'] = r.ink3;
  c['editor.stackFrameHighlightBackground'] = `${r.markMetadata}26`;
  c['editor.symbolHighlightBackground'] = `${r.markActive}26`;
  c['editor.symbolHighlightBorder'] = r.markActive;
  c['editor.wordHighlightBackground'] = `${r.ink4}80`;
  c['editor.wordHighlightBorder'] = r.ink4;
  c['editor.wordHighlightStrongBackground'] = `${r.markMetadata}33`;
  c['editor.wordHighlightStrongBorder'] = r.markMetadata;
  c['editor.wordHighlightTextBackground'] = `${r.ink4}80`;
  c['editor.wordHighlightTextBorder'] = r.ink4;
  c['editorUnicodeHighlight.background'] = `${r.markAlert}26`;
  c['editorUnicodeHighlight.border'] = r.markAlert;
  c['editorPane.background'] = r.editorBg;

  // ── Editor widgets (hover, suggest, action list, sticky scroll) ──
  c['editorHoverWidget.background'] = r.zoneBg;
  c['editorHoverWidget.border'] = r.border;
  c['editorHoverWidget.foreground'] = r.ink1;
  c['editorHoverWidget.highlightForeground'] = r.textActive;
  c['editorHoverWidget.statusBarBackground'] = r.statusBg;
  c['editorWidget.background'] = r.zoneBg;
  c['editorWidget.border'] = r.border;
  c['editorWidget.foreground'] = r.ink1;
  c['editorWidget.resizeBorder'] = r.markActive;
  c['editorActionList.background'] = r.zoneBg;
  c['editorActionList.foreground'] = r.ink1;
  c['editorActionList.focusBackground'] = `${r.markMetadata}26`;
  c['editorActionList.focusForeground'] = r.ink1;
  c['editorSuggestWidget.background'] = r.zoneBg;
  c['editorSuggestWidget.border'] = r.border;
  c['editorSuggestWidget.foreground'] = r.ink1;
  c['editorSuggestWidget.highlightForeground'] = r.textActive;
  c['editorSuggestWidget.focusHighlightForeground'] = r.textActive;
  c['editorSuggestWidget.selectedBackground'] = `${r.markMetadata}26`;
  c['editorSuggestWidget.selectedForeground'] = r.ink1;
  c['editorSuggestWidget.selectedIconForeground'] = r.ink1;
  c['editorSuggestWidgetStatus.foreground'] = r.ink3Chrome;
  c['editorStickyScroll.background'] = r.zoneBg;
  c['editorStickyScroll.border'] = r.border;
  c['editorStickyScroll.shadow'] = `${SHADOW}26`;
  c['editorStickyScrollGutter.background'] = r.zoneBg;
  c['editorStickyScrollHover.background'] = r.border;
  c['editorCommentsWidget.rangeActiveBackground'] = `${r.markMetadata}26`;
  c['editorCommentsWidget.rangeBackground'] = `${r.ink4}66`;
  c['editorCommentsWidget.replyInputBackground'] = r.editorBg;
  c['editorCommentsWidget.resolvedBorder'] = r.ink3;
  c['editorCommentsWidget.unresolvedBorder'] = r.markMetadata;
  c['editorMarkerNavigation.background'] = r.zoneBg;
  c['editorMarkerNavigationError.background'] = r.zoneBg;
  c['editorMarkerNavigationError.headerBackground'] = `${r.markAlert}26`;
  c['editorMarkerNavigationInfo.background'] = r.zoneBg;
  c['editorMarkerNavigationInfo.headerBackground'] = `${r.ink3}26`;
  c['editorMarkerNavigationWarning.background'] = r.zoneBg;
  c['editorMarkerNavigationWarning.headerBackground'] = `${r.markMetadata}26`;
  c['editorGhostText.foreground'] = r.ink3;
  c['editorCodeLens.foreground'] = r.ink3;
  c['editorLink.activeForeground'] = r.textActive;
  // ink3 fails here (3.72:1 light, 3.93:1 dark against the composited chip
  // fill) — a daily-use surface, not a decoration. ink2 is the dimmest
  // palette value that clears 4.5:1 against this background in both grounds.
  c['editorInlayHint.background'] = `${r.ink4}66`;
  c['editorInlayHint.foreground'] = r.ink2;
  c['editorInlayHint.parameterBackground'] = `${r.ink4}66`;
  c['editorInlayHint.parameterForeground'] = r.ink2;
  c['editorInlayHint.typeBackground'] = `${r.ink4}66`;
  c['editorInlayHint.typeForeground'] = r.ink2;
  c['editorLightBulb.foreground'] = r.markMetadata;
  c['editorLightBulbAi.foreground'] = r.markMetadata;
  c['editorLightBulbAutoFix.foreground'] = r.markMetadata;

  // ── Diagnostics (error/warning/info/hint) ───────────────────
  c['editorError.foreground'] = r.markAlert;
  c['editorWarning.foreground'] = r.markMetadata;
  c['editorInfo.foreground'] = r.ink2;
  c['editorHint.foreground'] = r.ink3;

  // ── Bracket matching / pair guides ──────────────────────────
  c['editorBracketMatch.background'] = `${r.markActive}1f`;
  c['editorBracketMatch.border'] = r.markActive;
  // Monochrome: no per-depth rainbow. A light/mid/dim ink cycle
  // gives a weak depth cue without adding hues outside the 3 earned accents.
  const bracketCycle = [r.ink1, r.ink2, r.ink3];
  for (let i = 1; i <= 6; i++) {
    c[`editorBracketHighlight.foreground${i}`] = bracketCycle[(i - 1) % 3];
    c[`editorBracketPairGuide.background${i}`] = r.ink4;
    c[`editorBracketPairGuide.activeBackground${i}`] = r.ink3;
  }
  c['editorBracketHighlight.unexpectedBracket.foreground'] = r.textAlert;

  // ── Gutter (line-decoration column) ─────────────────────────
  c['editorGutter.background'] = r.editorBg;
  c['editorGutter.addedBackground'] = r.markMetadata;
  c['editorGutter.addedSecondaryBackground'] = `${r.markMetadata}80`;
  c['editorGutter.deletedBackground'] = r.markAlert;
  c['editorGutter.deletedSecondaryBackground'] = `${r.markAlert}80`;
  c['editorGutter.modifiedBackground'] = r.markActive;
  c['editorGutter.modifiedSecondaryBackground'] = `${r.markActive}80`;
  c['editorGutter.commentGlyphForeground'] = r.ink3;
  // Rendered directly on editorGutter.background (paper) — a glyph read the
  // same way as text, so it takes the darkened text accent, not the mark.
  c['editorGutter.commentDraftGlyphForeground'] = r.textMetadata;
  c['editorGutter.commentUnresolvedGlyphForeground'] = r.textMetadata;
  c['editorGutter.foldingControlForeground'] = r.ink3;
  c['editorGutter.itemGlyphForeground'] = r.ink2;

  // ── Overview ruler ───────────────────────────────────────────
  c['editorOverviewRuler.border'] = r.border;
  c['editorOverviewRuler.addedForeground'] = r.markMetadata;
  c['editorOverviewRuler.deletedForeground'] = r.markAlert;
  c['editorOverviewRuler.modifiedForeground'] = r.markActive;
  c['editorOverviewRuler.bracketMatchForeground'] = r.markActive;
  c['editorOverviewRuler.commentForeground'] = r.ink3;
  c['editorOverviewRuler.commentDraftForeground'] = r.markMetadata;
  c['editorOverviewRuler.commentUnresolvedForeground'] = r.markMetadata;
  c['editorOverviewRuler.commonContentForeground'] = r.ink3;
  c['editorOverviewRuler.currentContentForeground'] = r.markMetadata;
  c['editorOverviewRuler.incomingContentForeground'] = r.markActive;
  c['editorOverviewRuler.errorForeground'] = r.markAlert;
  c['editorOverviewRuler.warningForeground'] = r.markMetadata;
  c['editorOverviewRuler.infoForeground'] = r.ink3;
  c['editorOverviewRuler.findMatchForeground'] = r.markActive;
  c['editorOverviewRuler.rangeHighlightForeground'] = r.markMetadata;
  c['editorOverviewRuler.selectionHighlightForeground'] = r.markMetadata;
  c['editorOverviewRuler.wordHighlightForeground'] = r.ink3;
  c['editorOverviewRuler.wordHighlightStrongForeground'] = r.markMetadata;
  c['editorOverviewRuler.wordHighlightTextForeground'] = r.ink3;
  c['editorMinimap.inlineChatInserted'] = `${r.markMetadata}66`;
  c['editorOverviewRuler.inlineChatInserted'] = r.markMetadata;
  c['editorOverviewRuler.inlineChatRemoved'] = r.markAlert;

  // ── Multi-cursor ─────────────────────────────────────────────
  // The primary multi-cursor caret is the same visual element as the single
  // editor cursor above — same fix, same reasoning: it keeps the true site
  // hex (rule 1, "changing now") in both variants, and its background
  // is the glyph colour under a block cursor, not a ground, so it takes
  // DARK_GROUND.editor (5.17:1 on #ff4f00) constant across variants too.
  c['editorMultiCursor.primary.foreground'] = r.markActive;
  c['editorMultiCursor.primary.background'] = DARK_GROUND.editor;
  // Secondary carets are "changing now" too, but subordinate to the
  // primary — deliberately NOT the accent, so exactly one location (the
  // primary cursor) reads as orange at a time; giving every secondary
  // caret the same accent would dilute rule 1 rather than extend it.
  // ink2 is a plain, already-passing structural-text pair here (7.04:1
  // light / 6.52:1 dark against editorBg) — no glyph-under-block fix is
  // needed because ink2 isn't an accent fill, so unlike primary it clears
  // 4.5:1 without any special-cased background.
  c['editorMultiCursor.secondary.foreground'] = r.ink2;
  c['editorMultiCursor.secondary.background'] = r.editorBg;

  // ── Editor Groups & Tabs ────────────────────────────────────
  c['editorGroup.border'] = r.border;
  c['editorGroup.dropBackground'] = `${r.markMetadata}26`;
  c['editorGroup.dropIntoPromptBackground'] = r.zoneBg;
  c['editorGroup.dropIntoPromptBorder'] = r.markActive;
  c['editorGroup.dropIntoPromptForeground'] = r.ink1;
  c['editorGroup.emptyBackground'] = r.editorBg;
  c['editorGroup.focusedEmptyBorder'] = r.markActive;
  c['editorGroupHeader.border'] = r.border;
  c['editorGroupHeader.noTabsBackground'] = r.editorBg;
  c['editorGroupHeader.tabsBackground'] = r.zoneBg;
  c['editorGroupHeader.tabsBorder'] = r.border;
  c['sideBySideEditor.horizontalBorder'] = r.border;
  c['sideBySideEditor.verticalBorder'] = r.border;

  c['tab.activeBackground'] = r.editorBg;
  c['tab.activeForeground'] = r.ink1;
  c['tab.activeBorder'] = r.border;
  c['tab.activeBorderTop'] = r.markActive;          // rule 1
  c['tab.activeModifiedBorder'] = r.markMetadata;
  c['tab.inactiveBackground'] = r.zoneBg;
  c['tab.inactiveForeground'] = r.ink3Chrome;
  c['tab.inactiveModifiedBorder'] = r.ink4;
  c['tab.border'] = r.border;
  c['tab.dragAndDropBorder'] = r.markActive;
  c['tab.hoverBackground'] = r.border;
  c['tab.hoverBorder'] = r.markActive;
  c['tab.hoverForeground'] = r.ink1;
  c['tab.lastPinnedBorder'] = r.border;
  c['tab.selectedBackground'] = r.editorBg;
  c['tab.selectedForeground'] = r.ink1;
  c['tab.selectedBorderTop'] = r.markActive;
  c['tab.unfocusedActiveBackground'] = r.editorBg;
  c['tab.unfocusedActiveForeground'] = r.ink2;
  c['tab.unfocusedActiveBorder'] = r.border;
  c['tab.unfocusedActiveBorderTop'] = r.ink4;
  c['tab.unfocusedActiveModifiedBorder'] = r.ink4;
  c['tab.unfocusedHoverBackground'] = r.border;
  c['tab.unfocusedHoverBorder'] = r.border;
  c['tab.unfocusedHoverForeground'] = r.ink2;
  c['tab.unfocusedInactiveBackground'] = r.zoneBg;
  c['tab.unfocusedInactiveForeground'] = r.ink3Chrome;
  c['tab.unfocusedInactiveModifiedBorder'] = r.ink4;

  // ── Extensions ───────────────────────────────────────────────
  c['extensionBadge.remoteBackground'] = r.textActive;
  c['extensionBadge.remoteForeground'] = onMark;
  c['extensionButton.background'] = r.ink1;
  c['extensionButton.foreground'] = r.editorBg;
  c['extensionButton.border'] = r.border;
  c['extensionButton.hoverBackground'] = r.ink2;
  c['extensionButton.separator'] = r.border;
  c['extensionButton.prominentBackground'] = r.textActive;
  c['extensionButton.prominentForeground'] = onMark;
  c['extensionButton.prominentHoverBackground'] = r.textActive;
  c['extensionIcon.starForeground'] = r.markMetadata;
  c['extensionIcon.verifiedForeground'] = r.textActive;
  c['extensionIcon.preReleaseForeground'] = r.ink3Chrome;
  c['extensionIcon.privateForeground'] = r.ink3Chrome;
  c['extensionIcon.sponsorForeground'] = r.textAlert;
  c['mcpIcon.starForeground'] = r.markMetadata;

  // ── Gauge ────────────────────────────────────────────────────
  // Track = editorBg in all three states (the gauge's own border, set below,
  // gives it a visible edge); fill is what's earned: neutral ink for a plain
  // gauge, the darkened text accent when it means error/warning — the fill
  // and track must read as distinct colours, and each fill still needs to
  // clear 4.5:1 against its track exactly as if it were text.
  c['gauge.background'] = r.editorBg;
  c['gauge.foreground'] = r.ink1;
  c['gauge.border'] = r.border;
  c['gauge.errorBackground'] = r.editorBg;
  c['gauge.errorForeground'] = r.textAlert;
  c['gauge.warningBackground'] = r.editorBg;
  c['gauge.warningForeground'] = r.textMetadata;

  // ── Git decorations ─────────────────────────────────────────
  c['git.blame.editorDecorationForeground'] = r.ink3;
  c['gitDecoration.modifiedResourceForeground'] = r.textActive;
  c['gitDecoration.deletedResourceForeground'] = r.textAlert;
  c['gitDecoration.untrackedResourceForeground'] = r.textMetadata;
  c['gitDecoration.ignoredResourceForeground'] = r.ink3Chrome;
  c['gitDecoration.addedResourceForeground'] = r.textMetadata;
  c['gitDecoration.conflictingResourceForeground'] = r.textAlert;
  c['gitDecoration.renamedResourceForeground'] = r.textMetadata;
  c['gitDecoration.stageDeletedResourceForeground'] = r.textAlert;
  c['gitDecoration.stageModifiedResourceForeground'] = r.textActive;
  c['gitDecoration.submoduleResourceForeground'] = r.ink3Chrome;

  // ── Inline Chat ──────────────────────────────────────────────
  c['inlineChat.background'] = r.zoneBg;
  c['inlineChat.border'] = r.border;
  c['inlineChat.foreground'] = r.ink1;
  c['inlineChat.shadow'] = `${SHADOW}26`;
  c['inlineChatInput.background'] = r.editorBg;
  c['inlineChatInput.border'] = r.border;
  c['inlineChatInput.focusBorder'] = r.markActive;
  c['inlineChatInput.placeholderForeground'] = r.ink3;
  c['inlineChatDiff.inserted'] = `${r.markMetadata}26`;
  c['inlineChatDiff.removed'] = `${r.markAlert}26`;
  c['interactive.activeCodeBorder'] = r.markActive;
  c['interactive.inactiveCodeBorder'] = r.border;

  // ── Inline Edit / next-edit suggestions ─────────────────────
  c['inlineEdit.gutterIndicator.background'] = r.zoneBg;
  c['inlineEdit.gutterIndicator.primaryBackground'] = r.textActive;
  c['inlineEdit.gutterIndicator.primaryBorder'] = r.markActive;
  c['inlineEdit.gutterIndicator.primaryForeground'] = onMark;
  c['inlineEdit.gutterIndicator.secondaryBackground'] = r.zoneBg;
  c['inlineEdit.gutterIndicator.secondaryBorder'] = r.border;
  c['inlineEdit.gutterIndicator.secondaryForeground'] = r.ink2;
  c['inlineEdit.gutterIndicator.successfulBackground'] = r.textMetadata;
  c['inlineEdit.gutterIndicator.successfulBorder'] = r.markMetadata;
  c['inlineEdit.gutterIndicator.successfulForeground'] = onMark;
  c['inlineEdit.originalBackground'] = `${r.markAlert}1f`;
  c['inlineEdit.originalBorder'] = r.markAlert;
  c['inlineEdit.originalChangedLineBackground'] = `${r.markAlert}33`;
  c['inlineEdit.originalChangedTextBackground'] = `${r.markAlert}4d`;
  c['inlineEdit.modifiedBackground'] = `${r.markMetadata}1f`;
  c['inlineEdit.modifiedBorder'] = r.markMetadata;
  c['inlineEdit.modifiedChangedLineBackground'] = `${r.markMetadata}33`;
  c['inlineEdit.modifiedChangedTextBackground'] = `${r.markMetadata}4d`;
  c['inlineEdit.tabWillAcceptModifiedBorder'] = r.markActive;
  c['inlineEdit.tabWillAcceptOriginalBorder'] = r.markActive;

  // ── Input control ────────────────────────────────────────────
  c['input.background'] = r.editorBg;
  c['input.border'] = r.border;
  c['input.foreground'] = r.ink1;
  c['input.placeholderForeground'] = r.ink3;
  c['inputOption.activeBackground'] = `${r.markActive}26`;
  c['inputOption.activeBorder'] = r.markActive;
  c['inputOption.activeForeground'] = r.ink1;
  c['inputOption.hoverBackground'] = r.zoneBg;
  c['inputValidation.errorBackground'] = r.editorBg;
  c['inputValidation.errorBorder'] = r.markAlert;
  c['inputValidation.errorForeground'] = r.textAlert;
  c['inputValidation.infoBackground'] = r.editorBg;
  c['inputValidation.infoBorder'] = r.ink3;
  c['inputValidation.infoForeground'] = r.ink2;
  c['inputValidation.warningBackground'] = r.editorBg;
  c['inputValidation.warningBorder'] = r.markMetadata;
  c['inputValidation.warningForeground'] = r.textMetadata;

  // ── Keybinding label ─────────────────────────────────────────
  c['keybindingLabel.background'] = r.zoneBg;
  c['keybindingLabel.border'] = r.border;
  c['keybindingLabel.bottomBorder'] = r.border;
  c['keybindingLabel.foreground'] = r.ink1;
  c['keybindingTable.headerBackground'] = r.zoneBg;
  c['keybindingTable.rowsBackground'] = r.editorBg;

  // ── List and Tree ────────────────────────────────────────────
  c['list.activeSelectionBackground'] = `${r.markMetadata}33`;
  c['list.activeSelectionForeground'] = r.ink1;
  c['list.activeSelectionIconForeground'] = r.ink1;
  c['list.inactiveSelectionBackground'] = r.zoneBg;
  c['list.inactiveSelectionForeground'] = r.ink1;
  c['list.inactiveSelectionIconForeground'] = r.ink1;
  c['list.focusBackground'] = `${r.markMetadata}26`;
  c['list.focusForeground'] = r.ink1;
  c['list.focusHighlightForeground'] = r.textActive;
  c['list.focusOutline'] = r.markActive;
  c['list.focusAndSelectionOutline'] = r.markActive;
  c['list.inactiveFocusBackground'] = `${r.ink4}40`;
  c['list.inactiveFocusOutline'] = r.border;
  c['list.hoverBackground'] = `${r.ink4}66`;
  c['list.hoverForeground'] = r.ink1;
  c['list.highlightForeground'] = r.textActive;
  c['list.dropBackground'] = `${r.markMetadata}26`;
  c['list.dropBetweenBackground'] = r.markActive;
  c['list.deemphasizedForeground'] = r.ink3Chrome;
  c['list.errorForeground'] = r.textAlert;
  c['list.warningForeground'] = r.textMetadata;
  c['list.invalidItemForeground'] = r.textAlert;
  c['list.filterMatchBackground'] = `${r.markMetadata}33`;
  c['list.filterMatchBorder'] = r.markMetadata;
  c['listFilterWidget.background'] = r.zoneBg;
  c['listFilterWidget.outline'] = r.border;
  c['listFilterWidget.noMatchesOutline'] = r.markAlert;
  c['listFilterWidget.shadow'] = `${SHADOW}26`;
  c['tree.indentGuidesStroke'] = r.ink4;
  c['tree.inactiveIndentGuidesStroke'] = r.ink4;
  c['tree.tableOddRowsBackground'] = `${r.ink4}26`;

  // ── Menu / Menu bar ──────────────────────────────────────────
  c['menu.background'] = r.zoneBg;
  c['menu.foreground'] = r.ink1;
  c['menu.border'] = r.border;
  c['menu.separatorBackground'] = r.border;
  c['menu.selectionBackground'] = `${r.markMetadata}33`;
  c['menu.selectionForeground'] = r.ink1;
  c['menu.selectionBorder'] = r.border;
  c['menubar.selectionBackground'] = r.zoneBg;
  c['menubar.selectionForeground'] = r.ink1;
  c['menubar.selectionBorder'] = r.border;

  // ── Merge conflicts (editor decorations + merge editor) ─────
  c['merge.currentHeaderBackground'] = `${r.markMetadata}4d`;
  c['merge.currentContentBackground'] = `${r.markMetadata}1f`;
  c['merge.incomingHeaderBackground'] = `${r.markActive}4d`;
  c['merge.incomingContentBackground'] = `${r.markActive}1f`;
  c['merge.commonHeaderBackground'] = `${r.ink4}80`;
  c['merge.commonContentBackground'] = `${r.ink4}40`;
  c['merge.border'] = r.border;
  c['mergeEditor.change.background'] = `${r.markMetadata}1f`;
  c['mergeEditor.change.word.background'] = `${r.markMetadata}33`;
  c['mergeEditor.changeBase.background'] = `${r.ink4}40`;
  c['mergeEditor.changeBase.word.background'] = `${r.ink4}80`;
  c['mergeEditor.conflict.input1.background'] = `${r.markMetadata}1f`;
  c['mergeEditor.conflict.input2.background'] = `${r.markActive}1f`;
  c['mergeEditor.conflictingLines.background'] = `${r.markAlert}1f`;
  c['mergeEditor.conflict.unhandledUnfocused.border'] = r.markAlert;
  c['mergeEditor.conflict.unhandledFocused.border'] = r.markAlert;
  c['mergeEditor.conflict.handledUnfocused.border'] = r.ink3;
  c['mergeEditor.conflict.handledFocused.border'] = r.ink2;
  c['mergeEditor.conflict.handled.minimapOverViewRuler'] = r.ink3;
  c['mergeEditor.conflict.unhandled.minimapOverViewRuler'] = r.markAlert;

  // ── Minimap ──────────────────────────────────────────────────
  c['minimap.background'] = r.editorBg;
  c['minimap.selectionHighlight'] = `${r.markMetadata}80`;
  c['minimap.selectionOccurrenceHighlight'] = `${r.ink4}80`;
  c['minimap.findMatchHighlight'] = r.markActive;
  c['minimap.errorHighlight'] = r.markAlert;
  c['minimap.warningHighlight'] = r.markMetadata;
  c['minimap.infoHighlight'] = r.ink3;
  c['minimap.chatEditHighlight'] = `${r.markMetadata}80`;
  c['minimapGutter.addedBackground'] = r.markMetadata;
  c['minimapGutter.deletedBackground'] = r.markAlert;
  c['minimapGutter.modifiedBackground'] = r.markActive;
  c['minimapSlider.background'] = `${r.ink4}66`;
  c['minimapSlider.hoverBackground'] = `${r.ink4}99`;
  c['minimapSlider.activeBackground'] = `${r.ink4}b3`;

  // ── Multi-Diff Editor ────────────────────────────────────────
  c['multiDiffEditor.background'] = r.editorBg;
  c['multiDiffEditor.border'] = r.border;
  c['multiDiffEditor.headerBackground'] = r.zoneBg;

  // ── Notebook ─────────────────────────────────────────────────
  c['notebook.editorBackground'] = r.editorBg;
  c['notebook.cellBorderColor'] = r.border;
  c['notebook.cellEditorBackground'] = r.editorBg;
  c['notebook.cellHoverBackground'] = `${r.ink4}40`;
  c['notebook.cellInsertionIndicator'] = r.markActive;
  c['notebook.cellStatusBarItemHoverBackground'] = r.border;
  c['notebook.cellToolbarSeparator'] = r.border;
  c['notebook.focusedCellBackground'] = `${r.ink4}26`;
  c['notebook.focusedCellBorder'] = r.markActive;
  c['notebook.focusedEditorBorder'] = r.markActive;
  c['notebook.inactiveFocusedCellBorder'] = r.border;
  c['notebook.inactiveSelectedCellBorder'] = r.border;
  c['notebook.selectedCellBackground'] = `${r.markMetadata}1f`;
  c['notebook.selectedCellBorder'] = r.markMetadata;
  c['notebook.symbolHighlightBackground'] = `${r.markActive}1f`;
  c['notebook.outputContainerBackgroundColor'] = r.editorBg;
  c['notebook.outputContainerBorderColor'] = r.border;
  c['notebookEditorOverviewRuler.runningCellForeground'] = r.markActive;
  c['notebookScrollbarSlider.background'] = `${r.ink4}66`;
  c['notebookScrollbarSlider.hoverBackground'] = `${r.ink4}99`;
  c['notebookScrollbarSlider.activeBackground'] = `${r.ink4}b3`;
  c['notebookStatusErrorIcon.foreground'] = r.markAlert;
  c['notebookStatusRunningIcon.foreground'] = r.markActive;
  c['notebookStatusSuccessIcon.foreground'] = r.ink2;

  // ── Notifications ────────────────────────────────────────────
  c['notificationCenter.border'] = r.border;
  c['notificationCenterHeader.background'] = r.zoneBg;
  c['notificationCenterHeader.foreground'] = r.ink1;
  c['notificationToast.border'] = r.border;
  c['notifications.background'] = r.zoneBg;
  c['notifications.border'] = r.border;
  c['notifications.foreground'] = r.ink1;
  c['notificationLink.foreground'] = r.textActive;
  c['notificationsErrorIcon.foreground'] = r.markAlert;
  c['notificationsWarningIcon.foreground'] = r.markMetadata;
  c['notificationsInfoIcon.foreground'] = r.ink2;

  // ── Panel ────────────────────────────────────────────────────
  c['panel.background'] = r.zoneBg;
  c['panel.border'] = r.border;
  c['panel.dropBorder'] = r.markActive;
  c['panelInput.border'] = r.border;
  c['panelSection.border'] = r.border;
  c['panelSection.dropBackground'] = `${r.markMetadata}26`;
  c['panelSectionHeader.background'] = r.zoneBg;
  c['panelSectionHeader.foreground'] = r.ink2;
  c['panelSectionHeader.border'] = r.border;
  c['panelStickyScroll.background'] = r.zoneBg;
  c['panelStickyScroll.border'] = r.border;
  c['panelStickyScroll.shadow'] = `${SHADOW}26`;
  c['panelTitle.activeForeground'] = r.ink1;
  c['panelTitle.activeBorder'] = r.markActive;
  c['panelTitle.inactiveForeground'] = r.ink3Chrome;
  c['panelTitle.border'] = r.border;
  c['panelTitleBadge.background'] = r.textActive;
  c['panelTitleBadge.foreground'] = onMark;
  c['outputView.background'] = r.editorBg;
  c['outputViewStickyScroll.background'] = r.zoneBg;

  // ── Peek view ────────────────────────────────────────────────
  c['peekView.border'] = r.markActive;
  c['peekViewTitle.background'] = r.zoneBg;
  c['peekViewTitleLabel.foreground'] = r.ink1;
  c['peekViewTitleDescription.foreground'] = r.ink3Chrome;
  c['peekViewEditor.background'] = r.editorBg;
  c['peekViewEditorGutter.background'] = r.editorBg;
  c['peekViewEditorStickyScroll.background'] = r.editorBg;
  c['peekViewEditorStickyScrollGutter.background'] = r.editorBg;
  c['peekViewEditor.matchHighlightBackground'] = `${r.markMetadata}4d`;
  c['peekViewEditor.matchHighlightBorder'] = r.markMetadata;
  c['peekViewResult.background'] = r.zoneBg;
  c['peekViewResult.fileForeground'] = r.ink1;
  c['peekViewResult.lineForeground'] = r.ink3Chrome;
  c['peekViewResult.matchHighlightBackground'] = `${r.markMetadata}4d`;
  c['peekViewResult.selectionBackground'] = `${r.markMetadata}33`;
  c['peekViewResult.selectionForeground'] = r.ink1;

  // ── Ports ────────────────────────────────────────────────────
  c['ports.iconRunningProcessForeground'] = r.markActive;

  // ── Problems ─────────────────────────────────────────────────
  c['problemsErrorIcon.foreground'] = r.markAlert;
  c['problemsWarningIcon.foreground'] = r.markMetadata;
  c['problemsInfoIcon.foreground'] = r.ink2;

  // ── Profiles ─────────────────────────────────────────────────
  c['profileBadge.background'] = r.textActive;
  c['profileBadge.foreground'] = onMark;
  c['profiles.sashBorder'] = r.border;

  // ── Quick picker ─────────────────────────────────────────────
  c['pickerGroup.foreground'] = r.textActive;
  c['pickerGroup.border'] = r.border;
  c['quickInput.background'] = r.zoneBg;
  c['quickInput.foreground'] = r.ink1;
  c['quickInputTitle.background'] = r.zoneBg;
  c['quickInputList.focusBackground'] = `${r.markMetadata}33`;
  c['quickInputList.focusForeground'] = r.ink1;
  c['quickInputList.focusIconForeground'] = r.ink1;

  // ── Radio control ────────────────────────────────────────────
  c['radio.activeBackground'] = `${r.markActive}26`;
  c['radio.activeBorder'] = r.markActive;
  c['radio.activeForeground'] = r.ink1;
  c['radio.inactiveBackground'] = r.editorBg;
  c['radio.inactiveBorder'] = r.border;
  c['radio.inactiveForeground'] = r.ink3;
  c['radio.inactiveHoverBackground'] = r.zoneBg;

  // ── SCM Graph (source-control history graph) ────────────────
  c['scmGraph.foreground1'] = r.ansi.blue;
  c['scmGraph.foreground2'] = r.ansi.green;
  c['scmGraph.foreground3'] = r.ansi.magenta;
  c['scmGraph.foreground4'] = r.ansi.cyan;
  c['scmGraph.foreground5'] = r.ansi.yellow;
  c['scmGraph.historyItemRefColor'] = r.markActive;
  c['scmGraph.historyItemRemoteRefColor'] = r.ansi.blue;
  c['scmGraph.historyItemBaseRefColor'] = r.ansi.magenta;
  c['scmGraph.historyItemHoverLabelForeground'] = r.ink1;
  c['scmGraph.historyItemHoverAdditionsForeground'] = r.textMetadata;
  c['scmGraph.historyItemHoverDeletionsForeground'] = r.textAlert;
  c['scmGraph.historyItemHoverDefaultLabelForeground'] = r.ink1;
  c['scmGraph.historyItemHoverDefaultLabelBackground'] = r.zoneBg;

  // ── Scrollbar ────────────────────────────────────────────────
  c['scrollbar.shadow'] = `${SHADOW}26`;
  c['scrollbarSlider.background'] = `${r.ink4}66`;
  c['scrollbarSlider.hoverBackground'] = `${r.ink4}99`;
  c['scrollbarSlider.activeBackground'] = `${r.ink4}b3`;

  // ── Search ───────────────────────────────────────────────────
  c['search.resultsInfoForeground'] = r.ink3Chrome;
  c['searchEditor.findMatchBackground'] = `${r.markMetadata}33`;
  c['searchEditor.findMatchBorder'] = r.markMetadata;
  c['searchEditor.textInputBorder'] = r.border;
  c['simpleFindWidget.sashBorder'] = r.border;

  // ── Settings editor ──────────────────────────────────────────
  c['settings.headerForeground'] = r.ink1;
  c['settings.headerBorder'] = r.border;
  c['settings.modifiedItemIndicator'] = r.markActive;
  c['settings.dropdownBackground'] = r.zoneBg;
  c['settings.dropdownForeground'] = r.ink1;
  c['settings.dropdownBorder'] = r.border;
  c['settings.dropdownListBorder'] = r.border;
  c['settings.checkboxBackground'] = r.zoneBg;
  c['settings.checkboxForeground'] = r.ink1;
  c['settings.checkboxBorder'] = r.border;
  c['settings.textInputBackground'] = r.editorBg;
  c['settings.textInputForeground'] = r.ink1;
  c['settings.textInputBorder'] = r.border;
  c['settings.numberInputBackground'] = r.editorBg;
  c['settings.numberInputForeground'] = r.ink1;
  c['settings.numberInputBorder'] = r.border;
  c['settings.focusedRowBackground'] = `${r.ink4}40`;
  c['settings.focusedRowBorder'] = r.border;
  c['settings.rowHoverBackground'] = `${r.ink4}26`;
  c['settings.sashBorder'] = r.border;
  c['settings.settingsHeaderHoverForeground'] = r.ink1;

  // ── Side Bar ────────────────────────────────────────────────
  c['sideBar.background'] = r.zoneBg;
  c['sideBar.foreground'] = r.ink2;
  c['sideBar.border'] = r.border;
  c['sideBar.dropBackground'] = `${r.markMetadata}26`;
  c['sideBarTitle.background'] = r.zoneBg;
  c['sideBarTitle.foreground'] = r.ink3Chrome;
  c['sideBarTitle.border'] = r.border;
  c['sideBarActivityBarTop.border'] = r.border;
  c['sideBarSectionHeader.background'] = r.zoneBg;
  c['sideBarSectionHeader.foreground'] = r.ink2;
  c['sideBarSectionHeader.border'] = r.border;
  c['sideBarStickyScroll.background'] = r.zoneBg;
  c['sideBarStickyScroll.border'] = r.border;
  c['sideBarStickyScroll.shadow'] = `${SHADOW}26`;

  // ── Status Bar — rule 2: a title block, never a colour slab ──
  c['statusBar.background'] = r.statusBg;
  c['statusBar.foreground'] = r.ink2;
  c['statusBar.border'] = r.border;
  c['statusBar.focusBorder'] = r.markActive;
  c['statusBar.debuggingBackground'] = r.statusBg;
  // textActive fails against desk (4.07:1) — a title block per rule 2 uses
  // ink text; the debug state is already carried by statusBar.debuggingBorder
  // (markActive, set below), so the foreground doesn't need to double it.
  c['statusBar.debuggingForeground'] = r.ink1;
  c['statusBar.debuggingBorder'] = r.markActive;
  c['statusBar.noFolderBackground'] = r.statusBg;
  c['statusBar.noFolderForeground'] = r.ink2;
  c['statusBar.noFolderBorder'] = r.border;
  c['statusBarItem.hoverBackground'] = r.border;
  c['statusBarItem.hoverForeground'] = r.ink1;
  c['statusBarItem.activeBackground'] = r.border;
  c['statusBarItem.compactHoverBackground'] = r.border;
  c['statusBarItem.prominentBackground'] = r.textActive;
  c['statusBarItem.prominentForeground'] = onMark;
  c['statusBarItem.prominentHoverBackground'] = r.textActive;
  c['statusBarItem.prominentHoverForeground'] = onMark;
  c['statusBarItem.remoteBackground'] = r.statusBg;
  c['statusBarItem.remoteForeground'] = r.ink2;
  c['statusBarItem.remoteHoverBackground'] = r.border;
  c['statusBarItem.remoteHoverForeground'] = r.ink1;
  c['statusBarItem.errorBackground'] = r.textAlert;
  c['statusBarItem.errorForeground'] = onMark;
  c['statusBarItem.errorHoverBackground'] = r.border;
  c['statusBarItem.errorHoverForeground'] = r.ink1;
  c['statusBarItem.warningBackground'] = r.textMetadata;
  c['statusBarItem.warningForeground'] = onMark;
  c['statusBarItem.warningHoverBackground'] = r.border;
  c['statusBarItem.warningHoverForeground'] = r.ink1;
  c['statusBarItem.offlineBackground'] = r.ink4;
  c['statusBarItem.offlineForeground'] = r.ink1;
  c['statusBarItem.offlineHoverBackground'] = r.border;
  c['statusBarItem.offlineHoverForeground'] = r.ink1;
  c['statusBarItem.focusBorder'] = r.markActive;
  c['progressBar.background'] = r.markActive; // rule 1

  // ── Symbol icons ─────────────────────────────────────────────
  c['symbolIcon.arrayForeground'] = r.ink2;
  c['symbolIcon.booleanForeground'] = r.textActive;
  c['symbolIcon.classForeground'] = r.ink1;
  c['symbolIcon.colorForeground'] = r.markMetadata;
  c['symbolIcon.constantForeground'] = r.textMetadata;
  c['symbolIcon.constructorForeground'] = r.ink1;
  c['symbolIcon.enumeratorForeground'] = r.textMetadata;
  c['symbolIcon.enumeratorMemberForeground'] = r.textMetadata;
  c['symbolIcon.eventForeground'] = r.textActive;
  c['symbolIcon.fieldForeground'] = r.ink1;
  c['symbolIcon.fileForeground'] = r.ink2;
  c['symbolIcon.folderForeground'] = r.ink2;
  c['symbolIcon.functionForeground'] = r.ink1;
  c['symbolIcon.interfaceForeground'] = r.ink1;
  c['symbolIcon.keyForeground'] = r.ink2;
  c['symbolIcon.keywordForeground'] = r.textActive;
  c['symbolIcon.methodForeground'] = r.ink1;
  c['symbolIcon.moduleForeground'] = r.ink2;
  c['symbolIcon.namespaceForeground'] = r.ink2;
  c['symbolIcon.nullForeground'] = r.ink3Chrome;
  c['symbolIcon.numberForeground'] = r.textMetadata;
  c['symbolIcon.objectForeground'] = r.ink1;
  c['symbolIcon.operatorForeground'] = r.ink2;
  c['symbolIcon.packageForeground'] = r.ink2;
  c['symbolIcon.propertyForeground'] = r.ink1;
  c['symbolIcon.referenceForeground'] = r.ink2;
  c['symbolIcon.snippetForeground'] = r.ink2;
  c['symbolIcon.stringForeground'] = r.textMetadata;
  c['symbolIcon.structForeground'] = r.ink1;
  c['symbolIcon.textForeground'] = r.ink1;
  c['symbolIcon.typeParameterForeground'] = r.ink2;
  c['symbolIcon.unitForeground'] = r.ink2;
  c['symbolIcon.variableForeground'] = r.ink1;

  // ── Integrated Terminal ─────────────────────────────────────
  c['terminal.background'] = r.editorBg;
  c['terminal.foreground'] = r.ink1;
  c['terminal.border'] = r.border;
  c['terminalCursor.foreground'] = r.markActive; // rule 1: true site hex, both variants
  c['terminalCursor.background'] = DARK_GROUND.editor; // same glyph-colour fix as editorCursor.background above
  c['terminal.selectionBackground'] = `${r.markMetadata}3d`;
  c['terminal.inactiveSelectionBackground'] = `${r.markMetadata}26`;
  c['terminal.findMatchBackground'] = `${r.markActive}4d`;
  c['terminal.findMatchBorder'] = r.markActive;
  c['terminal.findMatchHighlightBackground'] = `${r.markMetadata}33`;
  c['terminal.findMatchHighlightBorder'] = r.markMetadata;
  c['terminal.hoverHighlightBackground'] = `${r.markMetadata}26`;
  c['terminal.dropBackground'] = `${r.markMetadata}26`;
  c['terminal.initialHintForeground'] = r.ink3;
  c['terminal.tab.activeBorder'] = r.markActive;
  c['terminalCommandDecoration.defaultBackground'] = r.ink4;
  c['terminalCommandDecoration.successBackground'] = r.markMetadata;
  c['terminalCommandDecoration.errorBackground'] = r.markAlert;
  c['terminalCommandGuide.foreground'] = r.ink4;
  c['terminalOverviewRuler.border'] = r.border;
  c['terminalOverviewRuler.cursorForeground'] = r.markActive;
  c['terminalOverviewRuler.findMatchForeground'] = r.markActive;
  c['terminalStickyScroll.background'] = r.zoneBg;
  c['terminalStickyScroll.border'] = r.border;
  c['terminalStickyScrollHover.background'] = r.border;
  for (const [name, hex] of Object.entries(r.ansi)) {
    c[`terminal.ansi${name[0].toUpperCase()}${name.slice(1)}`] = hex;
  }

  // ── Terminal symbol icons (shell integration IntelliSense) ──
  c['terminalSymbolIcon.aliasForeground'] = r.ink2;
  c['terminalSymbolIcon.argumentForeground'] = r.ink2;
  c['terminalSymbolIcon.branchForeground'] = r.textActive;
  c['terminalSymbolIcon.commitForeground'] = r.ink2;
  c['terminalSymbolIcon.fileForeground'] = r.ink1;
  c['terminalSymbolIcon.flagForeground'] = r.ink2;
  c['terminalSymbolIcon.folderForeground'] = r.ink2;
  c['terminalSymbolIcon.inlineSuggestionForeground'] = r.ink3;
  c['terminalSymbolIcon.methodForeground'] = r.ink1;
  c['terminalSymbolIcon.optionForeground'] = r.ink2;
  c['terminalSymbolIcon.optionValueForeground'] = r.textMetadata;
  c['terminalSymbolIcon.pullRequestForeground'] = r.ink2;
  c['terminalSymbolIcon.pullRequestDoneForeground'] = r.textMetadata;
  c['terminalSymbolIcon.remoteForeground'] = r.ink2;
  c['terminalSymbolIcon.stashForeground'] = r.ink2;
  c['terminalSymbolIcon.symbolText'] = r.ink1;
  c['terminalSymbolIcon.symbolicLinkFileForeground'] = r.ink2;
  c['terminalSymbolIcon.symbolicLinkFolderForeground'] = r.ink2;
  c['terminalSymbolIcon.tagForeground'] = r.textMetadata;

  // ── Testing ──────────────────────────────────────────────────
  c['testing.iconPassed'] = r.ink1;
  c['testing.iconPassed.retired'] = r.ink3Chrome;
  c['testing.iconFailed'] = r.markAlert;
  c['testing.iconFailed.retired'] = r.markAlert;
  c['testing.iconErrored'] = r.markAlert;
  c['testing.iconErrored.retired'] = r.markAlert;
  c['testing.iconQueued'] = r.ink3Chrome;
  c['testing.iconQueued.retired'] = r.ink4;
  c['testing.iconSkipped'] = r.ink3Chrome;
  c['testing.iconSkipped.retired'] = r.ink4;
  c['testing.iconUnset'] = r.ink4;
  c['testing.iconUnset.retired'] = r.ink4;
  c['testing.runAction'] = r.markActive;
  c['testing.coveredBackground'] = `${r.markMetadata}1f`;
  c['testing.coveredBorder'] = r.markMetadata;
  c['testing.coveredGutterBackground'] = r.markMetadata;
  c['testing.uncoveredBackground'] = `${r.markAlert}1f`;
  c['testing.uncoveredBorder'] = r.markAlert;
  c['testing.uncoveredBranchBackground'] = `${r.markAlert}33`;
  c['testing.uncoveredGutterBackground'] = r.markAlert;
  c['testing.coverCountBadgeBackground'] = r.textActive;
  c['testing.coverCountBadgeForeground'] = onMark;
  c['testing.message.error.badgeBackground'] = r.textAlert;
  c['testing.message.error.badgeBorder'] = r.markAlert;
  c['testing.message.error.badgeForeground'] = onMark;
  c['testing.message.error.lineBackground'] = `${r.markAlert}1f`;
  c['testing.message.info.decorationForeground'] = r.ink3;
  c['testing.message.info.lineBackground'] = `${r.ink4}40`;
  c['testing.messagePeekBorder'] = r.markAlert;
  c['testing.messagePeekHeaderBackground'] = `${r.markAlert}26`;
  c['testing.peekBorder'] = r.markAlert;
  c['testing.peekHeaderBackground'] = `${r.markAlert}26`;

  // ── Title Bar ───────────────────────────────────────────────
  c['titleBar.activeBackground'] = r.chromeBg;
  c['titleBar.activeForeground'] = r.ink2;
  c['titleBar.inactiveBackground'] = r.chromeBg;
  c['titleBar.inactiveForeground'] = r.ink3Chrome;
  c['titleBar.border'] = r.border;

  // ── Walkthrough / Welcome page ───────────────────────────────
  c['walkthrough.stepTitle.foreground'] = r.ink1;
  // Embedded code-preview box in Get Started / Interactive Playground — a
  // real mini editor instance, so it takes the editor ground like every
  // other embedded-editor surface (peekViewEditor, notebook cell editor).
  c['walkThrough.embeddedEditorBackground'] = r.editorBg;
  c['welcomePage.background'] = r.editorBg;
  // Same fill/track shape as gauge above: neutral ink fill on the page
  // ground — a generic loading indicator doesn't carry error/warning
  // meaning, so it stays monochrome rather than reaching for an accent.
  c['welcomePage.progress.background'] = r.editorBg;
  c['welcomePage.progress.foreground'] = r.ink1;
  c['welcomePage.tileBackground'] = r.zoneBg;
  c['welcomePage.tileBorder'] = r.border;
  c['welcomePage.tileHoverBackground'] = r.border;

  return c;
}
