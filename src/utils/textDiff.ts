export type DiffPart = {
  text: string;
  changed: boolean;
};

function tokenizeWords(text: string): string[] {
  return text.split(/(\s+)/).filter(part => part.length > 0);
}

function buildLcsTable(a: string[], b: string[]): number[][] {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const table = Array.from({ length: rows }, () => Array<number>(cols).fill(0));

  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      if (a[i - 1] === b[j - 1]) {
        table[i][j] = table[i - 1][j - 1] + 1;
      } else {
        table[i][j] = Math.max(table[i - 1][j], table[i][j - 1]);
      }
    }
  }

  return table;
}

function mergeParts(parts: DiffPart[]): DiffPart[] {
  return parts.reduce<DiffPart[]>((merged, part) => {
    const last = merged[merged.length - 1];
    if (last && last.changed === part.changed) {
      last.text += part.text;
    } else {
      merged.push({ ...part });
    }
    return merged;
  }, []);
}

function diffTokens(
  oldTokens: string[],
  newTokens: string[]
): {
  oldParts: DiffPart[];
  newParts: DiffPart[];
} {
  const table = buildLcsTable(oldTokens, newTokens);
  const oldReversed: DiffPart[] = [];
  const newReversed: DiffPart[] = [];

  const pushPart = (target: DiffPart[], text: string, changed: boolean) => {
    if (target.length > 0 && target[0].changed === changed) {
      target[0].text = text + target[0].text;
      return;
    }
    target.unshift({ text, changed });
  };

  let i = oldTokens.length;
  let j = newTokens.length;

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && oldTokens[i - 1] === newTokens[j - 1]) {
      pushPart(oldReversed, oldTokens[i - 1], false);
      pushPart(newReversed, newTokens[j - 1], false);
      i -= 1;
      j -= 1;
    } else if (j > 0 && (i === 0 || table[i][j - 1] >= table[i - 1][j])) {
      pushPart(newReversed, newTokens[j - 1], true);
      j -= 1;
    } else if (i > 0) {
      pushPart(oldReversed, oldTokens[i - 1], true);
      i -= 1;
    }
  }

  return { oldParts: mergeParts(oldReversed), newParts: mergeParts(newReversed) };
}

type LineDiffOp =
  | { type: 'equal'; oldLine: string; newLine: string }
  | { type: 'remove'; oldLine: string }
  | { type: 'add'; newLine: string };

function diffLines(oldText: string, newText: string): LineDiffOp[] {
  const oldLines = oldText.split('\n');
  const newLines = newText.split('\n');
  const table = buildLcsTable(oldLines, newLines);
  const ops: LineDiffOp[] = [];

  let i = oldLines.length;
  let j = newLines.length;

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && oldLines[i - 1] === newLines[j - 1]) {
      ops.unshift({ type: 'equal', oldLine: oldLines[i - 1], newLine: newLines[j - 1] });
      i -= 1;
      j -= 1;
    } else if (j > 0 && (i === 0 || table[i][j - 1] >= table[i - 1][j])) {
      ops.unshift({ type: 'add', newLine: newLines[j - 1] });
      j -= 1;
    } else if (i > 0) {
      ops.unshift({ type: 'remove', oldLine: oldLines[i - 1] });
      i -= 1;
    }
  }

  return ops;
}

function appendWithNewline(parts: DiffPart[], text: string, changed: boolean) {
  if (parts.length > 0) {
    parts.push({ text: '\n', changed: false });
  }
  parts.push({ text, changed });
}

export function diffTextSideBySide(
  oldText: string,
  newText: string
): {
  oldParts: DiffPart[];
  newParts: DiffPart[];
} {
  if (oldText === newText) {
    return {
      oldParts: oldText ? [{ text: oldText, changed: false }] : [],
      newParts: newText ? [{ text: newText, changed: false }] : [],
    };
  }

  const ops = diffLines(oldText, newText);
  const oldParts: DiffPart[] = [];
  const newParts: DiffPart[] = [];
  let opIndex = 0;

  while (opIndex < ops.length) {
    const op = ops[opIndex];

    if (op.type === 'equal') {
      appendWithNewline(oldParts, op.oldLine, false);
      appendWithNewline(newParts, op.newLine, false);
      opIndex += 1;
      continue;
    }

    if (op.type === 'remove' && ops[opIndex + 1]?.type === 'add') {
      const next = ops[opIndex + 1] as { type: 'add'; newLine: string };
      const lineDiff = diffTokens(tokenizeWords(op.oldLine), tokenizeWords(next.newLine));

      if (oldParts.length > 0) {
        oldParts.push({ text: '\n', changed: false });
        newParts.push({ text: '\n', changed: false });
      }

      oldParts.push(...lineDiff.oldParts);
      newParts.push(...lineDiff.newParts);
      opIndex += 2;
      continue;
    }

    if (op.type === 'remove') {
      appendWithNewline(oldParts, op.oldLine, true);
    } else if (op.type === 'add') {
      appendWithNewline(newParts, op.newLine, true);
    }

    opIndex += 1;
  }

  return {
    oldParts: mergeParts(oldParts),
    newParts: mergeParts(newParts),
  };
}
