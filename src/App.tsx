// src/App.tsx
import { useState } from 'react';
import { LogicEngine, type SolveResult, type SolveRow } from './core/LogicEngine';
import './App.css';

function App() {
  const [formula, setFormula] = useState("A -> B");
  const [result, setResult] = useState<SolveResult | null>(null);
  const [error, setError] = useState("");

  const handleAnalisar = () => {
    const normalizedFormula = formula.trim();
    if (!normalizedFormula) {
      setError("Digite uma fórmula lógica antes de analisar.");
      setResult(null);
      return;
    }

    try {
      setError("");
      const data = LogicEngine.solve(normalizedFormula);
      setResult(data);
    } catch (e: unknown) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError("Não foi possível analisar a fórmula.");
      }
      setResult(null);
    }
  };

  return (
    <div className="container">
      <h1>Watson Formula Prover</h1>
      <div className="input-group">
        <input 
          type="text" 
          value={formula} 
          onChange={(e) => setFormula(e.target.value)}
          placeholder="Ex: (A ^ B) -> C"
        />
        <button onClick={handleAnalisar}>Analisar Fórmula</button>
      </div>

      {error && <div className="error-box" role="alert">{error}</div>}

      {result && (
        <div className="results">
          <h2>Classificação: <strong>{result.classificacao}</strong></h2>
          <table>
            <thead>
              <tr>
                {result.atoms.map((a: string) => <th key={a}>{a}</th>)}
                <th className="res-header">Resultado</th>
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row: SolveRow, i: number) => (
                <tr key={i}>
                  {result.atoms.map((a: string) => (
                    <td key={a}>{row[a] ? 'V' : 'F'}</td>
                  ))}
                  <td className={row.RESULTADO ? 'true-val' : 'false-val'}>
                    {row.RESULTADO ? '1' : '0'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default App;