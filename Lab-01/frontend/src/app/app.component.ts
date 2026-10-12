import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonLayoutComponent } from './components/layout.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonLayoutComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  appTitle = 'Cognate Workspace';
  footerText = 'Running on Angular & TypeScript';
}
