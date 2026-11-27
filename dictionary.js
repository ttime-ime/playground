// Dictionary tab: looks a Tibetan term up in Christian Steinert's Tibetan-English
// dictionary (https://dictionary.christian-steinert.de) by embedding the live site.
// Nothing is bundled from it. The frame is created only when the person presses
// Look up, because loading it sends the term to that site's server.

const SITE = "https://dictionary.christian-steinert.de/";
const TIBETAN_TAIL = /[ཀ-ྼ]+$/u; // letters, subjoined letters and vowel signs
const TRAILING_MARKS = /[\s་།-༔]+$/u; // tsheg, shad, spaces

export function dictionaryUrl(term) {
  const t = encodeURIComponent(term);
  return `${SITE}#/search/tib/${t}?activeTerm=${t}`;
}

// The selection if there is one, else the syllable before the caret.
export function termFromEditor(editor) {
  const { selectionStart: s, selectionEnd: e, value } = editor;
  if (e > s) return value.slice(s, e).trim();
  const before = value.slice(0, e).replace(TRAILING_MARKS, "");
  return (before.match(TIBETAN_TAIL) || [""])[0];
}

export function initDictionary({ editor, $ }) {
  const input = $("dict-term");
  const host = $("dict-frame-host");
  const open = $("dict-open");
  let frame = null;

  const lookup = () => {
    const term = input.value.trim();
    if (!term) return;
    const url = dictionaryUrl(term);
    open.href = url;
    open.hidden = false;
    if (!frame) {
      frame = document.createElement("iframe");
      frame.title = "Tibetan-English dictionary";
      frame.className = "dict-frame";
      frame.referrerPolicy = "no-referrer";
      frame.src = url;
      host.replaceChildren(frame);
    } else {
      frame.src = url;
    }
  };

  $("dict-fill").addEventListener("click", () => {
    input.value = termFromEditor(editor);
    input.focus();
  });
  $("dict-go").addEventListener("click", lookup);
  input.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") {
      ev.preventDefault();
      lookup();
    }
  });
  // Ctrl+Shift+D from the editor: take the term and look it up (a deliberate act).
  // Not Alt: many keyboard setups use Alt (or both) as AltGr, which types characters.
  document.addEventListener("keydown", (ev) => {
    if (ev.ctrlKey && ev.shiftKey && !ev.altKey && !ev.metaKey && ev.code === "KeyD") {
      ev.preventDefault();
      if ($("panel-dictionary").hidden) $("tab-dictionary").click();
      const t = termFromEditor(editor);
      if (t) input.value = t;
      lookup();
    }
  });
}
