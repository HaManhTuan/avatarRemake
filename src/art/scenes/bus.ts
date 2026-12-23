// Xe buýt đón khách khi đổi cảnh.
import { box, type G, oval, shape, vertical } from '../brush.ts';
import { FONT } from './kit.ts';

/** Xe buýt đỏ dâu tây tuyến hồ câu; `x` là giữa thân, `y` là chân, `moved` làm bánh quay. */
export function drawBus(g: G, x: number, y: number, moved: number): void {
  g.save();
  g.translate(x, y + Math.sin(moved * 0.09) * 0.7);
  oval(g, 0, 0, 158, 8, 'rgba(38, 44, 84, 0.28)');
  box(g, -150, -122, 300, 112, [20, 28, 10, 10], vertical(g, -122, -10, [[0, '#ff7288'], [0.5, '#f0344f'], [1, '#c71d3a']]));
  box(g, -150, -46, 300, 13, 0, '#ffffff');
  box(g, -150, -42, 300, 5, 0, '#8f1730');
  for (let i = 0; i < 4; i++) {
    box(g, -138 + i * 50, -106, 44, 46, 7, vertical(g, -106, -60, [[0, '#5c7fa6'], [1, '#b7e4f2']]));
    shape(g, `M${-130 + i * 50} -62 L${-112 + i * 50} -104 L${-104 + i * 50} -104 L${-122 + i * 50} -62 Z`, 'rgba(255,255,255,0.35)');
  }
  box(g, 64, -108, 40, 94, 6, '#3d5575');
  for (const dx of [67, 85]) box(g, dx, -105, 16, 88, 4, vertical(g, -105, -17, [[0, '#6f94b8'], [1, '#c7ecf6']]));
  box(g, 110, -106, 42, 52, [6, 22, 6, 6], vertical(g, -106, -54, [[0, '#5c7fa6'], [1, '#c7ecf6']]));
  box(g, -60, -119, 116, 11, 4, '#26304f');
  g.fillStyle = '#ffd75e';
  g.font = `700 9px ${FONT}`;
  g.textAlign = 'center';
  g.fillText('TUYẾN HỒ CÂU', -2, -110.4);
  box(g, 143, -32, 9, 13, 4, '#fff6cf');
  box(g, -152, -34, 6, 14, 3, '#ffb52e');
  for (const wx of [-92, 38]) {
    oval(g, wx, -11, 21, 20, '#8f1730');
    oval(g, wx, -10, 17, 17, '#2c3550');
    oval(g, wx, -10, 8.5, 8.5, '#cfd8e6');
    g.save();
    g.translate(wx, -10);
    g.rotate(moved / 17);
    for (let k = 0; k < 5; k++) (g.rotate(1.2566), oval(g, 5, 0, 1.5, 1.5, '#6d7b95'));
    g.restore();
  }
  g.restore();
}
