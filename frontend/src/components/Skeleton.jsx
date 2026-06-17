// Placeholder de carregamento (efeito shimmer em .skeleton no styles.css).
// Usado no lugar de "Carregando…" para nunca deixar a tela em branco.
export function Skeleton({ largura = '100%', altura = 16, radius = 8, style }) {
  return (
    <span
      className="skeleton"
      style={{ width: largura, height: altura, borderRadius: radius, ...style }}
    />
  );
}

// Grade de cards-fantasma, no mesmo formato do .grid-cards (Home/listagens).
export function SkeletonGridCards({ quantidade = 6 }) {
  return (
    <div className="grid-cards">
      {Array.from({ length: quantidade }).map((_, i) => (
        <div key={i} className="card">
          <Skeleton largura="60%" altura={18} />
          <Skeleton largura={90} altura={20} radius={999} style={{ margin: '10px 0' }} />
          <Skeleton largura="85%" altura={13} />
        </div>
      ))}
    </div>
  );
}

// Faixa de KPIs-fantasma, no mesmo formato do .kpis (Dashboard/detalhes).
export function SkeletonKpis({ quantidade = 4 }) {
  return (
    <div className="kpis">
      {Array.from({ length: quantidade }).map((_, i) => (
        <div key={i} className="kpi">
          <Skeleton largura="50%" altura={12} />
          <Skeleton largura="70%" altura={26} style={{ marginTop: 8 }} />
        </div>
      ))}
    </div>
  );
}

// Tabela-fantasma genérica.
export function SkeletonTabela({ linhas = 5, colunas = 4 }) {
  return (
    <div className="painel" style={{ padding: 0, overflow: 'hidden' }}>
      {Array.from({ length: linhas }).map((_, l) => (
        <div
          key={l}
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${colunas}, 1fr)`,
            gap: 12,
            padding: '12px 14px',
            borderTop: l ? '1px solid var(--borda)' : 'none',
          }}
        >
          {Array.from({ length: colunas }).map((__, c) => (
            <Skeleton key={c} largura={c === 0 ? '80%' : '55%'} altura={14} />
          ))}
        </div>
      ))}
    </div>
  );
}
