// Bounds are measured after layout, including the home card in the strip.
export function freeMapRect(width, height, panels) {
  const rect = { left: 12, top: 65, right: width - 12, bottom: height - 85 };
  let spaces = [rect];
  for (const panel of panels) {
    const block = {left: panel.left - 16, top: panel.top - 16, right: panel.right + 16, bottom: panel.bottom + 16};
    spaces = spaces.flatMap(r => {
      if (block.right <= r.left || block.left >= r.right || block.bottom <= r.top || block.top >= r.bottom) return [r];
      return [{...r, right: Math.min(r.right, block.left)}, {...r, left: Math.max(r.left, block.right)},
        {...r, bottom: Math.min(r.bottom, block.top)}, {...r, top: Math.max(r.top, block.bottom)}]
        .filter(r => r.right > r.left && r.bottom > r.top);
    });
  }
  return spaces.sort((a, b) => (b.right - b.left) * (b.bottom - b.top) - (a.right - a.left) * (a.bottom - a.top))[0] || rect;
}

export const familyMarkerHeight = index => 115 + index * 26;

export function focusHeight(point, leads) {
  const count = leads.filter(l => l.point.x == point.x && l.point.y == point.y).length;
  return count ? familyMarkerHeight(count - 1) : 70;
}
