import { Component, signal, inject} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { AuthCustomService } from './core/auth/auth-custom.service';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { SidebarNav } from './common/sidebar-nav/sidebar-nav';


@Component({
  selector: 'app-root',
  imports: [MatButtonModule, MatToolbarModule, MatIconModule, MatSidenavModule, MatListModule, SidebarNav],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('webProg2ProjectAngular');

  protected auth = inject(AuthCustomService);
}
