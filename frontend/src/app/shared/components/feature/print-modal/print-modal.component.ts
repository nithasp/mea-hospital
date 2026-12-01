import { finalize } from "rxjs";
import { PdfViewerComponent, PdfViewerModule } from "ng2-pdf-viewer";

import { CommonModule } from "@angular/common";
import { Component, Inject, OnInit, ViewChild } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { DomSanitizer, SafeResourceUrl } from "@angular/platform-browser";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ButtonComponent } from "@ui/button/button.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderComponent } from "@ui/loaders/loader/loader.component";
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { MatMenuModule } from "@angular/material/menu";
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';
import { LanguageValueEnum } from "@shared/enums/translation-language.enum";

@Component({
	standalone: true,
	selector: "app-print-modal",
	templateUrl: "./print-modal.component.html",
	styleUrls: ["./print-modal.component.scss"],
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
export class PrintModalComponent extends BaseComponent implements OnInit {
	@ViewChild("pdfViewerComp", { static: false }) pdfViewerComponent: PdfViewerComponent;

	public sanitizedPdfUrl: SafeResourceUrl;
	public pdfUrl: string | SafeResourceUrl;
	pdfSrc: Uint8Array;
	public isLoading = false;
	public selectedPdfIndex: number;
	public totalPages: number = 1;
	public currentPage: number = 1;
	public showPrintLang: boolean = false;
  public langEnumOption: Array<AutoCompleteOption<any>> = [] as any;
  public selectedLanguage: { id: number, value: string, data?:any } = {} as any;

	constructor(
		private matDialogRef: MatDialogRef<PrintModalComponent>,
		@Inject(MAT_DIALOG_DATA) public data: any,
		private sanitizer: DomSanitizer,
		private utilityService: UtilityService,
    private sharedWrapperService: SharedWrapperService,
		private translocoService: TranslocoService,
	) {
		super();
	}

	ngOnInit() {
		if (!this.data?.printMenus) this.data.printMenus = [];
		this.selectedPdfIndex = this.data.printMenus?.[0]?.id;
		this.data.showPrintAll = this.data?.showPrintAll ?? this.data?.printMenus.length ? true : false;
    this.getLanguageEnum();
	}

  public getLanguageEnum() {
    this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.LANGUAGE_TEMPLATE })
      .pipe(this.pickUntil())
      .subscribe({
        next: response => {
          this.langEnumOption = response ?? [];

					const currentLang = this.translocoService.getActiveLang();

					if(currentLang) {
						this.selectedLanguage = this.langEnumOption.find(row => (row.value as string).toLocaleLowerCase() === (currentLang as string).toLocaleLowerCase()) as any;
					} else {
						this.selectedLanguage = this.langEnumOption[0] as any;
					}
          this.previewSelectedPDF();
        }
      });
  }

	public previewSelectedPDF() {
		this.isLoading = true;
    this.showPrintLang = this.data?.showPrintLang;
    if(this.selectedLanguage.value===LanguageValueEnum.ENGLISH){
      this.data.filters.th_lang= false;
    } else {
      this.data.filters.th_lang= true;
    }
		this.data.filters.selected_id = this.selectedPdfIndex;
    this.unsubscribeSubscriptionList();
		this.subscriptionList = this.data
			.fetchApi(this.data.filters, this.data.module)
			.pipe(
				this.pickFirstOrUntil(),
			)
			.subscribe({
				next: (response: any) => {
          let  pdfBase64;
          if(!this.data.isFromDownload && response.data?.pdf){
             this.isFormPrintApi(response.data.pdf);
          }
          if(this.data.isFromDownload && response){
            this.isFromDownlaodApi(response);
          }


					this.getTotalPages();
				},
				error: (err: any) => this.utilityService.displayErrorSnackbarWithMessage(err.error.data),
        complete: () => {
          this.isLoading = false;
        }
			});
	}

  isFormPrintApi(pdfData:any){
    const byteCharacters = atob(pdfData);
    const byteNumbers = Array.from(byteCharacters).map(char => char.charCodeAt(0));
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: "application/pdf" });
    this.pdfUrl = URL.createObjectURL(blob);
  }

  isFromDownlaodApi(pdfData:any){
    this.pdfUrl = URL.createObjectURL(pdfData);
  }
  public languageSelectionChanged(lang: any) {
    this.selectedLanguage = lang;
    this.previewSelectedPDF();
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

	public printAllPdf() {
		const allPdfBlobs: BlobPart[] | undefined = [];

		for (const eachMenu of this.data.printMenus) {
			this.isLoading = true;

			if(this.selectedLanguage.value===LanguageValueEnum.ENGLISH){
				this.data.filters.th_lang= false;
			} else {
				this.data.filters.th_lang= true;
			}
			this.data.filters.selected_id = this.selectedPdfIndex;

			this.data
				.fetchApi(this.data.filters)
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
						allPdfBlobs.push(blob);

						if (allPdfBlobs.length === this.data.printMenus.length) {
							const combinedBlob = new Blob(allPdfBlobs, { type: "application/pdf" });
							const combinedPdfUrl = URL.createObjectURL(combinedBlob);
							this.printPdf(combinedPdfUrl);
						}
					},
					error: (err: any) => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
				});
		}
	}

	public printPdf(pdfUrl: string | SafeResourceUrl = this.pdfUrl) {
		const printWindow = window.open(pdfUrl as string);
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
}
