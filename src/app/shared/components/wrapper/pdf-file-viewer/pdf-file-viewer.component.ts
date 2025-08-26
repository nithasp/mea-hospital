import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { ButtonComponent } from '@ui/button/button.component';
import { DialogComponent } from '@ui/dialogs/dialog/dialog.component';
import { ModalComponent } from '@ui/dialogs/modal/modal.component';
import { IconComponent } from '@ui/icon/icon.component';
import { PdfViewerComponent, PdfViewerModule } from 'ng2-pdf-viewer';


@Component({
  standalone: true,
  selector: 'app-pdf-file-viewer',
  templateUrl: './pdf-file-viewer.component.html',
  styleUrls: ['./pdf-file-viewer.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }],
  imports: [
    CommonModule,
    ModalComponent,
    ButtonComponent,
    TranslocoModule,
		DialogComponent,
		MatDialogModule,
    IconComponent,
    PdfViewerModule,
  ]
})
export class PdfFileViewerComponent extends BaseComponent implements OnInit {

  @ViewChild("pdfViewerComp", { static: false }) pdfViewerComponent: PdfViewerComponent;
  public totalPages: number = 1;
  public currentPage: number = 1;
  public isLoading = false;
  public pdfUrl: string;

  constructor(
    private matDialogRef: MatDialogRef<PdfFileViewerComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private utilityService: UtilityService
  ) {
    super();
  }

  ngOnInit() {
    this.pdfUrl = this.data.fileSource;
  }


  getTotalPages() {
    if (this.pdfViewerComponent) {
      setTimeout(() => {
        this.totalPages = this.pdfViewerComponent.pdfViewer.pdfDocument?._pdfInfo?.numPages ?? 1;
      }, 500);
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      ++this.currentPage;
    }
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      --this.currentPage - 1;
    }
  }

  firstPage(): void {
    this.currentPage = 1;
  }

  lastPage(): void {
    this.currentPage = this.totalPages;
  }

  public onClose() {
    this.matDialogRef.close();
  }
}

