import { Person, TreeData } from '../types';

/**
 * Build a tree structure from a flat list of persons.
 */
export function buildTree(persons: Person[]): TreeData[] {
  const map: Record<string, TreeData> = {};
  const roots: TreeData[] = [];

  persons.forEach(p => {
    map[p.id] = { ...p, children: [] };
  });

  persons.forEach(p => {
    const node = map[p.id];
    if (p.superiorId && map[p.superiorId]) {
      map[p.superiorId].children.push(node);
    } else {
      roots.push(node);
    }
  });

  return roots;
}

/**
 * Get the superior chain for a specific person (top to bottom).
 */
export function getSuperiorChain(persons: Person[], personId: string): Person[] {
  const map: Record<string, Person> = {};
  persons.forEach(p => map[p.id] = p);

  const chain: Person[] = [];
  let current = map[personId];

  while (current) {
    chain.unshift(current);
    current = current.superiorId ? map[current.superiorId] : undefined;
  }

  return chain;
}

/**
 * Filter tree nodes by tags. Keeps parent nodes if any child matches.
 */
export function filterTreeByTags(tree: TreeData[], tags: string[]): TreeData[] {
  if (tags.length === 0) return tree;

  const filterNode = (node: TreeData): TreeData | null => {
    const matchesSelf = tags.some(t => node.tags.includes(t));
    const filteredChildren = node.children
      .map(child => filterNode(child))
      .filter((n): n is TreeData => n !== null);

    if (matchesSelf || filteredChildren.length > 0) {
      return { ...node, children: filteredChildren };
    }
    return null;
  };

  return tree
    .map(node => filterNode(node))
    .filter((n): n is TreeData => n !== null);
}

// Layout calculation for SVG topology

export interface LayoutNode {
  id: string;
  name: string;
  title?: string;
  tags: string[];
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface LayoutEdge {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const NODE_W = 160;
const NODE_H = 64;
const H_GAP = 40;
const V_GAP = 80;

function subtreeWidth(node: TreeData): number {
  if (node.children.length === 0) return NODE_W;
  const childrenWidth = node.children.reduce((sum, c) => sum + subtreeWidth(c), 0)
    + (node.children.length - 1) * H_GAP;
  return Math.max(NODE_W, childrenWidth);
}

function layoutNode(
  node: TreeData,
  cx: number,
  y: number,
  nodes: LayoutNode[],
  edges: LayoutEdge[]
): void {
  const w = subtreeWidth(node);
  const nodeX = cx;
  const nodeY = y;

  nodes.push({
    id: node.id,
    name: node.name,
    title: node.title,
    tags: node.tags,
    x: nodeX,
    y: nodeY,
    width: NODE_W,
    height: NODE_H,
  });

  if (node.children.length > 0) {
    const totalChildW = node.children.reduce((s, c) => s + subtreeWidth(c), 0)
      + (node.children.length - 1) * H_GAP;
    let childX = cx - totalChildW / 2;

    for (const child of node.children) {
      const cw = subtreeWidth(child);
      const childCx = childX + cw / 2;
      const childY = nodeY + NODE_H + V_GAP;

      edges.push({
        x1: nodeX,
        y1: nodeY + NODE_H,
        x2: childCx,
        y2: childY,
      });

      layoutNode(child, childCx, childY, nodes, edges);
      childX += cw + H_GAP;
    }
  }
}

export function computeLayout(roots: TreeData[]): { nodes: LayoutNode[]; edges: LayoutEdge[] } {
  const nodes: LayoutNode[] = [];
  const edges: LayoutEdge[] = [];

  let totalWidth = 0;
  for (const root of roots) {
    totalWidth += subtreeWidth(root);
  }
  if (roots.length > 1) totalWidth += (roots.length - 1) * H_GAP;

  let cx = totalWidth / 2;
  for (const root of roots) {
    const w = subtreeWidth(root);
    layoutNode(root, cx - w / 2 + w / 2, 40, nodes, edges);
    cx -= w + H_GAP;
  }

  return { nodes, edges };
}
