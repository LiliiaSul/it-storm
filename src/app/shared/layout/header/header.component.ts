import {Component, inject, Input, OnInit} from '@angular/core';
import {AuthService} from "../../../core/auth/auth.service";
import {MatSnackBar} from "@angular/material/snack-bar";
import {Router} from "@angular/router";
import {UserInfoType} from "../../../../types/user-info.type";
import {DefaultResponseType} from "../../../../types/default-response.type";

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {
  isLogged: boolean = false;
  private _snackBar = inject(MatSnackBar);
  userInfo: UserInfoType | null = null;

  constructor(private authService: AuthService, private router: Router) {
    this.isLogged = this.authService.getIsLoggedIn(); //получаем начальное состояние авторизации при загрузке компонента
  }

  ngOnInit(): void {
    this.getUserInfo();

    this.authService.isLogged$.subscribe((isLoggedIn: boolean) => { //подписываемся на изменения статуса авторизации
      this.isLogged = isLoggedIn;
      this.getUserInfo();
    })
  }

  getUserInfo() {
    this.authService.getUserInfo()
      .subscribe(data => {
        if ((data as DefaultResponseType).error != undefined) {
          throw new Error((data as DefaultResponseType).message);
        }

        this.userInfo = data as UserInfoType;
      })
  }

  logout() {
    this.authService.logout()
      .subscribe({
        next: () => {
          this.doLogout();
        },
        error: () => {
          this.doLogout();
        }
      });
  }

  doLogout() {
    this.authService.removeTokens();
    this.authService.userId = null;
    this._snackBar.open('Вы вышли из системы');
    this.router.navigate(['/']);
  }

}
