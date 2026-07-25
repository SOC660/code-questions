import React, { useState, useMemo, useEffect } from 'react';
import { usePersonData } from './hooks/usePersonData';
import { buildTree, filterTreeByTags, getSuperiorChain } from './utils/tree';
import { Person } from './types';
import OrgChart from './components/OrgChart';
import ChainPanel from './components/ChainPanel';

type SidebarTab = 'org' | 'list' | 'tags';

/** Material Symbols icon component */
const Icon: React.FC<{ name: string; size?: number; filled?: boolean; style?: React.CSSProperties }> = ({ name, size = 24, filled = false, style }) => (
  <span className="material-symbols-outlined" style={{ fontSize: size, fontVariationSettings: `'FILL' ${filled ? 1 : 0}`, ...style }}>
    {name}
  </span>
);

function App() {
  const { persons, loading, error } = usePersonData();
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<SidebarTab>('org');
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    persons.forEach(p => p.tags.forEach(t => set.add(t)));
    return Array.from(set).sort();
  }, [persons]);

  const treeData = useMemo(() => {
    const tree = buildTree(persons);
    return filterTreeByTags(tree, selectedTags);
  }, [persons, selectedTags]);

  const selectedPerson: Person | null = useMemo(() => {
    if (!selectedId) return null;
    return persons.find(p => p.id === selectedId) || null;
  }, [persons, selectedId]);

  const chain: Person[] = useMemo(() => {
    if (!selectedId) return [];
    return getSuperiorChain(persons, selectedId);
  }, [persons, selectedId]);

  if (loading) {
    return (
      <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 15, gap: 8 }}>
        <Icon name="hourglass_empty" size={20} />
        正在加载人员数据...
      </div>
    );
  }
  if (error) {
    return (
      <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444', fontSize: 15, gap: 8 }}>
        <Icon name="error" size={20} />
        数据加载失败: {error}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', height: '100%', width: '100%' }}>
      {/*  Left sidebar  */}
      <div style={sidebarStyle}>
        <div style={brandStyle}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--accent-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="hub" size={20} style={{ color: '#fff' }} />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
          <SidebarBtn icon="account_tree" label="架构" active={activeTab === 'org'} onClick={() => setActiveTab('org')} />
          <SidebarBtn icon="list" label="列表" active={activeTab === 'list'} onClick={() => setActiveTab('list')} />
          <SidebarBtn icon="label" label="标签" active={activeTab === 'tags'} onClick={() => setActiveTab('tags')} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <SidebarBtn
            icon={isDark ? 'light_mode' : 'dark_mode'}
            label={isDark ? '亮色' : '暗色'}
            active={false}
            onClick={() => setIsDark(!isDark)}
          />
        </div>
      </div>

      {/*  Center  */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <div style={topBarStyle}>
          <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>
            人员管理系统  {activeTab === 'org' ? '组织架构' : activeTab === 'list' ? '人员列表' : '标签管理'}
          </span>
          <div style={{ flex: 1 }} />
          {activeTab === 'org' && (
            <>
              <select style={selectStyle}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val && !selectedTags.includes(val)) setSelectedTags([...selectedTags, val]);
                  e.target.value = '';
                }}>
                <option value="">筛选标签...</option>
                {allTags.map(tag => <option key={tag} value={tag}>{tag}</option>)}
              </select>
              {selectedTags.length > 0 && (
                <button onClick={() => setSelectedTags([])} style={clearBtnStyle}>
                  <Icon name="close" size={14} /> 清除筛选
                </button>
              )}
            </>
          )}
        </div>

        {activeTab === 'org' && selectedTags.length > 0 && (
          <div style={chipBarStyle}>
            {selectedTags.map(tag => (
              <span key={tag} style={chipStyle}>
                {tag}
                <button onClick={() => setSelectedTags(selectedTags.filter(t => t !== tag))}
                  style={{ marginLeft: 4, background: 'none', border: 'none', color: 'var(--accent-blue)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                  <Icon name="close" size={14} />
                </button>
              </span>
            ))}
          </div>
        )}

        <div style={{ flex: 1, background: 'var(--bg-primary)', position: 'relative', overflow: 'hidden' }}>
          {activeTab === 'org' && (
            treeData.length > 0
              ? <OrgChart treeData={treeData} selectedId={selectedId} onSelect={setSelectedId} />
              : <EmptyHint icon="search_off" text="没有匹配的人员数据" />
          )}
          {activeTab === 'list' && (
            <PersonList persons={persons} selectedId={selectedId} onSelect={setSelectedId} />
          )}
          {activeTab === 'tags' && (
            <TagManager allTags={allTags} persons={persons} selectedTags={selectedTags} onToggleTag={(tag) => {
              setSelectedTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
            }} />
          )}
        </div>
      </div>

      {/*  Right  */}
      <div style={{ width: 340, flexShrink: 0 }}>
        <ChainPanel selectedPerson={selectedPerson} chain={chain} persons={persons} />
      </div>
    </div>
  );
}

//  Sidebar button 
const SidebarBtn: React.FC<{ icon: string; label: string; active: boolean; onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <div onClick={onClick} title={label} style={{
    width: 44, height: 44, borderRadius: 10,
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1,
    cursor: 'pointer', fontSize: 9,
    background: active ? 'var(--bg-tertiary)' : 'transparent',
    color: active ? 'var(--accent-blue)' : 'var(--text-muted)',
    transition: 'all 0.15s',
  }}
    onMouseEnter={e => { if (!active) { e.currentTarget.style.background = 'var(--hover-bg)'; e.currentTarget.style.color = 'var(--text-secondary)'; } }}
    onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-muted)'; } }}
  >
    <Icon name={icon} size={20} filled={active} />
    <span>{label}</span>
  </div>
);

