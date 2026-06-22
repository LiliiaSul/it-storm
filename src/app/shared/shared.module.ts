import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {PolicyComponent} from "./components/policy/policy.component";
import {ArticleComponent} from './components/article/article.component';
import {RouterModule} from "@angular/router";
import { CategoryFilterComponent } from './components/category-filter/category-filter.component';
import { CutTextPipe } from './pipes/cut-text.pipe';
import { LoaderComponent } from './components/loader/loader.component';

@NgModule({
  declarations: [PolicyComponent, ArticleComponent, CategoryFilterComponent, CutTextPipe, LoaderComponent],
  imports: [
    CommonModule,
    RouterModule
  ],
  exports: [PolicyComponent, ArticleComponent, CategoryFilterComponent, LoaderComponent]
})
export class SharedModule {
}
