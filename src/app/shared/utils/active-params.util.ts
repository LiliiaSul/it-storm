import {Params} from "@angular/router";
import {ActiveParamsType} from "../../../types/active-params.type";

export class ActiveParamsUtil {
  static processParams(params: Params): ActiveParamsType {
    const activeParams: ActiveParamsType = {categories: []}; //создаем новый объект activeParams с пустым массивом категорий
    if (params.hasOwnProperty('categories')) {
      activeParams.categories = Array.isArray(params['categories']) ? params['categories'] : [params['categories']]; //если в query параметрах есть параметр 'categories', проверяем, является ли он массивом, и если нет, преобразуем его в массив, чтобы всегда работать с массивом категорий в activeParams.categories
    }
    if (params.hasOwnProperty('page')) {
      activeParams.page = +params['page']; //если в query параметрах есть параметр 'page', сохраняем его в activeParams.page
    }
    return activeParams;
  }
}
