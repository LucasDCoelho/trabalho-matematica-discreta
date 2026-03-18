export const TokenType = {
  ATOM: 'ATOM',
  NOT: 'NOT',
  AND: 'AND',
  OR: 'OR',
  IF: 'IF',
  IFF: 'IFF',
  XOR: 'XOR',
  LPAREN: 'LPAREN',
  RPAREN: 'RPAREN'
} as const;

export type TokenType = typeof TokenType[keyof typeof TokenType];

export interface Token {
  type: TokenType;
  value: string;
}

export interface WFFValidationSuccess {
  valid: true;
  tokens: Token[];
}

export interface WFFValidationFailure {
  valid: false;
  error: string;
}

export type WFFValidationResult = WFFValidationSuccess | WFFValidationFailure;

export interface SolveRow extends Record<string, boolean> {
  RESULTADO: boolean;
}

export interface SolveResult {
  atoms: string[];
  rows: SolveRow[];
  classificacao: 'Tautologia' | 'Contradição' | 'Contingência';
}

export class LogicEngine {
  private static readonly BINARY_TYPES: TokenType[] = [
    TokenType.AND,
    TokenType.OR,
    TokenType.IF,
    TokenType.IFF,
    TokenType.XOR,
  ];

  private static readonly PRECEDENCIA: Record<string, number> = {
    [TokenType.NOT]: 4,
    [TokenType.AND]: 3,
    [TokenType.OR]: 2,
    [TokenType.XOR]: 2,
    [TokenType.IF]: 1,
    [TokenType.IFF]: 1,
  };

  private static readonly SYMBOLS: Record<string, TokenType> = {
    '~': TokenType.NOT,
    '^': TokenType.AND,
    'v': TokenType.OR,
    '->': TokenType.IF,
    '<->': TokenType.IFF,
    'xor': TokenType.XOR,
    '(': TokenType.LPAREN,
    ')': TokenType.RPAREN,
  };

  /** ETAPA I: ANALISADOR LÉXICO */
  private static tokenize(input: string): Token[] {
    const tokens: Token[] = [];
    let i = 0;
    while (i < input.length) {
      const char = input[i];
      if (/\s/.test(char)) { i++; continue; }
      
      const nextThree = input.slice(i, i + 3);
      const nextTwo = input.slice(i, i + 2);

      if (nextThree === '<->') { tokens.push({ type: TokenType.IFF, value: '<->' }); i += 3; }
      else if (nextThree === 'xor') { tokens.push({ type: TokenType.XOR, value: 'xor' }); i += 3; }
      else if (nextTwo === '->') { tokens.push({ type: TokenType.IF, value: '->' }); i += 2; }
      else if (this.SYMBOLS[char]) { tokens.push({ type: this.SYMBOLS[char], value: char }); i++; }
      else if (/[A-Z]/.test(char)) { tokens.push({ type: TokenType.ATOM, value: char }); i++; }
      else throw new Error(`Símbolo inválido: ${char}`);
    }
    return tokens;
  }

  /** ETAPA II: ANALISADOR SINTÁTICO (WFF) */
  public static isWFF(input: string): WFFValidationResult {
  try {
    const tokens = this.tokenize(input);
    let balance = 0;
    if (tokens.length === 0) throw new Error("Fórmula vazia");

    for (let i = 0; i < tokens.length; i++) {
      const cur = tokens[i];
      const next = tokens[i + 1];

      if (cur.type === TokenType.LPAREN) balance++;
      if (cur.type === TokenType.RPAREN) balance--;
      if (balance < 0) throw new Error("Parênteses fechado sem abrir");

      if (i === 0 && (this.BINARY_TYPES.includes(cur.type) || cur.type === TokenType.RPAREN)) {
        throw new Error("Fórmula não pode iniciar com conectivo binário ou ')' ");
      }

      if (i === tokens.length - 1 && (this.BINARY_TYPES.includes(cur.type) || cur.type === TokenType.NOT || cur.type === TokenType.LPAREN)) {
        throw new Error("Fórmula termina de forma incompleta");
      }

      if (next) {
        if (this.BINARY_TYPES.includes(cur.type) && this.BINARY_TYPES.includes(next.type)) {
          throw new Error("Conectivos binários consecutivos");
        }

        if (this.BINARY_TYPES.includes(cur.type) && next.type === TokenType.RPAREN) {
          throw new Error("Conectivo binário sem operando à direita");
        }

        if (cur.type === TokenType.LPAREN && (this.BINARY_TYPES.includes(next.type) || next.type === TokenType.RPAREN)) {
          throw new Error("Conteúdo inválido após '('");
        }

        if (cur.type === TokenType.ATOM && (next.type === TokenType.ATOM || next.type === TokenType.LPAREN)) {
          throw new Error("Erro de adjacência: Proposição atômica mal posicionada");
        }

        if (cur.type === TokenType.ATOM && next.type === TokenType.NOT) {
          throw new Error("Negação após átomo sem conectivo");
        }

        if (cur.type === TokenType.NOT && (this.BINARY_TYPES.includes(next.type) || next.type === TokenType.RPAREN)) {
          throw new Error("Negação sem operando válido");
        }

        if (cur.type === TokenType.RPAREN && (next.type === TokenType.ATOM || next.type === TokenType.NOT || next.type === TokenType.LPAREN)) {
          throw new Error("Falta conectivo entre ')' e próximo termo");
        }
      }
    }
    
    if (balance !== 0) throw new Error("Parênteses não balanceados");
    return { valid: true, tokens };
  } catch (e: unknown) {
    if (e instanceof Error) {
      return { valid: false, error: e.message };
    }

    return { valid: false, error: "Erro desconhecido de validação" };
  }
}

