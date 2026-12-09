import { Component, signal, inject} from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { AuthCustomService } from '../../core/auth/auth-custom.service';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';

@Component({
  selector: 'app-sidebar-nav',
  imports: [RouterOutlet, MatButtonModule, MatToolbarModule, MatIconModule, MatSidenavModule, MatListModule, RouterLink],
  templateUrl: './sidebar-nav.html',
  styleUrl: './sidebar-nav.scss',
})
export class SidebarNav {
  protected readonly title = signal('webProg2ProjectAngular');

  protected auth = inject(AuthCustomService);
}
