import {Component, ElementRef, inject, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {MatDialog, MatDialogRef} from "@angular/material/dialog";
import {Router} from "@angular/router";
import {FormBuilder, Validators} from "@angular/forms";
import {RequestType} from "../../../../types/request.type";
import {DefaultResponseType} from "../../../../types/default-response.type";
import {HttpErrorResponse} from "@angular/common/http";
import {RequestService} from "../../services/request.service";

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss']
})
export class FooterComponent implements OnInit {
  readonly dialog = inject(MatDialog);
  @ViewChild('popup') popup!: TemplateRef<ElementRef>; // ссылка на попап из шаблона для отображения его при открытии
  @ViewChild('success') success!: TemplateRef<ElementRef>;
  dialogRef: MatDialogRef<any> | null = null; // ссылка на открытый попап, чтобы можно было его закрыть
  errorMessage: string | null = null;

  popupForm = this.fb.group({
    name: ['', [Validators.required]],
    phone: ['', [Validators.required]]
  });

  constructor(private router: Router, private fb: FormBuilder,
              private requestService: RequestService) {
  }

  ngOnInit(): void {
  }

  request() {
    if (this.popupForm.valid && this.popupForm.value.name && this.popupForm.value.phone) {
      this.errorMessage = null;
      const params: RequestType = {
        name: this.popupForm.value.name,
        phone: this.popupForm.value.phone,
        type: 'consultation'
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

  callMe() {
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

}
