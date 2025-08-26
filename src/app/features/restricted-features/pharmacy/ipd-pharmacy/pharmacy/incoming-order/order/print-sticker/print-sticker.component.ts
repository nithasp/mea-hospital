import { Component, Inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { LanguageEnum } from '@shared/enums/translation-language.enum';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { IPDPharmacyWrapperService } from '@shared/services/local-services/wrapper/ipd-pharmacy-wrapper.service';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { PdfViewerComponent, } from "ng2-pdf-viewer";
import { finalize } from 'rxjs';
@Component({
  selector: 'app-print-sticker',
  templateUrl: './print-sticker.component.html',
  styleUrls: ['./print-sticker.component.scss']
})
export class PrintStickerComponent extends BaseComponent implements OnInit {
  
	@ViewChild("pdfViewerComp", { static: false }) pdfViewerComponent: PdfViewerComponent;

  public sanitizedPdfUrl: SafeResourceUrl;
  public pdfUrl: string;
  public pdfSrc: Uint8Array;
  public selectedPdfIndex: number = 0;
  public totalPages: number = 1;
  public currentPage: number = 1;
  public showPrintLang: boolean = false;
  public langEnumOption: Array<AutoCompleteOption<any>> = [] as any;
  public selectedLanguage: { id: number, value: string, data?: any } = {} as any;
  public base64Array: any = [];
  public sticker:any [];
  public currentSelectedLang: string = LanguageEnum.ENGLISH;
  public languageEnum = LanguageEnum;
  constructor(
    private matDialogRef: MatDialogRef<PrintStickerComponent>,
    private ipdPharmacyWrapperService: IPDPharmacyWrapperService,
    private utilityService: UtilityService,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private sanitizer: DomSanitizer,
    private translocoService: TranslocoService,
  ) {
    super()
  }


  public onClose() {
    this.matDialogRef.close();
  }

  public changeLanguage(language: string) {
    this.currentSelectedLang = language;
    this.sticker = [];
    if(this.data.medicationIds?.length > 0){
      this.getMedicationSticker();
    }
    if(this.data.supplyIds?.length > 0){
      this.getSupplySticker();
    }
	}

  ngOnInit(): void {
    this.sticker = []
    if(this.data.medicationIds?.length > 0){
      this.getMedicationSticker()
    }
    if(this.data.supplyIds?.length > 0){
      this.getSupplySticker()
    }
    if(this.translocoService.getActiveLang() !== 'en'){
      this.currentSelectedLang = LanguageEnum.THAI
    }
  }

  getMedicationSticker(){
    const filter = {
      th_lang: this.currentSelectedLang === LanguageEnum.THAI,
      medications:this.data.medicationIds.toString()
    }
    this.ipdPharmacyWrapperService.getMedicationPrintSticker(filter).pipe(this.pickFirstOrUntil())
    .subscribe({
      next: (res) =>{
        this.sticker.push(...Object.values(res.data));
        this.previewSelectedPDF(this.sticker[this.selectedPdfIndex]['Data: ']);
      }, 
      error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
    })
  }

  getSupplySticker(){
    const filter = {
      th_lang: this.currentSelectedLang === LanguageEnum.THAI,
      supply:this.data.supplyIds.toString()
    }
    this.ipdPharmacyWrapperService.getSupplyPrintSticker(filter).pipe(this.pickFirstOrUntil()).subscribe({
      next: (res) =>{
          this.sticker.push(...Object.values(res.data));
          this.previewSelectedPDF(this.sticker[this.selectedPdfIndex]['Data: ']);
          this.getTotalPages()
      }, 
      error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
    })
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
    this.sticker.map((item:any) => {
      const byteCharacters = atob(item['Data: ']);
      const byteNumbers = Array.from(byteCharacters).map(char => char.charCodeAt(0));
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: "application/pdf" });
      allPdfBlobs.push(blob);
      if (allPdfBlobs.length > 0) {
        const combinedBlob = new Blob(allPdfBlobs, { type: "application/pdf" });
        const combinedPdfUrl = URL.createObjectURL(combinedBlob);
        this.printPdf(combinedPdfUrl);
      }
    })
  }

  public printPdf(pdfUrl: string = this.pdfUrl) {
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

  public previewSelectedPDF(base64:any) {
    const byteCharacters = atob(base64);
    const byteNumbers = Array.from(byteCharacters).map(char => char.charCodeAt(0));
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: "application/pdf" });
    this.pdfUrl = URL.createObjectURL(blob);
    this.sanitizedPdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.pdfUrl + "#navpanes=0&#view=FitH");
  }
}


