import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  template: `
    <div class="layout-wrapper">
      <!-- Common Header -->
      <header class="layout-header">
        <div class="logo-area">
          <span class="logo-dot"></span>
          <h2>{{ appTitle }}</h2>
        </div>
        <nav class="nav-links">
          <span class="nav-item">Workspace</span>
          <span class="nav-item status-badge">Active</span>
        </nav>
      </header>

      <!-- Dynamic Page Content Slot -->
      <main class="layout-content">
        <ng-content></ng-content>
      </main>

      <!-- Common Footer -->
      <footer class="layout-footer">
        <p>{{ footerText }}</p>
      </footer>
    </div>
  `,
  styles: [`
    .layout-wrapper {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      background-color: #0f172a;
      color: #f8fafc;
      font-family: system-ui, -apple-system, sans-serif;
    }

    .layout-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.25rem 2rem;
      background: #1e293b;
      border-bottom: 1px solid #334155;
    }

    .logo-area {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .logo-dot {
      width: 10px;
      height: 10px;
      background-color: #38bdf8;
      border-radius: 50%;
      box-shadow: 0 0 8px #38bdf888;
    }

    .layout-header h2 {
      margin: 0;
      font-size: 1.25rem;
      color: #38bdf8;
      font-weight: 600;
    }

    .nav-links {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .nav-item {
      color: #94a3b8;
      font-size: 0.875rem;
    }

    .status-badge {
      background-color: #0f172a;
      color: #4ade80;
      padding: 0.25rem 0.6rem;
      border-radius: 9999px;
      border: 1px solid #4ade8033;
      font-weight: 500;
    }

    .layout-content {
      flex: 1;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 2rem;
    }

    .layout-footer {
      text-align: center;
      padding: 1rem;
      background: #1e293b;
      border-top: 1px solid #334155;
      color: #64748b;
      font-size: 0.8rem;
    }
  `]
})
export class CommonLayoutComponent {
  @Input() appTitle: string = 'Frontend Workspace';
  @Input() footerText: string = 'Angular Standalone Architecture';
}
