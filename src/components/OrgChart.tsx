import React, { useRef, useState, useCallback, useEffect } from 'react';
import { TreeData } from '../types';
import { computeLayout } from '../utils/tree';

interface OrgChartProps {
  treeData: TreeData[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const Icon: React.FC<{ name: string; size?: number; style?: React.CSSProperties }> = ({ name, size = 20, style }) => (
  <span className="material-symbols-outlined" style={{ fontSize: size, ...style }}>{name}</span>
);

const OrgChart: React.FC<OrgChartProps> = ({ treeData, selectedId, onSelect }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const transformRef = useRef(transform);
  transformRef.current = transform;

  const { nodes, edges } = React.useMemo(() => computeLayout(treeData), [treeData]);

  useEffect(() => {
    if (nodes.length === 0 || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const minX = Math.min(...nodes.map(n => n.x - n.width / 2));
    const maxX = Math.max(...nodes.map(n => n.x + n.width / 2));
    const minY = Math.min(...nodes.map(n => n.y));
    const maxY = Math.max(...nodes.map(n => n.y + n.height));
    const cw = maxX - minX || 1;
    const ch = maxY - minY || 1;
    const scale = Math.min((rect.width - 60) / cw, (rect.height - 60) / ch, 1);
    setTransform({
      x: rect.width / 2 - ((minX + maxX) / 2) * scale,
      y: rect.height / 2 - ((minY + maxY) / 2) * scale,
      scale
    });
  }, [nodes]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const { x, y, scale } = transformRef.current;
    const rect = containerRef.current!.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const ns = Math.min(Math.max(scale * delta, 0.1), 3);
    setTransform({
      x: mx - (mx - x) * (ns / scale),
      y: my - (my - y) * (ns / scale),
      scale: ns
    });
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    dragStart.current = {
      x: e.clientX - transformRef.current.x,
      y: e.clientY - transformRef.current.y
    };
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging) return;
    setTransform(prev => ({
      ...prev,
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y
    }));
  }, [isDragging]);

  const handleMouseUp = useCallback(() => setIsDragging(false), []);

  const fitToScreen = useCallback(() => {
    if (nodes.length === 0 || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const minX = Math.min(...nodes.map(n => n.x - n.width / 2));
    const maxX = Math.max(...nodes.map(n => n.x + n.width / 2));
    const minY = Math.min(...nodes.map(n => n.y));
    const maxY = Math.max(...nodes.map(n => n.y + n.height));
    const cw = maxX - minX || 1;
    const ch = maxY - minY || 1;
    const scale = Math.min((rect.width - 60) / cw, (rect.height - 60) / ch, 1);
    setTransform({
      x: rect.width / 2 - ((minX + maxX) / 2) * scale,
      y: rect.height / 2 - ((minY + maxY) / 2) * scale,
      scale
    });
  }, [nodes]);

  const edgePath = (e: { x1: number; y1: number; x2: number; y2: number }) => {
    const my = (e.y1 + e.y2) / 2;
    return 'M ' + e.x1 + ' ' + e.y1 + ' L ' + e.x1 + ' ' + my + ' L ' + e.x2 + ' ' + my + ' L ' + e.x2 + ' ' + e.y2;
  };

  return (
    <div ref={containerRef}
      style={{
        width: '100%', height: '100%', overflow: 'hidden',
        cursor: isDragging ? 'grabbing' : 'grab', position: 'relative'
      }}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <div style={{
        position: 'absolute', top: 12, right: 12, zIndex: 10,
        display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center'
      }}>
        <button onClick={() => setTransform(p => ({ ...p, scale: Math.min(p.scale * 1.2, 3) }))} style={btnS}>
          <Icon name="add" />
        </button>
        <button onClick={() => setTransform(p => ({ ...p, scale: Math.max(p.scale * 0.8, 0.1) }))} style={btnS}>
          <Icon name="remove" />
        </button>
        <button onClick={fitToScreen} style={btnS}>
          <Icon name="fit_screen" />
        </button>
        <span style={{ color: 'var(--text-muted)', fontSize: 11, marginTop: 4 }}>
          {Math.round(transform.scale * 100)}%
        </span>
      </div>

      <div style={{
        position: 'absolute', bottom: 12, left: 12, zIndex: 10,
        color: 'var(--text-muted)', fontSize: 11,
        background: 'rgba(15,20,25,0.6)', padding: '4px 10px', borderRadius: 4,
        display: 'flex', alignItems: 'center', gap: 6
      }}>
        <Icon name="mouse" size={14} /> 滚轮缩放
        <Icon name="pan_tool" size={14} /> 拖拽平移
        <Icon name="touch_app" size={14} /> 点击选择
      </div>

      <svg width="100%" height="100%" style={{ display: 'block' }}>
        <g transform={`translate(${transform.x}, ${transform.y}) scale(${transform.scale})`}>
          {edges.map((e, i) => (
            <path key={i} d={edgePath(e)} fill="none" stroke="var(--line-color)" strokeWidth={2} strokeOpacity={0.4} />
          ))}
          {nodes.map(node => {
            const sel = selectedId === node.id;
            return (
              <g key={node.id}
                transform={`translate(${node.x - node.width / 2}, ${node.y})`}
                onClick={(e) => { e.stopPropagation(); onSelect(node.id); }}
                style={{ cursor: 'pointer' }}
              >
                <rect width={node.width} height={node.height} rx={8}
                  fill={sel ? 'rgba(59,130,246,0.2)' : 'var(--node-bg)'}
                  stroke={sel ? 'var(--accent-cyan)' : 'var(--border-color)'}
                  strokeWidth={sel ? 2 : 1}
                />
                <text x={node.width / 2} y={26} textAnchor="middle" fill="var(--text-primary)" fontSize={14} fontWeight={600}>
                  {node.name}
                </text>
                <text x={node.width / 2} y={46} textAnchor="middle" fill="var(--text-secondary)" fontSize={11}>
                  {node.title || ''}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
};

const btnS: React.CSSProperties = {
  width: 36, height: 32, borderRadius: 6, padding: 0,
  background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)',
  color: 'var(--text-primary)', cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
};

export default OrgChart;
