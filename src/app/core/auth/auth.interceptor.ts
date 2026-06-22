import {HttpEvent, HttpHandler, HttpInterceptor, HttpRequest} from "@angular/common/http";
import {catchError, Observable, switchMap, throwError} from "rxjs";
import {Injectable} from "@angular/core";
import {AuthService} from "./auth.service";
import {DefaultResponseType} from "../../../types/default-response.type";
import {LoginResponseType} from "../../../types/login-response.type";
import {Router} from "@angular/router";

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor(private authService: AuthService, private router: Router) {
  }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const tokens = this.authService.getTokens();
    if (tokens && tokens.accessToken) { //если есть токены и accessToken
      const authReq = req.clone({ //клонируем запрос
        headers: req.headers.set('x-auth', tokens.accessToken) //добавляем в заголовки токен
      });

      return next.handle(authReq) //отправляем запрос дальше, но уже с токеном в заголовках
        .pipe(
          catchError((error) => {
            if (error.status === 401 && !authReq.url.includes('/login') && !authReq.url.includes('/refresh')) { //если ошибка 401 (не авторизован) и запрос не на /login и не на /refresh, то пробуем обновить токены
              return this.handle401Error(authReq, next);
            }
            return throwError(() => error);
          })
        );
    }

    return next.handle(req);  //если токенов нет, то передаем дальше оригинальный запрос без изменений
  }

  handle401Error(req: HttpRequest<any>, next: HttpHandler) { //обрабатываем 401 ошибку
    return this.authService.refresh()
      .pipe(
        switchMap((result: DefaultResponseType | LoginResponseType) => {
          let error = '';
          if ((result as DefaultResponseType).error !== undefined) {
            error = (result as DefaultResponseType).message;
          }

          const refreshResult = result as LoginResponseType;
          if (!refreshResult.refreshToken || !refreshResult.accessToken || !refreshResult.userId) {
            error = 'Ошибка авторизации';
          }

          if (error) {
            return throwError(() => new Error(error)); //observable функция генерация ошибки, так как мы должны вернуть observable
          }

          this.authService.setTokens(refreshResult.refreshToken, refreshResult.accessToken);

          const authReq = req.clone({ //клонируем новый запрос
            headers: req.headers.set('x-auth', refreshResult.accessToken) //добавляем новый accessToken
          });

          return next.handle(authReq); //возвращаем тот же самый запрос
        }),
        catchError(error => {
          this.authService.removeTokens();
          this.router.navigate(['/']);
          return throwError(() => error); //возвращает ту ошибку, которую мы получили в результате всей это операции
        })
      )
  }
}
