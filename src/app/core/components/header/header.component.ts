import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { HeaderService } from '../../services/header.service';
import { SideBarService } from '../../services/sidebar.service';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { FirebaseCnUsers } from '../../../auth/services/firebase-cn-users';
import { Router } from '@angular/router';
import { MatTooltip } from '@angular/material/tooltip';

@Component({
  selector: 'app-header',
  imports: [MatIconModule, MatButtonModule, MatMenuModule, MatTooltip],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class Header {
  private _router = inject(Router);

  public firebaseCnUsers = inject(FirebaseCnUsers);
  public titleService = inject(HeaderService);
  public sideBarService = inject(SideBarService);

  public selectedUserImage = computed(
    () => this.firebaseCnUsers.selectedUser()?.photoURL ?? 'images/IconoPerfilXS.png',
  );
  public selectedUserName = computed(
    () => this.firebaseCnUsers.selectedUser()?.displayName ?? 'No estás conectado',
  );

  goTo(route: string) {
    this._router.navigate([route]);
  }
}
