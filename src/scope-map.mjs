import {
  LIGHT_INK, LIGHT_TEXT_ACCENT, LIGHT_CODE_HUE,
  DARK_INK, DARK_ACCENT, DARK_CODE_HUE,
} from './palette.mjs';

// Both variants are keyed (spec §2): functions/constants/numbers take slate,
// classes/types take verdigris, on top of the three accents and four ink
// weights. The two grounds use their own hue pair (spec §3.4) — the light
// pair does not survive the move to a dark ground.
function roles(variant) {
  if (variant === 'dark') {
    return {
      comment: DARK_INK.ink3, punctuation: DARK_INK.ink2, variable: DARK_INK.ink1,
      func: DARK_CODE_HUE.slate,
      type: DARK_CODE_HUE.verdigris,
      constant: DARK_CODE_HUE.slate, number: DARK_CODE_HUE.slate,
      keyword: DARK_ACCENT.active, string: DARK_ACCENT.metadata,
      invalid: DARK_ACCENT.alert,
      // Git-status vocabulary (spec §4): added → Metadata. Deliberately not
      // variant-conditional — it must read the same regardless of ground, the
      // same way `string` above does.
      gitAdded: DARK_ACCENT.metadata,
      // ink2 named explicitly (same value as `punctuation` above) so markup
      // roles that want "secondary annotation, not a primary entity" can
      // reference it by that meaning rather than borrowing the punctuation
      // role's name.
      ink2: DARK_INK.ink2,
    };
  }
  return {
    comment: LIGHT_INK.ink3, punctuation: LIGHT_INK.ink2, variable: LIGHT_INK.ink1,
    func: LIGHT_CODE_HUE.slate,
    type: LIGHT_CODE_HUE.verdigris,
    constant: LIGHT_CODE_HUE.slate, number: LIGHT_CODE_HUE.slate,
    keyword: LIGHT_TEXT_ACCENT.active,
    string:  LIGHT_TEXT_ACCENT.metadata,
    invalid: LIGHT_TEXT_ACCENT.alert,
    // Git-status vocabulary (spec §4): added → Metadata, ground-invariant.
    gitAdded: LIGHT_TEXT_ACCENT.metadata,
    // ink2 named explicitly (same value as `punctuation` above), variant-
    // invariant — see the Attribute rule for why.
    ink2: LIGHT_INK.ink2,
  };
}

