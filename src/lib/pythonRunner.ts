// Safe beginner-friendly Python subset interpreter for browser lessons

export interface PythonRunResult {
  output: string[];
  error: string | null;
}

type PyVal = number | string | boolean | null | PyVal[];

interface PyFunc {
  params: string[];
  body: ParsedLine[];
}

interface ParsedLine {
  lineNum: number;
  indent: number;
  code: string;
}

function stripComment(line: string): string {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (ch === '#' && !inSingle && !inDouble) {
      return line.slice(0, i);
    }
  }
  return line;
}

function splitTopLevel(expr: string, delimiter: string): string[] {
  const parts: string[] = [];
  let current = '';
  let depthParen = 0;
  let depthBracket = 0;
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (!inSingle && !inDouble) {
      if (ch === '(') depthParen++;
      else if (ch === ')') depthParen--;
      else if (ch === '[') depthBracket++;
      else if (ch === ']') depthBracket--;
    }

    if (
      !inSingle &&
      !inDouble &&
      depthParen === 0 &&
      depthBracket === 0 &&
      expr.slice(i, i + delimiter.length) === delimiter
    ) {
      parts.push(current.trim());
      current = '';
      i += delimiter.length - 1;
    } else {
      current += ch;
    }
  }
  if (current.trim().length > 0 || parts.length > 0) {
    parts.push(current.trim());
  }
  return parts;
}

function formatPyVal(val: PyVal): string {
  if (val === null) return 'None';
  if (typeof val === 'boolean') return val ? 'True' : 'False';
  if (Array.isArray(val)) {
    return (
      '[' +
      val
        .map((v) => (typeof v === 'string' ? `'${v}'` : formatPyVal(v)))
        .join(', ') +
      ']'
    );
  }
  return String(val);
}

function isTruthy(val: PyVal): boolean {
  if (val === null || val === false || val === 0 || val === '') return false;
  if (Array.isArray(val)) return val.length > 0;
  return true;
}

