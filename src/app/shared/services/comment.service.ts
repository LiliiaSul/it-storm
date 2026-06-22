import {Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {CommentResponse} from "../../../types/comment-response";
import {environment} from "../../../environments/environment";
import {DefaultResponseType} from "../../../types/default-response.type";
import {CommentActionType} from "../../../types/comment-action.type";

@Injectable({
  providedIn: 'root'
})
export class CommentService {

  constructor(private http: HttpClient) {
  }

  getComments(offset: number, article: string): Observable<CommentResponse> {
    return this.http.get<CommentResponse>(environment.api + 'comments', {
      params: {
        offset, article
      }
    });
  }

  publishComments(text: string, article: string): Observable<DefaultResponseType> {
    return this.http.post<DefaultResponseType>(environment.api + 'comments', {
      text, article
    })
  }

  applyAction(id: string, action: "like" | "dislike" | "violate"): Observable<DefaultResponseType> {
    return this.http.post<DefaultResponseType>(environment.api + 'comments/' + id + '/apply-action', {
      action
    })
  }

  userCommentAction(articleId: string): Observable<DefaultResponseType | CommentActionType[]> {
    return this.http.get<DefaultResponseType | CommentActionType[]>(environment.api + 'comments/article-comment-actions', {
      params: {
        articleId: articleId
      }
    })
  }

}
