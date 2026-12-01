import { BehaviorSubject, finalize, Observable } from "rxjs";
import { PdfViewerComponent, PdfViewerModule } from "ng2-pdf-viewer";

import { CommonModule } from "@angular/common";
import { ChangeDetectorRef, Component, Inject, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { LanguageValueEnum } from "@shared/enums/translation-language.enum";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderComponent } from "@ui/loaders/loader/loader.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	standalone: true,
	selector: "app-language-print-model",
	templateUrl: "./language-print-model.component.html",
	styleUrls: ["./language-print-model.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }],
	imports: [
		CommonModule,
		TranslocoModule,
		ButtonComponent,
		IconComponent,
		LoaderComponent,
		ModalComponent,
		PdfViewerModule,
		MatMenuModule
	]
})
export class LanguagePrintModelComponent extends BaseComponent implements OnInit {
	@ViewChild("pdfViewerComp", { static: false }) pdfViewerComponent: PdfViewerComponent;

	public langEnumOption: Array<AutoCompleteOption<any>> = [] as any;

	public pdfUrl: Array<string> = [];
	public isLoading = false;
	public selectedLanguage: { id: number; value: string } = {} as any;

	public totalPages: number = 1;
	public currentPage: number = 1;
	public selectedPdf: number = 0;
	public printIndex: number | undefined = undefined;
	public isPdfRendered$: BehaviorSubject<boolean> = new BehaviorSubject(false);
	public isPrintAll: boolean = true;

	constructor(
		private matDialogRef: MatDialogRef<LanguagePrintModelComponent>,
		@Inject(MAT_DIALOG_DATA) public data: LanguagePrintModelComponentInput,
		private sharedWrapperService: SharedWrapperService,
		private utilityService: UtilityService,
    private cdr: ChangeDetectorRef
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
		this.isLoading = true;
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
				finalize(() => {
					this.isLoading = false;
          this.cdr.markForCheck();
				})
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
	}

	public onClose() {
		this.matDialogRef.close();
	}

	public disableBtn(event: any) {
		event.stopPropagation();
	}
}

export interface LanguagePrintModelComponentInput {
	printButtonText$?: Observable<string>;
	title?: string | undefined;
	fetchApi: (filters: { id: number; language: number; languageName: LanguageValueEnum }) => Observable<any>;
	filters: any;
	panelTemplate?: TemplateRef<any>;
	showTemplatePaginator?: boolean;
	heightClass?: string;
	defaultLanguage?: LanguageValueEnum;
}
