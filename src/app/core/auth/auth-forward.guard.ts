import {Injectable} from '@angular/core';
import {ActivatedRouteSnapshot, CanActivate, RouterStateSnapshot, UrlTree} from '@angular/router';
import {Observable} from 'rxjs';
import {AuthService} from "./auth.service";
import {Location} from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class AuthForwardGuard implements CanActivate { //если пользователь залогинен, то переводим пользователя на предыдущую страницу и не разрешаем посетить текущий url

  constructor(private authService: AuthService, private location: Location) {
  }

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    if (this.authService.getIsLoggedIn()) { //если залогинен
      this.location.back();
      return false; //нельзя перейти на этот url адрес
    }

    return true; //если не залогинен, то разрешаем зайти на эту страницу
  }

}