export function runBeginnerPython(source: string): PythonRunResult {
  const output: string[] = [];
  const rawLines = source.replace(/\r\n/g, '\n').split('\n');
  const lines: ParsedLine[] = [];

  for (let i = 0; i < rawLines.length; i++) {
    const cleaned = stripComment(rawLines[i]).replace(/\t/g, '    ');
    if (cleaned.trim().length === 0) continue;
    const indent = cleaned.length - cleaned.trimStart().length;
    lines.push({
      lineNum: i + 1,
      indent,
      code: cleaned.trim(),
    });
  }

  const globals: Record<string, PyVal> = {};
  const functions: Record<string, PyFunc> = {};
  let steps = 0;
  const MAX_STEPS = 2500;

  function tick(lineNum: number) {
    steps++;
    if (steps > MAX_STEPS) {
      throw new Error(
        `Line ${lineNum}: Your loop ran too many times! Check your while or for condition so it stops.`
      );
    }
  }

  function evalExpr(raw: string, env: Record<string, PyVal>, lineNum: number): PyVal {
    const expr = raw.trim();
    if (!expr) return null;

    // Strip matching outer parentheses
    if (expr.startsWith('(') && expr.endsWith(')')) {
      let depth = 0;
      let wrapsWhole = true;
      let inS = false;
      let inD = false;
      for (let i = 0; i < expr.length - 1; i++) {
        const ch = expr[i];
        if (ch === "'" && !inD) inS = !inS;
        else if (ch === '"' && !inS) inD = !inD;
        else if (!inS && !inD) {
          if (ch === '(') depth++;
          else if (ch === ')') depth--;
          if (depth === 0) {
            wrapsWhole = false;
            break;
          }
        }
      }
      if (wrapsWhole) return evalExpr(expr.slice(1, -1), env, lineNum);
    }

    // Logical OR
    const orParts = splitKeywordTopLevel(expr, 'or');
    if (orParts.length > 1) {
      for (const p of orParts) {
        const v = evalExpr(p, env, lineNum);
        if (isTruthy(v)) return v;
      }
      return false;
    }

    // Logical AND
    const andParts = splitKeywordTopLevel(expr, 'and');
    if (andParts.length > 1) {
      let last: PyVal = true;
      for (const p of andParts) {
        last = evalExpr(p, env, lineNum);
        if (!isTruthy(last)) return false;
      }
      return last;
    }

    // Logical NOT
    if (expr.startsWith('not ')) {
      return !isTruthy(evalExpr(expr.slice(4), env, lineNum));
    }

    // Comparisons
    for (const op of ['==', '!=', '>=', '<=', '>', '<']) {
      const idx = findOperatorTopLevel(expr, op);
      if (idx !== -1) {
        const left = evalExpr(expr.slice(0, idx), env, lineNum);
        const right = evalExpr(expr.slice(idx + op.length), env, lineNum);
        switch (op) {
          case '==':
            return left === right;
          case '!=':
            return left !== right;
          case '>=':
            return Number(left) >= Number(right);
          case '<=':
            return Number(left) <= Number(right);
          case '>':
            return Number(left) > Number(right);
          case '<':
            return Number(left) < Number(right);
        }
      }
    }

    // Addition / Subtraction (right-to-left scan for lowest precedence)
    const addSub = findRightmostAddSub(expr);
    if (addSub) {
      const left = evalExpr(expr.slice(0, addSub.idx), env, lineNum);
      const right = evalExpr(expr.slice(addSub.idx + 1), env, lineNum);
      if (addSub.op === '+') {
        if (typeof left === 'string' || typeof right === 'string') {
          if (typeof left === 'string' && typeof right === 'string') {
            return left + right;
          }
          throw new Error(
            `Line ${lineNum}: You cannot add text and a number directly with +. Try using str(...) or a comma inside print().`
          );
        }
        return Number(left) + Number(right);
      }
      return Number(left) - Number(right);
    }

    // Multiplication / Division / Modulo
    const mulDiv = findRightmostMulDiv(expr);
    if (mulDiv) {
      const left = evalExpr(expr.slice(0, mulDiv.idx), env, lineNum);
      const right = evalExpr(expr.slice(mulDiv.idx + mulDiv.op.length), env, lineNum);
      if (mulDiv.op === '*') {
        if (typeof left === 'string' && typeof right === 'number') {
          return left.repeat(Math.max(0, Math.min(50, Math.floor(right))));
        }
        return Number(left) * Number(right);
      }
      if (mulDiv.op === '//') {
        if (Number(right) === 0) throw new Error(`Line ${lineNum}: Cannot divide by zero.`);
        return Math.floor(Number(left) / Number(right));
      }
      if (mulDiv.op === '/') {
        if (Number(right) === 0) throw new Error(`Line ${lineNum}: Cannot divide by zero.`);
        return Number(left) / Number(right);
      }
      if (mulDiv.op === '%') {
        if (Number(right) === 0) throw new Error(`Line ${lineNum}: Cannot divide by zero.`);
        return Number(left) % Number(right);
      }
    }

    // Power **
    const powIdx = findOperatorTopLevel(expr, '**');
    if (powIdx !== -1) {
      const left = Number(evalExpr(expr.slice(0, powIdx), env, lineNum));
      const right = Number(evalExpr(expr.slice(powIdx + 2), env, lineNum));
      return Math.pow(left, right);
    }

    // Unary minus
    if (expr.startsWith('-')) {
      return -Number(evalExpr(expr.slice(1), env, lineNum));
    }

    // f-string
    if (
      (expr.startsWith('f"') && expr.endsWith('"')) ||
      (expr.startsWith("f'") && expr.endsWith("'"))
    ) {
      const inner = expr.slice(2, -1);
      return inner.replace(/\{([^}]+)\}/g, (_m, code) =>
        formatPyVal(evalExpr(code, env, lineNum))
      );
    }

    // String literal
    if (
      (expr.startsWith('"') && expr.endsWith('"')) ||
      (expr.startsWith("'") && expr.endsWith("'"))
    ) {
      return expr.slice(1, -1);
    }

    // List literal
    if (expr.startsWith('[') && expr.endsWith(']')) {
      const inner = expr.slice(1, -1).trim();
      if (!inner) return [];
      return splitTopLevel(inner, ',').map((item) => evalExpr(item, env, lineNum));
    }

    // Literals
    if (expr === 'True') return true;
    if (expr === 'False') return false;
    if (expr === 'None') return null;
    if (/^\d+(\.\d+)?$/.test(expr)) return Number(expr);

    // Function call
    const callMatch = expr.match(/^([a-zA-Z_]\w*)\((.*)\)$/);
    if (callMatch) {
      const fnName = callMatch[1];
      const argsRaw = callMatch[2].trim();
      const args = argsRaw
        ? splitTopLevel(argsRaw, ',').map((a) => evalExpr(a, env, lineNum))
        : [];
      return callFunction(fnName, args, lineNum);
    }

    // List indexing like parts[0]
    const indexMatch = expr.match(/^([a-zA-Z_]\w*)\[(.+)\]$/);
    if (indexMatch) {
      const arr = env[indexMatch[1]] ?? globals[indexMatch[1]];
      const idx = Number(evalExpr(indexMatch[2], env, lineNum));
      if (Array.isArray(arr) || typeof arr === 'string') {
        const normalized = idx < 0 ? arr.length + idx : idx;
        if (normalized < 0 || normalized >= arr.length) {
          throw new Error(`Line ${lineNum}: Index ${idx} is out of range.`);
        }
        return arr[normalized] as PyVal;
      }
      throw new Error(`Line ${lineNum}: "${indexMatch[1]}" is not a list or string.`);
    }

    // Variable lookup
    if (/^[a-zA-Z_]\w*$/.test(expr)) {
      if (expr in env) return env[expr];
      if (expr in globals) return globals[expr];
      throw new Error(
        `Line ${lineNum}: Variable "${expr}" is not defined yet. Did you forget quotes around text or spell a variable name differently?`
      );
    }

    throw new Error(`Line ${lineNum}: I could not understand "${expr}". Check for missing quotes or parentheses.`);
  }

  function callFunction(fnName: string, args: PyVal[], lineNum: number): PyVal {
    if (fnName === 'print') {
      output.push(args.map((a) => formatPyVal(a)).join(' '));
      return null;
    }
    if (fnName === 'len') {
      const v = args[0];
      if (typeof v === 'string' || Array.isArray(v)) return v.length;
      throw new Error(`Line ${lineNum}: len() works on strings and lists.`);
    }
    if (fnName === 'str') return formatPyVal(args[0] ?? '');
    if (fnName === 'int') return Math.trunc(Number(args[0] ?? 0));
    if (fnName === 'float') return Number(args[0] ?? 0);
    if (fnName === 'abs') return Math.abs(Number(args[0] ?? 0));
    if (fnName === 'round') return Math.round(Number(args[0] ?? 0));
    if (fnName === 'min') {
      const vals = Array.isArray(args[0]) ? args[0] : args;
      return Math.min(...vals.map(Number));
    }
    if (fnName === 'max') {
      const vals = Array.isArray(args[0]) ? args[0] : args;
      return Math.max(...vals.map(Number));
    }
    if (fnName === 'sum') {
      const vals = Array.isArray(args[0]) ? args[0] : args;
      return vals.reduce<number>((acc, v) => acc + Number(v), 0);
    }
    if (fnName === 'range') {
      let start = 0;
      let stop = 0;
      let step = 1;
      if (args.length === 1) stop = Number(args[0]);
      else if (args.length === 2) {
        start = Number(args[0]);
        stop = Number(args[1]);
      } else if (args.length >= 3) {
        start = Number(args[0]);
        stop = Number(args[1]);
        step = Number(args[2]);
      }
      if (step === 0) throw new Error(`Line ${lineNum}: range() step cannot be 0.`);
      const res: number[] = [];
      for (
        let i = start;
        step > 0 ? i < stop : i > stop;
        i += step
      ) {
        res.push(i);
        if (res.length > 500) break;
      }
      return res;
    }

    const userFn = functions[fnName];
    if (userFn) {
      const localEnv: Record<string, PyVal> = {};
      userFn.params.forEach((p, idx) => {
        localEnv[p] = args[idx] ?? null;
      });
      const result = execBlock(userFn.body, localEnv);
      return result.returned ? result.value : null;
    }

    throw new Error(
      `Line ${lineNum}: Function "${fnName}()" does not exist. Check spelling or define it with def ${fnName}():`
    );
  }

  function collectBlock(
    blockLines: ParsedLine[],
    startIdx: number,
    parentIndent: number
  ): { body: ParsedLine[]; nextIdx: number } {
    const body: ParsedLine[] = [];
    let i = startIdx;
    while (i < blockLines.length && blockLines[i].indent > parentIndent) {
      body.push(blockLines[i]);
      i++;
    }
    return { body, nextIdx: i };
  }

  function execBlock(
    blockLines: ParsedLine[],
    env: Record<string, PyVal>
  ): { returned: boolean; value: PyVal } {
    let i = 0;
    while (i < blockLines.length) {
      const cur = blockLines[i];
      tick(cur.lineNum);
      const code = cur.code;

      // def function
      if (code.startsWith('def ')) {
        const match = code.match(/^def\s+([a-zA-Z_]\w*)\(([^)]*)\)\s*:$/);
        if (!match) {
          throw new Error(
            `Line ${cur.lineNum}: Check your def line—it should look like: def my_func(x):`
          );
        }
        const { body, nextIdx } = collectBlock(blockLines, i + 1, cur.indent);
        if (body.length === 0) {
          throw new Error(`Line ${cur.lineNum}: Please indent at least one line inside your function.`);
        }
        functions[match[1]] = {
          params: match[2]
            .split(',')
            .map((p) => p.trim())
            .filter(Boolean),
          body,
        };
        i = nextIdx;
        continue;
      }

      // return
      if (code === 'return' || code.startsWith('return ')) {
        const val = code === 'return' ? null : evalExpr(code.slice(7), env, cur.lineNum);
        return { returned: true, value: val };
      }

      // if / elif / else chain
      if (code.startsWith('if ')) {
        if (!code.endsWith(':')) {
          throw new Error(`Line ${cur.lineNum}: Missing colon ":" at the end of your if statement.`);
        }
        const branches: { cond: string | null; body: ParsedLine[]; lineNum: number }[] = [];
        const firstCond = code.slice(3, -1).trim();
        const firstBlock = collectBlock(blockLines, i + 1, cur.indent);
        branches.push({ cond: firstCond, body: firstBlock.body, lineNum: cur.lineNum });
        i = firstBlock.nextIdx;

        while (i < blockLines.length && blockLines[i].indent === cur.indent) {
          const nextCode = blockLines[i].code;
          if (nextCode.startsWith('elif ')) {
            if (!nextCode.endsWith(':')) {
              throw new Error(`Line ${blockLines[i].lineNum}: Missing colon ":" after elif.`);
            }
            const c = nextCode.slice(5, -1).trim();
            const b = collectBlock(blockLines, i + 1, cur.indent);
            branches.push({ cond: c, body: b.body, lineNum: blockLines[i].lineNum });
            i = b.nextIdx;
          } else if (nextCode === 'else:') {
            const b = collectBlock(blockLines, i + 1, cur.indent);
            branches.push({ cond: null, body: b.body, lineNum: blockLines[i].lineNum });
            i = b.nextIdx;
            break;
          } else {
            break;
          }
        }

        for (const branch of branches) {
          if (branch.cond === null || isTruthy(evalExpr(branch.cond, env, branch.lineNum))) {
            const res = execBlock(branch.body, env);
            if (res.returned) return res;
            break;
          }
        }
        continue;
      }

      // for loop
      if (code.startsWith('for ')) {
        const match = code.match(/^for\s+([a-zA-Z_]\w*)\s+in\s+(.+):$/);
        if (!match) {
          throw new Error(
            `Line ${cur.lineNum}: Check your for loop format—example: for i in range(5):`
          );
        }
        const varName = match[1];
        const iterable = evalExpr(match[2], env, cur.lineNum);
        const { body, nextIdx } = collectBlock(blockLines, i + 1, cur.indent);
        if (!Array.isArray(iterable)) {
          throw new Error(`Line ${cur.lineNum}: You can only loop through a range() or a list.`);
        }
        for (const item of iterable) {
          tick(cur.lineNum);
          env[varName] = item;
          const res = execBlock(body, env);
          if (res.returned) return res;
        }
        i = nextIdx;
        continue;
      }

      // while loop
      if (code.startsWith('while ')) {
        if (!code.endsWith(':')) {
          throw new Error(`Line ${cur.lineNum}: Missing colon ":" at the end of your while loop.`);
        }
        const cond = code.slice(6, -1).trim();
        const { body, nextIdx } = collectBlock(blockLines, i + 1, cur.indent);
        while (isTruthy(evalExpr(cond, env, cur.lineNum))) {
          tick(cur.lineNum);
          const res = execBlock(body, env);
          if (res.returned) return res;
        }
        i = nextIdx;
        continue;
      }

      // Augmented assignment (+=, -=)
      const augMatch = code.match(/^([a-zA-Z_]\w*)\s*(\+=|-=)\s*(.+)$/);
      if (augMatch) {
        const [, varName, op, rhs] = augMatch;
        const prev = Number(evalExpr(varName, env, cur.lineNum));
        const val = Number(evalExpr(rhs, env, cur.lineNum));
        env[varName] = op === '+=' ? prev + val : prev - val;
        i++;
        continue;
      }

      // Variable assignment
      const assignMatch = code.match(/^([a-zA-Z_]\w*)\s*=(?!=)\s*(.+)$/);
      if (assignMatch) {
        const [, varName, rhs] = assignMatch;
        env[varName] = evalExpr(rhs, env, cur.lineNum);
        i++;
        continue;
      }

      // Standalone expression (like print(...) or function call)
      evalExpr(code, env, cur.lineNum);
      i++;
    }
    return { returned: false, value: null };
  }

  try {
    execBlock(lines, globals);
    return { output, error: null };
  } catch (err) {
    return {
      output,
      error: err instanceof Error ? err.message : 'Something went wrong while running your Python code.',
    };
  }
}

