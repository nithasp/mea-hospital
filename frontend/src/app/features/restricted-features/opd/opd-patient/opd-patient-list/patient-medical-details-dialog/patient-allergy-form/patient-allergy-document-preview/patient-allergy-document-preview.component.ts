import { Component, Inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { BaseComponent } from '@shared/components/base/base.component';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { PdfViewerComponent } from 'ng2-pdf-viewer';

@Component({
  selector: 'app-patient-allergy-document-preview',
  templateUrl: './patient-allergy-document-preview.component.html',
  styleUrls: ['./patient-allergy-document-preview.component.scss']
})
export class PatientAllergyDocumentPreviewComponent extends BaseComponent implements OnInit {

	@ViewChild("pdfViewerComp", { static: false }) pdfViewerComponent: PdfViewerComponent;
  public totalPages: number = 1;
	public currentPage: number = 1;
	public isLoading = false;
	public pdfUrl: string;

  constructor(
		private matDialogRef: MatDialogRef<PatientAllergyDocumentPreviewComponent>,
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

