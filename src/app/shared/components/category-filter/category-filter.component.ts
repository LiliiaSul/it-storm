import {Component, HostListener, Input, OnInit} from '@angular/core';
import {CategoryType} from "../../../../types/category.type";
import {ActivatedRoute, Router} from "@angular/router";
import {ActiveParamsType} from "../../../../types/active-params.type";
import {ActiveParamsUtil} from "../../utils/active-params.util";

@Component({
  selector: 'category-filter',
  templateUrl: './category-filter.component.html',
  styleUrls: ['./category-filter.component.scss']
})
export class CategoryFilterComponent implements OnInit {
  @Input() categories: CategoryType[] = []; // Получаем категории из родительского компонента
  open = false;
  activeParams: ActiveParamsType = {categories: []}; //храним активные параметры

  constructor(private router: Router, private activatedRoute: ActivatedRoute) {
  }

  ngOnInit(): void {
    this.activatedRoute.queryParams.subscribe(params => { //подписываемся на изменения query параметров в URL, чтобы обновлять активные параметры фильтра при изменении URL
      this.activeParams = ActiveParamsUtil.processParams(params);
    });
  }

  toggle() {
    this.open = !this.open;
  }

  updateFilterParam(url: string, checked: boolean) { // при нажатии на чекбокс категории, обновляем параметры фильтрации и перенаправляем на страницу блога с новыми параметрами
    if (this.activeParams.categories && this.activeParams.categories.length > 0) {
      const existingCategoryInParams = this.activeParams.categories.find(category => category === url); //проверяем есть ли уже категория в активных параметрах фильтра
      if (existingCategoryInParams && !checked) { //если категория есть в активных параметрах фильтра и чекбокс был снят, удаляем категорию из активных параметров фильтра
        this.activeParams.categories = this.activeParams.categories.filter(category => category !== url);
      } else if (!existingCategoryInParams && checked) { //если категории нет в активных параметрах фильтра и чекбокс был отмечен, добавляем категорию в активные параметры фильтра
        this.activeParams.categories = [...this.activeParams.categories, url];
      }
    } else if (checked) { //если категорий в активных параметрах фильтра нет и чекбокс был отмечен, добавляем категорию в активные параметры фильтра
      this.activeParams.categories = [url];
    }

    this.activeParams.page = 1;
    this.router.navigate(['/blog'], {
      queryParams: this.activeParams
    })
  }

  @HostListener('document:click', ['$event'])
  click(event: Event) {
    if (this.open && !(event.target as HTMLElement).closest('.blog-filter')) { //если клик был вне компонента и фильтр открыт, закрываем фильтр
      this.open = false;
    }
  }

}