function splitKeywordTopLevel(expr: string, kw: string): string[] {
  const regex = new RegExp(`\\b${kw}\\b`, 'g');
  const indices: number[] = [];
  let inS = false;
  let inD = false;
  let depth = 0;

  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (ch === "'" && !inD) inS = !inS;
    else if (ch === '"' && !inS) inD = !inD;
    else if (!inS && !inD) {
      if (ch === '(' || ch === '[') depth++;
      else if (ch === ')' || ch === ']') depth--;
    }
    if (!inS && !inD && depth === 0) {
      regex.lastIndex = i;
      const m = regex.exec(expr);
      if (m && m.index === i) {
        indices.push(i);
        i += kw.length - 1;
      }
    }
  }
  if (indices.length === 0) return [expr];
  const out: string[] = [];
  let prev = 0;
  for (const idx of indices) {
    out.push(expr.slice(prev, idx).trim());
    prev = idx + kw.length;
  }
  out.push(expr.slice(prev).trim());
  return out;
}

function findOperatorTopLevel(expr: string, op: string): number {
  let inS = false;
  let inD = false;
  let depth = 0;
  for (let i = 0; i <= expr.length - op.length; i++) {
    const ch = expr[i];
    if (ch === "'" && !inD) inS = !inS;
    else if (ch === '"' && !inS) inD = !inD;
    else if (!inS && !inD) {
      if (ch === '(' || ch === '[') depth++;
      else if (ch === ')' || ch === ']') depth--;
      else if (depth === 0 && expr.slice(i, i + op.length) === op) {
        // Avoid matching single = inside == or != or >= or <=
        if ((op === '>' || op === '<') && expr[i + 1] === '=') continue;
        return i;
      }
    }
  }
  return -1;
}

