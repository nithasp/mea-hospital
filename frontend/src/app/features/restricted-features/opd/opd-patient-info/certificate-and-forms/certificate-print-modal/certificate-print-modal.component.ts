import { finalize } from "rxjs";
import { PdfViewerComponent } from "ng2-pdf-viewer";

import { Component, Inject, OnInit, ViewChild } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { LanguagePrintModelComponent } from "@shared/components/feature/language-print-model/language-print-model.component";
import { CertificateFromPRINT } from "@shared/enums/certificate-forms.enum";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { PatientCertificateAndFormsWrapperService } from "@shared/services/local-services/wrapper/patient-certificate-and-forms-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-certificate-print-modal",
	templateUrl: "./certificate-print-modal.component.html",
	styleUrls: ["./certificate-print-modal.component.scss"]
})
export class CertificatePrintModalComponent extends BaseComponent implements OnInit {
	@ViewChild("pdfViewerComp", { static: false }) pdfViewerComponent: PdfViewerComponent;

	public langEnumOption: Array<AutoCompleteOption<any>> = [] as any;
	public selectedMenuIndex: { id: number; value: string | number | boolean; certificateId: number } = {} as any;
	public pdfUrl: string;
	public isLoading = false;
	public selectedLanguage: { id: number; value: string; data?: any } = {} as any;
	public certificateType: any = CertificateFromPRINT;
	public totalPages: number = 1;
	public currentPage: number = 1;
	public printMenu: any[] = [];

	constructor(
		private matDialogRef: MatDialogRef<LanguagePrintModelComponent>,
		@Inject(MAT_DIALOG_DATA) public data: any,
		private sharedWrapperService: SharedWrapperService,
		private utilityService: UtilityService,
		private patientCertificateAndFormWrapperService: PatientCertificateAndFormsWrapperService
	) {
		super();
	}

	ngOnInit() {
		this.printMenu = this.data.subMenuData.map((item: any) => {
			return {
				id: item.certAndLangSelector.certAndFormTypeId,
				value: item.certAndLangSelector.certAndFormTypeValue,
				certificateId: item.certAndForm.id
			};
		});
		this.selectedMenuIndex = {
			id: this.data.currentSelected.certAndLangSelector.certAndFormTypeId,
			value: this.data.currentSelected.certAndLangSelector.certAndFormTypeValue,
			certificateId: this.data.currentSelected?.certAndForm?.id
		};

		this.getLanguageEnum();
	}

	public getLanguageEnum() {
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.LANGUAGE_TEMPLATE })
			.pipe(this.pickUntil())
			.subscribe({
				next: response => {
					this.langEnumOption = response ?? [];
					const currentLanguage = this.data.currentSelected.certAndLangSelector.languageValue.toLowerCase();
					if (currentLanguage === "th") {
						this.selectedLanguage = this.langEnumOption[1] as any;
					} else {
						this.selectedLanguage = this.langEnumOption[0] as any;
					}
					this.previewSelectedPDF();
				}
			});
	}

	public previewSelectedPDF() {
		this.isLoading = true;
		this.printPatientAppointmentReport()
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

	public languageSelectionChanged(lang: any) {
		this.selectedLanguage = lang;
		this.previewSelectedPDF();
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

	public onClose() {
		this.matDialogRef.close();
	}

	public disableBtn(event: any) {
		event.stopPropagation();
	}

	public printMenuChanged(currentMenu: { id: number; value: string; certificateId: number }) {
		this.selectedMenuIndex = currentMenu;
		this.pdfUrl = "";
		this.pdfViewerComponent.clear();
		this.previewSelectedPDF();
	}

	public printPatientAppointmentReport = () => {
		const filters: { id: number; thlang: boolean; type: string } = {
			type: this.certificateType[this.selectedMenuIndex.value.toString()],
			thlang: this.selectedLanguage.value === "TH",
			id: this.selectedMenuIndex.certificateId
		};

		return this.patientCertificateAndFormWrapperService.certificateFromPrint(filters);
	};
}
