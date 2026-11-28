import { freeMapRect, focusHeight } from "../src/render/map_framing";

it.each([
  { popupBottom: 396, stripTop: 515 },
  { popupBottom: 396, stripTop: 628 },
  { popupBottom: 330, stripTop: 490 }
])("frames into the gap between popup $popupBottom and activity $stripTop", ({popupBottom, stripTop}) => {
  const rect = freeMapRect(390, 844, [
    {left: 200, top: 99, right: 378, bottom: 143},
    {left: 10, top: 160, right: 380, bottom: popupBottom},
    {left: 10, top: stripTop, right: 380, bottom: 718},
    {left: 10, top: 732, right: 380, bottom: 778},
    {left: 10, top: 78, right: 180, bottom: 148}
  ]);
  const target = {x: (rect.left + rect.right) / 2, y: (rect.top + rect.bottom) / 2};
  expect(rect.top).toBeGreaterThanOrEqual(popupBottom + 16);
  expect(rect.bottom).toBeLessThanOrEqual(stripTop - 16);
  expect(target.y - 20).toBeGreaterThan(popupBottom);
  expect(target.y + 20).toBeLessThan(stripTop);
  expect(target.x).toBeGreaterThan(10);
  expect(target.x).toBeLessThan(380);
});

it("frames above a measured notice stack when the popup is closed", () => {
  const rect = freeMapRect(390, 844, [
    {left: 10, top: 160, right: 380, bottom: 300},
    {left: 10, top: 515, right: 380, bottom: 718}
  ]);
  expect(rect).toEqual({left: 12, right: 378, top: 316, bottom: 499});
});

it("uses the actual stacked family marker height at the focused place", () => {
  const point = {x: 10, y: 20};
  const leads = [{point}, {point: {x: 90, y: 80}}, {point: {...point}}];
  expect(focusHeight(point, leads)).toBe(141);
  expect(focusHeight({x: 90, y: 80}, leads)).toBe(115);
  expect(focusHeight({x: 0, y: 0}, leads)).toBe(70);
});
