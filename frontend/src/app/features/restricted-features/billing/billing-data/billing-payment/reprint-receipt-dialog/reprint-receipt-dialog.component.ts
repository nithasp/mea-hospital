import { BehaviorSubject, finalize, Observable } from "rxjs";
import { PdfViewerComponent, PdfViewerModule } from "ng2-pdf-viewer";

import { CommonModule } from "@angular/common";
import { Component, Inject, OnInit, signal, TemplateRef, ViewChild, WritableSignal } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ButtonComponent } from "@ui/button/button.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderComponent } from "@ui/loaders/loader/loader.component";
import { MatMenuModule } from "@angular/material/menu";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { LanguageValueEnum } from "@shared/enums/translation-language.enum";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { FormControl, Validators } from "@angular/forms";
import { BillingDataWrapperService } from "@shared/services/local-services/wrapper/billing-data-wrapper.service";

@Component({
	standalone: true,
	selector: "app-reprint-receipt-dialog",
	templateUrl: "./reprint-receipt-dialog.component.html",
	styleUrls: ["./reprint-receipt-dialog.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }],
	imports: [
		CommonModule,
		TranslocoModule,
		ButtonComponent,
		IconComponent,
		LoaderComponent,
		ModalComponent,
		PdfViewerModule,
		MatMenuModule,
		InputTextareaComponent
	]
})
export class ReprintReceiptDialogComponent extends BaseComponent implements OnInit {
	@ViewChild("pdfViewerComp", { static: false }) pdfViewerComponent: PdfViewerComponent;

	public langEnumOption: Array<AutoCompleteOption<any>> = [] as any;

	public pdfUrl: Array<string> = [];
	public isLoading: WritableSignal<boolean> = signal(false);
	public selectedLanguage: { id: number; value: string } = {} as any;

	public totalPages: number = 1;
	public currentPage: number = 1;
	public selectedPdf: number = 0;
	public printIndex: number | undefined = undefined;
	public isPdfRendered$: BehaviorSubject<boolean> = new BehaviorSubject(false);
	public isPrintAll: boolean = true;

	protected reasonControl: FormControl<string | null> = new FormControl(null, Validators.required);
	protected isAddingReprintReason: WritableSignal<boolean> = signal(false);

	constructor(
		private matDialogRef: MatDialogRef<ReprintReceiptDialogComponent>,
		@Inject(MAT_DIALOG_DATA) public data: ReprintReceiptDialogComponentInput,
		private sharedWrapperService: SharedWrapperService,
		private utilityService: UtilityService,
		private _bilingDataWrapperService: BillingDataWrapperService,
		private _translocoService: TranslocoService
	) {
		super();
	}

	get pdfUrlSize() {
		return this.pdfUrl.length;
	}

	ngOnInit() {
		this.getLanguageEnum();
	}

	public getLanguageEnum() {
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.LANGUAGE_TEMPLATE })
			.pipe(this.pickUntil())
			.subscribe({
				next: response => {
					this.langEnumOption = response ?? [];
					this.selectedLanguage = this.langEnumOption.find(
						element => element.value === (this.data.defaultLanguage ?? LanguageValueEnum.ENGLISH)
					) as any;
					this.previewSelectedPDF();
				}
			});
	}

	public previewSelectedPDF() {
		this.isLoading.set(true);
		this.pdfUrl = [];
		let filters = {
			id: this.data.filters.id,
			language: this.selectedLanguage.id,
			languageName: this.selectedLanguage.value as LanguageValueEnum
		};
		this.data
			.fetchApi(filters)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading.set(false)))
			)
			.subscribe({
				next: (response: any) => {
					for (const res of Array.isArray(response) ? response : [response]) {
						if (!res.data?.pdf) return;

						const pdfBase64 = res.data.pdf;
						const byteCharacters = atob(pdfBase64);
						const byteNumbers = Array.from(byteCharacters).map(char => char.charCodeAt(0));
						const byteArray = new Uint8Array(byteNumbers);
						const blob = new Blob([byteArray], { type: "application/pdf" });
						this.pdfUrl.push(URL.createObjectURL(blob));
					}

					this.getTotalPages();
				},
				error: (err: any) => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	getTotalPages() {
		this.isPdfRendered$.next(false);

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

	nextTemplatePage(): void {
		if (this.selectedPdf + 1 < this.pdfUrlSize) {
			++this.selectedPdf;
			this.getTotalPages();
		}
	}

	prevTemplatePage(): void {
		if (this.selectedPdf > 0) {
			--this.selectedPdf - 1;
			this.getTotalPages();
		}
	}

	firstTemplatePage(): void {
		this.selectedPdf = 0;
		this.getTotalPages();
	}

	lastTemplatePage(): void {
		this.selectedPdf = this.pdfUrlSize - 1;
		this.getTotalPages();
	}

	public languageSelectionChanged(lang: any) {
		this.selectedLanguage = lang;
		this.previewSelectedPDF();
	}

	public printPdf() {
		this.isAddingReprintReason.set(true);

		this._bilingDataWrapperService
			.addReprintReason(this.data.billId, this.reasonControl.value!)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isAddingReprintReason.set(false);
				})
			)
			.subscribe({
				next: res => {
					const successMessage = this._translocoService.translate("add_reprint_reason_successfully", {}, "billing");
					this.utilityService.showSnackBarCloseLabel(successMessage);

					for (const pdfUrl of this.isPrintAll
						? this.pdfUrl
						: [this.pdfUrl.at(this.printIndex !== undefined ? this.printIndex : this.selectedPdf)]) {
						const printWindow = window.open(pdfUrl);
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
				},
				error: error => {
					this.utilityService.displayErrorSnackbar(error);
				}
			});
	}

	public onClose() {
		this.matDialogRef.close();
	}

	public disableBtn(event: any) {
		event.stopPropagation();
	}
}

export interface ReprintReceiptDialogComponentInput {
	billId: number;
	printButtonText$?: Observable<string>;
	title?: string | undefined;
	fetchApi: (filters: { id: number; language: number; languageName: LanguageValueEnum }) => Observable<any>;
	filters: any;
	panelTemplate?: TemplateRef<any>;
	showTemplatePaginator?: boolean;
	heightClass?: string;
	defaultLanguage?: LanguageValueEnum;
}