//  Empty hint 
const EmptyHint: React.FC<{ icon: string; text: string }> = ({ icon, text }) => (
  <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', gap: 8 }}>
    <Icon name={icon} size={40} />
    <span style={{ fontSize: 14 }}>{text}</span>
  </div>
);

//  Person list table 
const PersonList: React.FC<{ persons: Person[]; selectedId: string | null; onSelect: (id: string) => void }> = ({ persons, selectedId, onSelect }) => (
  <div style={{ padding: 16, overflowY: 'auto', height: '100%' }}>
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
      <thead>
        <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)' }}>
          <th style={thStyle}>姓名</th>
          <th style={thStyle}>职位</th>
          <th style={thStyle}>标签</th>
          <th style={thStyle}>上级</th>
        </tr>
      </thead>
      <tbody>
        {persons.map(p => {
          const superior = persons.find(x => x.id === p.superiorId);
          return (
            <tr key={p.id} onClick={() => onSelect(p.id)} style={{
              cursor: 'pointer',
              background: selectedId === p.id ? 'rgba(59,130,246,0.1)' : 'transparent',
              borderBottom: '1px solid var(--border-color)',
              transition: 'background 0.15s',
            }}
              onMouseEnter={e => { if (selectedId !== p.id) e.currentTarget.style.background = 'var(--hover-bg)'; }}
              onMouseLeave={e => { if (selectedId !== p.id) e.currentTarget.style.background = 'transparent'; }}
            >
              <td style={tdStyle}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={miniAvatar}>{p.name.charAt(0)}</div>
                  {p.name}
                </div>
              </td>
              <td style={tdStyle}>{p.title || '-'}</td>
              <td style={tdStyle}>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {p.tags.map(t => <span key={t} style={miniTag}>{t}</span>)}
                </div>
              </td>
              <td style={tdStyle}>{superior ? superior.name : '-'}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);

//  Tag manager 
const TagManager: React.FC<{ allTags: string[]; persons: Person[]; selectedTags: string[]; onToggleTag: (tag: string) => void }> = ({ allTags, persons, selectedTags, onToggleTag }) => (
  <div style={{ padding: 20, overflowY: 'auto', height: '100%' }}>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
      {allTags.map(tag => {
        const count = persons.filter(p => p.tags.includes(tag)).length;
        const isActive = selectedTags.includes(tag);
        return (
          <div key={tag} onClick={() => onToggleTag(tag)} style={{
            padding: '14px 16px', borderRadius: 10, cursor: 'pointer',
            background: isActive ? 'rgba(59,130,246,0.12)' : 'var(--bg-secondary)',
            border: `1px solid ${isActive ? 'var(--accent-blue)' : 'var(--border-color)'}`,
            transition: 'all 0.15s', display: 'flex', alignItems: 'center', gap: 12,
          }}
            onMouseEnter={e => { if (!isActive) e.currentTarget.style.borderColor = 'var(--text-muted)'; }}
            onMouseLeave={e => { if (!isActive) e.currentTarget.style.borderColor = 'var(--border-color)'; }}
          >
            <Icon name="label" size={20} filled={isActive} style={{ color: isActive ? 'var(--accent-blue)' : 'var(--text-muted)' }} />
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: isActive ? 'var(--accent-blue)' : 'var(--text-primary)' }}>{tag}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{count} 人</div>
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

//  Styles 
const sidebarStyle: React.CSSProperties = {
  width: 60, flexShrink: 0,
  background: 'var(--bg-secondary)',
  borderRight: '1px solid var(--border-color)',
  display: 'flex', flexDirection: 'column', alignItems: 'center',
  paddingTop: 12, paddingBottom: 12, gap: 4,
};
const brandStyle: React.CSSProperties = {
  marginBottom: 8, paddingBottom: 12,
  borderBottom: '1px solid var(--border-color)',
  width: '100%', display: 'flex', justifyContent: 'center',
};
const topBarStyle: React.CSSProperties = {
  height: 48, flexShrink: 0,
  background: 'var(--bg-secondary)',
  borderBottom: '1px solid var(--border-color)',
  display: 'flex', alignItems: 'center',
  padding: '0 16px', gap: 12,
};
const chipBarStyle: React.CSSProperties = {
  padding: '8px 16px', display: 'flex', gap: 6, flexWrap: 'wrap',
  background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)',
};
const selectStyle: React.CSSProperties = {
  background: 'var(--bg-tertiary)', color: 'var(--text-primary)',
  border: '1px solid var(--border-color)', borderRadius: 6,
  padding: '5px 10px', fontSize: 12, outline: 'none',
};
const clearBtnStyle: React.CSSProperties = {
  background: 'none', border: '1px solid var(--border-color)',
  borderRadius: 6, padding: '4px 10px', fontSize: 12,
  color: 'var(--text-secondary)', cursor: 'pointer',
  display: 'flex', alignItems: 'center', gap: 4,
};
const chipStyle: React.CSSProperties = {
  padding: '3px 8px 3px 10px', borderRadius: 4,
  background: 'rgba(59,130,246,0.15)',
  color: 'var(--accent-blue)', fontSize: 12,
  display: 'inline-flex', alignItems: 'center',
};
const thStyle: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 600, fontSize: 12 };
const tdStyle: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)' };
const miniAvatar: React.CSSProperties = {
  width: 26, height: 26, borderRadius: '50%', flexShrink: 0,
  background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontSize: 11, fontWeight: 600, color: 'var(--text-primary)',
};
const miniTag: React.CSSProperties = {
  padding: '1px 6px', borderRadius: 3, fontSize: 10,
  background: 'rgba(59,130,246,0.1)', color: 'var(--accent-blue)',
};

export default App;

