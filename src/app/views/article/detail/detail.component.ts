import {Component, inject, OnInit} from '@angular/core';
import {ArticleType} from "../../../../types/article.type";
import {ArticleService} from "../../../shared/services/article.service";
import {ActivatedRoute, Router} from "@angular/router";
import {environment} from "../../../../environments/environment";
import {CommentService} from "../../../shared/services/comment.service";
import {CommentType} from "../../../../types/comment.type";
import {LoaderService} from "../../../shared/services/loader.service";
import {AuthService} from "../../../core/auth/auth.service";
import {DefaultResponseType} from "../../../../types/default-response.type";
import {HttpErrorResponse} from "@angular/common/http";
import {MatSnackBar} from "@angular/material/snack-bar";
import {CommentActionType} from "../../../../types/comment-action.type";

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
  relatedArticles: ArticleType[] = [];
  article!: ArticleType;
  serverStaticPath = environment.serverStaticPath;
  comments: CommentType[] = [];
  articleId: string | null = null;
  isAddCommentVisible: boolean = false;
  isLogged: boolean = false;
  private _snackBar = inject(MatSnackBar);

  commentForm = {
    comment: ''
  }


  constructor(private articleService: ArticleService, private activatedRoute: ActivatedRoute,
              private commentService: CommentService,
              private loaderService: LoaderService,
              private authService: AuthService) {
    this.isLogged = this.authService.getIsLoggedIn();
  }

  ngOnInit(): void {
    this.activatedRoute.params.subscribe(params => {
      this.articleService.getArticle(params['url'])
        .subscribe(data => {
          this.article = data;
          this.articleId = data.id;

          this.loadComments();
        })

      this.articleService.getRelatedArticles(params['url'])
        .subscribe(data => {
          this.relatedArticles = data;
        })
    });

    this.authService.isLogged$.subscribe((isLoggedIn: boolean) => {
      this.isLogged = isLoggedIn;
    })

  }

  loadComments() {
    if (this.articleId) {
      this.isAddCommentVisible = false;
      this.loaderService.show();
      const offset = this.comments.length;
      this.commentService.getComments(offset, this.articleId)
        .subscribe(data => {
          if (offset === 0) {
            this.comments.push(...data.comments.slice(0, 3));
          } else {
            this.comments.push(...data.comments);
          }

          this.isAddCommentVisible = this.comments.length < data.allCount;
          this.loaderService.hide();


          if (!this.articleId) {
            return;
          }
          this.commentService.userCommentAction(this.articleId)
            .subscribe(data => {
              if ((data as DefaultResponseType).error !== undefined) { //если есть ошибка
                const error = (data as DefaultResponseType).message;
                throw new Error(error); //выбрасываем ошибку
              }

              const userCommentAction = data as CommentActionType[];

              for (const comment of this.comments) {
                const action = userCommentAction.find(action => action.comment === comment.id)
                comment.action = action?.action;
              }

            })
        })
    }
  }

  addComments() {
    this.loadComments();
  }

  publishComment() {
    if (this.articleId && this.commentForm.comment) {
      this.commentService.publishComments(this.commentForm.comment, this.articleId)
        .subscribe({
          next: (data) => {
            if ((data as DefaultResponseType).error) {
              this._snackBar.open((data as DefaultResponseType).message);
              return;
            }

            this._snackBar.open('Комментарий добавлен!');
            this.commentForm.comment = '';
            this.loadComments();
          },
          error: (errorResponse: HttpErrorResponse) => {
            if (errorResponse.error && errorResponse.error.message) {
              this._snackBar.open(errorResponse.error.message);
            } else {
              this._snackBar.open('Ошибка добавления комментария');
            }
          }
        })
    }
  }

  applyLike(id: string) {
    const likedComment = this.comments.find(item => item.id === id);
    if (!likedComment) {
      return;
    }
    if (likedComment.action === 'like') {
      this.commentService.applyAction(id, "like")
        .subscribe(data => {
          if (data.error) {
            throw new Error(data.message);
          }

          likedComment.action = null;
          likedComment.likesCount -= 1;
        })
    } else {
      this.commentService.applyAction(id, "like")
        .subscribe(data => {
          if (data.error) {
            throw new Error(data.message);
          }

          if (likedComment.action === "dislike") {
            likedComment.dislikesCount -= 1;
          }

          likedComment.action = 'like';
          this._snackBar.open('Ваш голос учтен!');
          likedComment.likesCount += 1;
        })
    }
  }


  applyDislike(id: string) {
    const dislikedComments = this.comments.find(item => item.id === id);
    if (!dislikedComments) {
      return;
    }
    if (dislikedComments.action === "dislike") {
      this.commentService.applyAction(id, "dislike")
        .subscribe(data => {
          if (data.error) {
            throw new Error(data.message);
          }

          dislikedComments.action = null;
          dislikedComments.dislikesCount -= 1;

        })
    } else {
      this.commentService.applyAction(id, "dislike")
        .subscribe(data => {
          if (data.error) {
            throw new Error(data.message);
          }

          if (dislikedComments.action === "like") {
            dislikedComments.likesCount -= 1;
          }

          dislikedComments.action = "dislike";
          this._snackBar.open('Ваш голос учтен!');
          dislikedComments.dislikesCount += 1;
        })
    }
  }

  applyComplain(id: string) {
    const violatedComments = this.comments.find(item => item.id === id);
    if (!violatedComments) {
      return;
    }


    this.commentService.applyAction(id, "violate")
      .subscribe({
        next: (data) => {
          if (data.error) {
            throw new Error(data.message);
          }

          this._snackBar.open('Жалоба отправлена.');
        },
        error: (errorResponse: HttpErrorResponse) => {
          if (errorResponse.error && errorResponse.error.message === 'Это действие уже применено к комментарию') {
            this._snackBar.open('Жалоба уже отправлена.');
          } else {
            throw new Error(errorResponse.error.message);
          }
        }
      })

  }


}