function findRightmostAddSub(expr: string): { idx: number; op: '+' | '-' } | null {
  let inS = false;
  let inD = false;
  let depth = 0;
  for (let i = expr.length - 1; i >= 0; i--) {
    const ch = expr[i];
    if (ch === "'" && !inD) inS = !inS;
    else if (ch === '"' && !inS) inD = !inD;
    else if (!inS && !inD) {
      if (ch === ')' || ch === ']') depth++;
      else if (ch === '(' || ch === '[') depth--;
      else if (depth === 0 && (ch === '+' || ch === '-')) {
        const before = expr.slice(0, i).trim();
        if (!before || /[+\-*/%(,=<>]$/.test(before)) continue;
        return { idx: i, op: ch };
      }
    }
  }
  return null;
}

function findRightmostMulDiv(
  expr: string
): { idx: number; op: '*' | '/' | '//' | '%' } | null {
  let inS = false;
  let inD = false;
  let depth = 0;
  for (let i = expr.length - 1; i >= 0; i--) {
    const ch = expr[i];
    if (ch === "'" && !inD) inS = !inS;
    else if (ch === '"' && !inS) inD = !inD;
    else if (!inS && !inD) {
      if (ch === ')' || ch === ']') depth++;
      else if (ch === '(' || ch === '[') depth--;
      else if (depth === 0) {
        if (ch === '/' && expr[i - 1] === '/') return { idx: i - 1, op: '//' };
        if (ch === '*' && expr[i - 1] === '*') {
          i--;
          continue;
        }
        if (ch === '*' || ch === '/' || ch === '%') {
          return { idx: i, op: ch };
        }
      }
    }
  }
  return null;
}