export function buildTokenColors(variant) {
  const r = roles(variant);
  const rule = (name, scope, foreground, fontStyle) => ({
    name, scope, settings: fontStyle ? { foreground, fontStyle } : { foreground },
  });

  return [
    rule('Comment', ['comment', 'punctuation.definition.comment'], r.comment, 'italic'),

    rule('Punctuation', [
      'punctuation.definition.parameters', 'punctuation.definition.array',
      'punctuation.separator', 'punctuation.terminator', 'punctuation.accessor',
      'meta.brace', 'punctuation.section',
      // Added beyond the brief: decorator sigils (`@Component`, `@app.route`)
      // fall under punctuation.definition.decorator, which no other rule's
      // scope prefix reaches — without this it renders as plain editor.foreground.
      'punctuation.definition.decorator',
      // Round-2 additions: fall-through gaps of the same class as the
      // decorator sigil above — no other rule's scope prefix reaches these,
      // so without them they render as plain editor.foreground.
      // The `${` / `}` interpolation boundary in TS/JS template literals —
      // otherwise invisible inside an amber string.
      'punctuation.definition.template-expression.begin',
      'punctuation.definition.template-expression.end',
      // The `#[` / `]` of a Rust attribute macro.
      'punctuation.definition.attribute.rust',
    ], r.punctuation),

    rule('Operator', ['keyword.operator'], r.punctuation),

    rule('Variable', [
      'variable', 'variable.other', 'variable.parameter',
      'meta.object-literal.key', 'variable.other.property',
      'support.variable', 'entity.name.variable',
      // Round-2 addition: YAML anchors/aliases. entity.name.other.anchor is
      // a genuine gap — no `entity.name.other` prefix exists elsewhere in
      // this map. variable.other.alias is already reachable via the
      // `variable.other` prefix above; listed explicitly anyway per review,
      // same colour either way, so no shadowing risk.
      'entity.name.other.anchor', 'variable.other.alias',
    ], r.variable),

    // No bold: both variants carry a hue for functions (spec §3.4), so a
    // weight distinction stacked on top would be decoration, which §1
    // forbids. Bold survives only on markup.bold and Markdown headings,
    // where it is the markup's own meaning rather than a syntax role.
    rule('Function', [
      'entity.name.function', 'support.function', 'meta.function-call.generic',
      'variable.function', 'entity.name.method',
    ], r.func),

    rule('Type', [
      // storage.type.class / storage.type.interface deliberately excluded:
      // those two scopes tag the declaration KEYWORD (`class`, `interface`),
      // not the type name — the name is entity.name.type(.class), already
      // covered below. The Keyword rule's `storage.type` handles the
      // keyword correctly; listing them here either shadowed it with Type's
      // ink colour (invisible on Light/Dark) or was unreachable dead code,
      // depending on how the two competing rules resolved. Round-2 fix.
      'entity.name.type', 'entity.name.class', 'entity.name.namespace',
      'support.type', 'support.class', 'entity.other.inherited-class',
    ], r.type),

    rule('Constant', [
      'constant.language', 'constant.other', 'variable.other.constant',
      'support.constant', 'entity.name.constant',
    ], r.constant),

    rule('Number', ['constant.numeric', 'keyword.other.unit'], r.number),

    rule('Keyword', [
      'keyword', 'keyword.control', 'storage', 'storage.type', 'storage.modifier',
      'keyword.operator.new', 'keyword.operator.expression',
      'variable.language.this', 'variable.language.super',
    ], r.keyword),

    rule('String', [
      'string', 'string.quoted', 'string.template',
      'punctuation.definition.string', 'constant.character.escape',
    ], r.string),

    rule('Invalid', ['invalid', 'invalid.illegal', 'invalid.deprecated'], r.invalid),

    // ── Markup ────────────────────────────────────────────────
    rule('Tag', ['entity.name.tag', 'punctuation.definition.tag'], r.keyword),
    // Round-2 fix: was r.type, which is (a) invisible in the doctrinal
    // predecessor of this map — equal to body/Variable colour with no weight
    // change — so `class=`/`onClick=` didn't read as distinct from a
    // neighbouring identifier — and (b) hue-conditional, since r.type now
    // carries the code hue reserved for code semantics (functions/types/
    // constants), not markup. r.ink2 is ground-invariant and is literally
    // the same value as r.punctuation
    // above (LIGHT_INK.ink2 / DARK_INK.ink2) — reused rather than adding a
    // duplicate palette reference. Fits ink2's role as secondary annotation
    // (dimensions/hatching/sub-body) rather than a primary entity: the tag
    // is Keyword (orange), the attribute value is String (amber), and the
    // attribute name needs to read as distinct from both without competing
    // with either.
    rule('Attribute', ['entity.other.attribute-name'], r.ink2),
    rule('Markdown heading', ['markup.heading', 'entity.name.section'], r.keyword, 'bold'),
    // Spec §4 (amended, commit 8d00fa6): italic is for comments AND
    // markup.italic — the scope's whole meaning is "render this in italics",
    // so suppressing the fontStyle here (round-1 fix) made emphasis
    // indistinguishable from body text. Restored.
    rule('Markdown emphasis', ['markup.italic'], r.variable, 'italic'),
    rule('Markdown strong', ['markup.bold'], r.variable, 'bold'),
    // Uses r.string (Metadata), not r.constant: r.constant carries the code
    // hue (slate) and a link is not a "constant" — giving it the function/
    // constant hue would conflate two unrelated meanings. r.string is
    // Metadata in both variants, same as Markdown code below, so a link's
    // colour doesn't shift depending on variant.
    rule('Markdown link', ['markup.underline.link', 'string.other.link'], r.string),
    rule('Markdown code', ['markup.inline.raw', 'markup.fenced_code'], r.string),
    // Added beyond the brief: blockquotes (`> like this`) are a common
    // Markdown construct with no other matching rule; without one they render
    // as plain editor.foreground. Given ink3's meaning elsewhere (comments,
    // dimmed text), it fits the quoted/de-emphasised register — but kept
    // non-italic per the rule above (blockquotes are not comments and their
    // scope isn't markup.italic).
    rule('Markdown blockquote', ['markup.quote'], r.comment),
    // Git-status vocabulary (spec §4): added → Metadata, deleted → Alert,
    // modified → Active. `markup.inserted` was r.type (plain ink) — invisible
    // against context lines when a .patch/.diff is opened as a text file,
    // where this scope is the only signal (the diff *editor*'s background
    // fills, from ui-map.mjs, don't apply to a plain text view).
    rule('Diff inserted', ['markup.inserted'], r.gitAdded),
    rule('Diff deleted', ['markup.deleted'], r.invalid),
    rule('Diff changed', ['markup.changed'], r.keyword),
  ];
}
