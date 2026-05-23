import {
  Component, Input, OnInit, OnDestroy, ViewEncapsulation, ChangeDetectionStrategy,
} from "@angular/core";
import { CommonModule } from "@angular/common";

interface GameInfo {
  id: string;
  title: string;
  icon: string;
  color: string;
}

@Component({
  selector: "seozan-game-shell",
  standalone: true,
  imports: [CommonModule],
  encapsulation: ViewEncapsulation.ShadowDom,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="shell-container" [style.--accent]="color">
      <div class="shell-header">
        <span class="shell-icon">{{ icon }}</span>
        <span class="shell-title">{{ title }}</span>
        <span class="shell-badge">3D</span>
      </div>
      <div class="shell-slot">
        <ng-content></ng-content>
      </div>
      <div class="shell-footer">
        <span class="shell-powered">Powered by React Three Fiber + Three.js r165</span>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      height: 100%;
      font-family: 'Orbitron', monospace;
    }
    .shell-container {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      background: #0a0a1a;
      color: #fff;
    }
    .shell-header {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      background: rgba(0,0,0,0.5);
      border-bottom: 1px solid rgba(255,255,255,0.1);
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 2px;
    }
    .shell-icon { font-size: 18px; }
    .shell-title { color: var(--accent, #00d4ff); text-transform: uppercase; }
    .shell-badge {
      margin-left: auto;
      padding: 2px 8px;
      border-radius: 100px;
      background: rgba(255,255,255,0.1);
      font-size: 9px;
      color: rgba(255,255,255,0.5);
    }
    .shell-slot { flex: 1; position: relative; }
    .shell-footer {
      padding: 4px 16px;
      background: rgba(0,0,0,0.3);
      font-size: 9px;
      color: rgba(255,255,255,0.15);
      text-align: center;
    }
  `],
})
export class GameShellComponent {
  @Input() id: string = "";
  @Input() title: string = "Game";
  @Input() icon: string = "🎮";
  @Input() color: string = "#00d4ff";
}
