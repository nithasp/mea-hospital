import { finalize } from "rxjs";
import { PdfViewerComponent, PdfViewerModule } from "ng2-pdf-viewer";

import { CommonModule } from "@angular/common";
import { HttpParams } from "@angular/common/http";
import { Component, Inject, OnInit, ViewChild } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { DomSanitizer } from "@angular/platform-browser";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PatientHttpService } from "@shared/services/local-services/http/patient-http.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderComponent } from "@ui/loaders/loader/loader.component";

@Component({
	standalone: true,
	selector: "app-patient-info-print-modal",
	templateUrl: "./patient-info-print-modal.component.html",
	styleUrls: ["./patient-info-print-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }, PatientWrapperService, PatientHttpService],
	imports: [
		CommonModule,
		TranslocoModule,
		ButtonComponent,
		IconComponent,
		LoaderComponent,
		ModalComponent,
		PdfViewerModule,
		MatMenuModule,
		InputCheckboxComponent
	]
})
export class PatientInfoPrintModalComponent extends BaseComponent implements OnInit {
	@ViewChild("pdfViewerComp", { static: false }) pdfViewerComponent: PdfViewerComponent;

	public pdfUrl: string;
	public isLoading = false;
	public selectedMenuIndex: { id: number; value: string } = {} as any;
	public selectedSubMenuIndex: Array<number> = [];
	public selectedLanguage: { id: number; value: string } = {} as any;

	public totalPages: number = 1;
	public currentPage: number = 1;
	public PATIENT_ID_INFO_ENUM = "Patient Info & ID Card";

	constructor(
		private matDialogRef: MatDialogRef<PatientInfoPrintModalComponent>,
		@Inject(MAT_DIALOG_DATA) public data: any,
		private sanitizer: DomSanitizer,
		private utilityService: UtilityService,
		private patientWrapperService: PatientWrapperService,
		private activatedRoute: ActivatedRoute
	) {
		super();
	}

	ngOnInit() {
		if (!this.data?.printMenus) this.data.printMenus = [];
		this.selectedMenuIndex = this.data.printMenus?.[0] ?? {};
		this.selectedLanguage = this.data.languageMenu?.[0] ?? {};
	}

	public previewSelectedPDF() {
		this.isLoading = true;
		let params = new HttpParams();
		const visitId = this.activatedRoute.snapshot.queryParams["visitId"] || this.data.visit_uuid
		if (visitId) params = params.append("visit_uuid", visitId);
		params = params.append("patient_uuid", this.data.patient_uuid);
		params = params.append("print_type", this.selectedMenuIndex.id);
		params = params.append("language", this.selectedLanguage.id);
    params = params.append("is_guided", this.data.is_guided ?? false);
		this.selectedSubMenuIndex.length
			? (params = params.append("patient_type", this.selectedSubMenuIndex.join(",")))
			: "";

		this.patientWrapperService
			.getPatientInfoReport(params)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: (response: any) => {
					if (!response.data?.pdf) return;
					const pdfBase64 = response.data.pdf;
					const byteCharacters = atob(pdfBase64);
					const byteNumbers = Array.from(byteCharacters).map(char => char.charCodeAt(0));
					const byteArray = new Uint8Array(byteNumbers);
					const blob = new Blob([byteArray], { type: "application/pdf" });
					this.pdfUrl = URL.createObjectURL(blob);

					this.getTotalPages();
				},
				error: (err: any) => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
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

	public patientInfoChange(event: boolean, id: number) {
		if (event) {
			this.selectedSubMenuIndex = [...new Set([...this.selectedSubMenuIndex, id])];
		} else {
			const index = this.selectedSubMenuIndex.findIndex(x => x === id);
			this.selectedSubMenuIndex.splice(index, 1);
		}
	}

	public printPdf() {
		const printWindow = window.open(this.pdfUrl);
		if (printWindow) {
			printWindow.addEventListener(
				"load",
				function () {
					printWindow.print();
				},
				true
			);
		}
	}

	public printMenuChanged(currentMenu: { id: number; value: string }) {
		this.selectedMenuIndex = currentMenu;
		this.selectedSubMenuIndex = [];
		this.pdfUrl = "";
		this.pdfViewerComponent.clear();
	}

	public onClose() {
		this.matDialogRef.close();
	}

	public disableBtn(event: any) {
		event.stopPropagation();
	}
}
