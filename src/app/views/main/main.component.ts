import {Component, ElementRef, inject, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {OwlOptions} from "ngx-owl-carousel-o";
import {ServiceType} from "../../../types/service.type";
import {MatDialog, MatDialogRef} from "@angular/material/dialog";
import {Router} from "@angular/router";
import {FormBuilder, Validators} from "@angular/forms";
import {RequestType} from "../../../types/request.type";
import {RequestService} from "../../shared/services/request.service";
import {DefaultResponseType} from "../../../types/default-response.type";
import {HttpErrorResponse} from "@angular/common/http";
import {ArticleService} from "../../shared/services/article.service";
import {ArticleType} from "../../../types/article.type";

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
  readonly dialog = inject(MatDialog);
  @ViewChild('popup') popup!: TemplateRef<ElementRef>;
  @ViewChild('success') success!: TemplateRef<ElementRef>;
  dialogRef: MatDialogRef<any> | null = null;
  errorMessage: string | null = null;

  customOptions: OwlOptions = {
    loop: true,
    nav: true,
    mouseDrag: true,
    touchDrag: true,
    pullDrag: false,
    dots: true,
    navSpeed: 700,
    navText: [
      '<span class="slider-arrow slider-arrow--prev"></span>',
      '<span class="slider-arrow slider-arrow--next"></span>',
    ],
    items: 1,
    autoHeight: true
  };

  customOptionsReviews: OwlOptions = {
    loop: true,
    mouseDrag: false,
    touchDrag: false,
    pullDrag: false,
    margin: 25,
    dots: false,
    navSpeed: 700,
    navText: ['', ''],
    responsive: {
      0: {
        items: 1
      },
      400: {
        items: 2
      },
      740: {
        items: 3
      }
    },
    nav: false
  }

  public services: ServiceType[] = [
    {
      image: 'service1.png',
      title: 'Создание сайтов',
      description: 'В краткие сроки мы создадим качественный и самое главное продающий сайт для продвижения Вашего бизнеса!',
      price: 'От 7 500₽'
    },
    {
      image: 'service2.png',
      title: 'Продвижение',
      description: 'Вам нужен качественный SMM-специалист или грамотный таргетолог? Мы готовы оказать Вам услугу “Продвижения” на наивысшем уровне!',
      price: 'От 3 500₽'
    },
    {
      image: 'service3.png',
      title: 'Реклама',
      description: 'Без рекламы не может обойтись ни один бизнес или специалист. Обращаясь к нам, мы гарантируем быстрый прирост клиентов за счёт правильно настроенной рекламы.',
      price: 'От 1 000₽'
    },
    {
      image: 'service4.png',
      title: 'Копирайтинг',
      description: 'Наши копирайтеры готовы написать Вам любые продающие текста, которые не только обеспечат рост охватов, но и помогут выйти на новый уровень в продажах.',
      price: 'От 750₽'
    }
  ];

  reviews: {name: string, image: string, text: string}[] = [
    {
      name: 'Станислав',
      image: 'review1.png',
      text: 'Спасибо огромное АйтиШторму за прекрасный блог с полезными статьями! Именно они и побудили меня углубиться в тему SMM и начать свою карьеру.'
    },
    {
      name: 'Алёна',
      image: 'review2.png',
      text: 'Обратилась в АйтиШторм за помощью копирайтера. Ни разу ещё не пожалела! Ребята действительно вкладывают душу в то, что делают, и каждый текст, который я получаю, с нетерпением хочется выложить в сеть.'
    },
    {
      name: 'Мария',
      image: 'review3.png',
      text: 'Команда АйтиШторма за такой короткий промежуток времени сделала невозможное: от простой фирмы по услуге продвижения выросла в мощный блог о важности личного бренда. Класс!'
    },
    {
      name: 'Светлана',
      image: 'review3.png',
      text: 'Команда АйтиШторма за такой короткий промежуток времени сделала невозможное: от простой фирмы по услуге продвижения выросла в мощный блог о важности личного бренда. Класс!'
    },
  ];

  popupForm = this.fb.group({
    service: ['', [Validators.required]],
    name: ['', [Validators.required]],
    phone: ['', [Validators.required]]
  })

  articles: ArticleType[] = [];

  constructor(private router: Router, private fb: FormBuilder,
              private requestService: RequestService,
              private articleService: ArticleService) {
  }

  ngOnInit(): void {
    this.articleService.getPopularArticles()
      .subscribe((data: ArticleType[]) => {
        this.articles = data;
      })
  }

  openPopup() {
    this.dialogRef = this.dialog.open(this.popup);
    this.dialogRef.backdropClick()
      .subscribe(() => {
        this.router.navigate(['/']);
      });
  }

  closePopup() {
    this.dialogRef?.close();
    this.router.navigate(['/']);
  }

  request() {
    if (this.popupForm.valid && this.popupForm.value.service && this.popupForm.value.name && this.popupForm.value.phone) {
      this.errorMessage = null;
      const params: RequestType = {
        service: this.popupForm.value.service,
        name: this.popupForm.value.name,
        phone: this.popupForm.value.phone,
        type: 'order'
      };

      this.requestService.getRequest(params)
        .subscribe({
          next: (data: DefaultResponseType) => {
            if (data.error) {
              throw new Error(data.message);
            }

            this.dialogRef?.close();

            this.dialogRef = this.dialog.open(this.success);
            this.dialogRef.backdropClick()
              .subscribe(() => {
                this.router.navigate(['/']);
              });
          },
          error: (errorResponse: HttpErrorResponse) => {
            if (errorResponse.error && errorResponse.error.message) {
              this.errorMessage = errorResponse.error.message;
            } else {
              this.errorMessage = 'Внутренняя ошибка сервера"';
            }
          }
        })
    }
  }

}
