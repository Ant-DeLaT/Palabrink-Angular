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

  private readonly defaultAvatar = 'images/IconoPerfilXS.png';
  private readonly defaultUserName = 'No estás conectado';

  public selectedUserImage = computed(
    () => this.firebaseCnUsers.selectedUserProfile()?.profileImgUrl ?? 'images/IconoPerfilXS.png',
  );
  public selectedUserName = computed(
    () => this.firebaseCnUsers.selectedUserProfile()?.name ?? 'No estás conectado',
  );

  constructor() {

  }

  goTo(route: string) {
    this._router.navigate([route]);
  }
}