  /** CONVERSÃO PARA RPN (ALGORITMO SHUNTING-YARD) */
  private static toRPN(tokens: Token[]): Token[] {
    const output: Token[] = [];
    const stack: Token[] = [];

    tokens.forEach(token => {
      if (token.type === TokenType.ATOM) {
        output.push(token);
      } else if (token.type === TokenType.LPAREN) {
        stack.push(token);
      } else if (token.type === TokenType.RPAREN) {
        while (stack.length && stack[stack.length - 1].type !== TokenType.LPAREN) {
          output.push(stack.pop()!);
        }
        stack.pop();
      } else {
        while (
          stack.length &&
          stack[stack.length - 1].type !== TokenType.LPAREN &&
          this.PRECEDENCIA[stack[stack.length - 1].type] >= this.PRECEDENCIA[token.type]
        ) {
          output.push(stack.pop()!);
        }
        stack.push(token);
      }
    });

    while (stack.length) output.push(stack.pop()!);
    return output;
  }

  /** ETAPA III: PROVADOR (AVALIAÇÃO VIA PILHA) */
  public static solve(formula: string): SolveResult {
    const check = this.isWFF(formula);
    if (!check.valid) {
      throw new Error(check.error);
    }

    const rpn = this.toRPN(check.tokens);
    const atoms = Array.from(new Set(check.tokens.filter(t => t.type === TokenType.ATOM).map(t => t.value))).sort();
    
    const rows: SolveRow[] = [];
    const totalRows = Math.pow(2, atoms.length);

    for (let i = 0; i < totalRows; i++) {
      const values: Record<string, boolean> = {};
      atoms.forEach((atom, idx) => {
        values[atom] = !!(i & (1 << (atoms.length - 1 - idx)));
      });

      const result = this.evaluateRPN(rpn, values);
      rows.push({ ...values, RESULTADO: result });
    }

    const results = rows.map(r => r.RESULTADO);
    const classificacao = results.every(r => r) ? "Tautologia" : results.every(r => !r) ? "Contradição" : "Contingência";

    return { atoms, rows, classificacao };
  }

  private static evaluateRPN(rpn: Token[], values: Record<string, boolean>): boolean {
    const stack: boolean[] = [];

    rpn.forEach(token => {
      if (token.type === TokenType.ATOM) {
        stack.push(values[token.value]);
      } else if (token.type === TokenType.NOT) {
        if (stack.length < 1) {
          throw new Error("Fórmula inválida: negação sem operando");
        }
        const a = stack.pop()!;
        stack.push(!a);
      } else {
        if (stack.length < 2) {
          throw new Error("Fórmula inválida: conectivo binário sem operandos suficientes");
        }
        const b = stack.pop()!;
        const a = stack.pop()!;
        switch (token.type) {
          case TokenType.AND: stack.push(a && b); break;
          case TokenType.OR:  stack.push(a || b); break;
          case TokenType.XOR: stack.push(a !== b); break;
          case TokenType.IF:  stack.push(!a || b); break;
          case TokenType.IFF: stack.push(a === b); break;
        }
      }
    });

    if (stack.length !== 1) {
      throw new Error("Fórmula inválida: estrutura sintática inconsistente");
    }

    return stack[0];
  }
}