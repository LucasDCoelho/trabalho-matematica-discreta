import { describe, it, expect } from 'vitest';
import { LogicEngine } from './LogicEngine';

describe('LogicEngine - Provador Watson', () => {

  describe('Etapa I & II: Validação de FBF', () => {
    it('deve aceitar fórmulas bem formuladas simples', () => {
      expect(LogicEngine.isWFF("A ^ B").valid).toBe(true);
      expect(LogicEngine.isWFF("(A -> B) v C").valid).toBe(true);
    });

    it('deve rejeitar símbolos inválidos (Etapa I)', () => {
      const result = LogicEngine.isWFF("A @ B");
      expect(result.valid).toBe(false);

      if (result.valid) {
        throw new Error('Resultado inesperado: fórmula deveria ser inválida');
      }

      expect(result.error).toContain("Símbolo inválido");
    });

    it('deve rejeitar fórmulas mal formuladas (Etapa II)', () => {
      expect(LogicEngine.isWFF("A ^^ B").valid).toBe(false);
      expect(LogicEngine.isWFF("A B").valid).toBe(false);
      expect(LogicEngine.isWFF("((A -> B)").valid).toBe(false);
      expect(LogicEngine.isWFF("-> A").valid).toBe(false);
      expect(LogicEngine.isWFF("A ->").valid).toBe(false);
      expect(LogicEngine.isWFF("~").valid).toBe(false);
      expect(LogicEngine.isWFF("(A)B").valid).toBe(false);
    });

    it('deve lançar erro ao tentar resolver fórmula inválida', () => {
      expect(() => LogicEngine.solve("A ->")).toThrow();
    });
  });

  describe('Etapa III: Tautologias e Provas', () => {
    it('deve identificar o Princípio do Terceiro Excluído (A v ~A) como Tautologia', () => {
      const result = LogicEngine.solve("A v ~A");
      expect(result.classificacao).toBe("Tautologia");
    });

    it('deve identificar uma contradição clara (A ^ ~A)', () => {
      const result = LogicEngine.solve("A ^ ~A");
      expect(result.classificacao).toBe("Contradição");
    });

    it('deve resolver Modus Ponens: ((P -> Q) ^ P) -> Q', () => {
      const result = LogicEngine.solve("((P -> Q) ^ P) -> Q");
      expect(result.classificacao).toBe("Tautologia");
    });

    it('deve classificar A ^ B como Contingência', () => {
      const result = LogicEngine.solve("A ^ B");
      expect(result.classificacao).toBe("Contingência");
    });
  });
});