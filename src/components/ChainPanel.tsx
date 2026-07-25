import React from 'react';
import { Person } from '../types';

interface ChainPanelProps {
  selectedPerson: Person | null;
  chain: Person[];
  persons: Person[];
}

const Icon: React.FC<{ name: string; size?: number; filled?: boolean; style?: React.CSSProperties }> = ({ name, size = 20, filled = false, style }) => (
  <span className="material-symbols-outlined" style={{ fontSize: size, fontVariationSettings: `'FILL' ${filled ? 1 : 0}`, ...style }}>{name}</span>
);

const ChainPanel: React.FC<ChainPanelProps> = ({ selectedPerson, chain, persons }) => {
  const directReports = selectedPerson ? persons.filter(p => p.superiorId === selectedPerson.id) : [];

  if (!selectedPerson) {
    return (
      <div style={panelS}>
        <div style={headerS}><span style={{ fontSize: 15, fontWeight: 600 }}>上报链条</span></div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', gap: 8 }}>
          <Icon name="account_tree" size={40} />
          <span style={{ fontSize: 13 }}>点击左侧节点查看详情</span>
        </div>
      </div>
    );
  }

  return (
    <div style={panelS}>
      <div style={headerS}><span style={{ fontSize: 15, fontWeight: 600 }}>上报链条</span></div>

      <div style={cardS}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={avatarS}>{selectedPerson.name.charAt(0)}</div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>{selectedPerson.name}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
              <Icon name="work" size={14} style={{ color: 'var(--text-muted)' }} />
              {selectedPerson.title || '未设置职位'}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
          {selectedPerson.tags.map(tag => (
            <span key={tag} style={tagS}>
              <Icon name="label" size={12} /> {tag}
            </span>
          ))}
        </div>
      </div>

      <div style={{ padding: '16px 16px 8px', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
        <Icon name="route" size={16} /> 汇报路径
      </div>
      <div style={{ padding: '0 16px', flex: 1, overflowY: 'auto' }}>
        {chain.map((person, index) => {
          const sel = person.id === selectedPerson.id;
          const last = index === chain.length - 1;
          return (
            <div key={person.id} style={{ display: 'flex', flexDirection: 'column', position: 'relative' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 8,
                background: sel ? 'rgba(59,130,246,0.15)' : 'transparent',
                border: sel ? '1px solid var(--accent-blue)' : '1px solid transparent',
              }}>
                <div style={{ width: 2, height: 20, position: 'absolute', left: 29, top: -10, background: index > 0 ? 'var(--border-color)' : 'transparent' }} />
                <div style={{
                  ...avatarSmallS,
                  background: sel ? 'var(--accent-blue)' : 'var(--bg-tertiary)',
                  border: `1px solid ${sel ? 'var(--accent-blue)' : 'var(--border-color)'}`,
                  color: sel ? '#fff' : 'var(--text-primary)',
                }}>
                  {person.name.charAt(0)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: sel ? 600 : 400, color: sel ? 'var(--text-primary)' : 'var(--text-secondary)' }}>{person.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{person.title || ''}</div>
                </div>
                {sel && (
                  <span style={{ fontSize: 10, color: 'var(--accent-cyan)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Icon name="radio_button_checked" size={12} /> 当前
                  </span>
                )}
              </div>
              {!last && <div style={{ width: 2, height: 12, marginLeft: 28, background: 'var(--border-color)' }} />}
            </div>
          );
        })}
      </div>

      {directReports.length > 0 && (
        <>
          <div style={{ padding: '12px 16px 8px', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', borderTop: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Icon name="group" size={16} /> 直接下属 ({directReports.length})
          </div>
          <div style={{ padding: '0 16px 16px' }}>
            {directReports.map(r => (
              <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 6, marginBottom: 4 }}>
                <div style={{ ...avatarSmallS, background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)' }}>{r.name.charAt(0)}</div>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--text-primary)' }}>{r.name}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{r.title || ''}</div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

const panelS: React.CSSProperties = { width: '100%', height: '100%', background: 'var(--bg-secondary)', borderLeft: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column' };
const headerS: React.CSSProperties = { padding: '16px', borderBottom: '1px solid var(--border-color)', color: 'var(--text-primary)' };
const cardS: React.CSSProperties = { margin: 16, padding: 16, background: 'var(--bg-card)', borderRadius: 10, border: '1px solid var(--border-color)' };
const avatarS: React.CSSProperties = { width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-cyan))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 18 };
const avatarSmallS: React.CSSProperties = { width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: 11, flexShrink: 0 };
const tagS: React.CSSProperties = { padding: '2px 8px', borderRadius: 4, background: 'rgba(59,130,246,0.15)', color: 'var(--accent-blue)', fontSize: 10, display: 'inline-flex', alignItems: 'center', gap: 3 };

export default ChainPanel;

