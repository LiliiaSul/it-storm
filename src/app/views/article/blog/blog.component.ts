import {Component, HostListener, OnInit} from '@angular/core';
import {ArticleService} from "../../../shared/services/article.service";
import {ArticleType} from "../../../../types/article.type";
import {CategoryService} from "../../../shared/services/category.service";
import {CategoryType} from "../../../../types/category.type";
import {ActivatedRoute, Router} from "@angular/router";
import {ActiveParamsUtil} from "../../../shared/utils/active-params.util";
import {ActiveParamsType} from "../../../../types/active-params.type";
import {AppliedFilterType} from "../../../../types/applied-filter.type";
import {debounceTime} from "rxjs";

@Component({
  selector: 'app-blog',
  templateUrl: './blog.component.html',
  styleUrls: ['./blog.component.scss']
})
export class BlogComponent implements OnInit {
  articles: ArticleType[] = [];
  categories: CategoryType[] = [];
  activeParams: ActiveParamsType = {categories: []}; //храним активные параметры
  appliedFilters: AppliedFilterType[] = []; //храним примененные фильтры
  pages: number[] = [];

  constructor(private articleService: ArticleService, private categoryService: CategoryService,
              private activatedRoute: ActivatedRoute, private router: Router) {
  }


  ngOnInit(): void {
    this.categoryService.getCategories()
      .subscribe(data => {
        this.categories = data;

        this.activatedRoute.queryParams
          .pipe( //для оптимизации производительности при быстром изменении параметров в URL
            debounceTime(500)
          )
          .subscribe(params => { //подписываемся на изменения query параметров в URL
          this.activeParams = ActiveParamsUtil.processParams(params);

          this.appliedFilters = [];
          this.activeParams.categories.forEach(url => {
            const foundCategory = this.categories.find(category => category.url === url); //находим категорию в списке всех категорий по url из активных параметров фильтра
            if (foundCategory) {
              this.appliedFilters.push({
                name: foundCategory.name,
                urlParam: foundCategory.url
              });
            }
          });

          this.articleService.getArticles(this.activeParams) //получаем статьи
            .subscribe(data => {
              this.pages = [];
              for (let i = 1; i <= data.pages; i++) {
                this.pages.push(i);
              }
              this.articles = data.items;
            });
        });
      });
  }

  removeAppliedFilter(appliedFilter: AppliedFilterType) { //удаление примененного фильтра
    this.activeParams.categories = this.activeParams.categories.filter(category => category !== appliedFilter.urlParam); //удаляем категорию из активных параметров фильтра при удалении примененного фильтра

    this.router.navigate(['/blog'], {
      queryParams: this.activeParams
    })
  }

  get isDisabledPrev(): boolean {
    return this.activeParams.page ? this.activeParams.page === 1 : true; //если page равен 1, то кнопка "Предыдущая" будет отключена
  }

  get isDisabledNext(): boolean {
    return this.activeParams.page ? this.activeParams.page === this.pages.length : false //если page равен количеству страниц, то кнопка "Следующая" будет отключена
  }

  openPage(page: number) { //выбираем конкретную страницу
    this.activeParams.page = page;
    this.router.navigate(['/blog'], {
      queryParams: this.activeParams
    });
  }

  openPrevPage() { //переход на предыдущую страницу
    if (this.activeParams.page && this.activeParams.page > 1) {
      this.activeParams.page--;
      this.router.navigate(['/blog'], {
        queryParams: this.activeParams
      });
    }
  }

  openNextPage() { //переход на следующую страницу
    const currentPage = this.activeParams.page || 1; //если page не определен, считаем текущую страницу равной 1
    if (currentPage < this.pages.length) {
      this.activeParams.page = currentPage + 1;

      this.router.navigate(['/blog'], {
        queryParams: this.activeParams
      });
    }
  }

}
