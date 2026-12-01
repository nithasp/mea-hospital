import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { DeleteDialogWrapperComponent } from '@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component';
import { PdfFileViewerComponent } from '@shared/components/wrapper/pdf-file-viewer/pdf-file-viewer.component';
import { DIALOG_WIDTH, MODAL_WIDTH_SM, TEXT_AREA_MAX_CHARS } from '@shared/constants/utility';
import { createImageSrc } from '@shared/functions';
import { AdmitRequestViewModel, BookedBedViewModel } from '@shared/models/view/admit-request.view';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { LanguagePrintModelComponent } from "@shared/components/feature/language-print-model/language-print-model.component";
import { AdmitRequestWrapperService } from '@shared/services/local-services/wrapper/admit-request-wrapper.service';
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { saveAs } from "file-saver";
import { filter } from 'rxjs';
import { PrintModalComponent } from '@shared/components/feature/print-modal/print-modal.component';
import { LanguageValueEnum } from '@shared/enums/translation-language.enum';
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { IEnumData } from '@shared/models/interfaces/http/IEnumData';

@Component({
  selector: 'app-current-booked-bed',
  templateUrl: './current-booked-bed.component.html',
  styleUrls: ['./current-booked-bed.component.scss']
})
export class CurrentBookedBedComponent extends BaseComponent implements OnChanges,OnInit {

  @Input() isEdit: boolean;
  @Input() admitRequestDetails: AdmitRequestViewModel;
  
  public descMaxChar = TEXT_AREA_MAX_CHARS;
  public bedImageSrc: any;
  public bedDetails: BookedBedViewModel = {} as any;
  public statusForAdmitStatus: Map<string, Status> = new Map(
		Object.entries({
			Pending: "yellow",
			Cancelled: "error",
			BookedBed: "primary",
			Completed: "success"
		})
	);
  public languageOptions: Array<AutoCompleteOption<IEnumData>> = [];
  public currentLanguage: string;

  constructor(
    private sharedWrapperService: SharedWrapperService,
    private matDialog: MatDialog,
    private translocoService: TranslocoService,
    private admitRequestWrapperService: AdmitRequestWrapperService,
    private opdWrapperService: OpdWrapperService
  ) {
    super()
  }
  
  ngOnChanges(changes: SimpleChanges): void {
    if(changes['admitRequestDetails']?.previousValue !== changes['admitRequestDetails']?.currentValue) {
      this.bedDetails = this.admitRequestDetails?.booked_beds?.[0] ?? {} as any;
      this.setUploadedImageSrc();
    }
  }

	ngOnInit() {
    this.getEnumData();
    if(this.translocoService.getActiveLang() === 'en'){
      this.currentLanguage =  'EN'
    }
    if(this.translocoService.getActiveLang() === 'th'){
      this.currentLanguage =  'TH'
    }

    this.translocoService.langChanges$.pipe(this.pickUntil()).subscribe({
			next: lang => {
        if(lang == 'en'){
          this.currentLanguage =  'EN'
        }
        if(lang == 'th'){
          this.currentLanguage =  'TH'
        }
      }
		});
	}

  private setUploadedImageSrc() {
    const bucketId = this.bedDetails?.images?.id;
    if (!bucketId) return;

    this.sharedWrapperService
      .downloadBucketFile("application/pdf", `patient_order/patient_bucket/${bucketId}/download`)
      .subscribe({
        next: res => {
          createImageSrc(res).then(src => {
            this.bedImageSrc = src;         
          });
        }
      });     
  }

  public openDeleteModal(imageId: number,) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate("once_deleted_data_cannot_recovered", {}, "shared"),
					title: this.translocoService.selectTranslate("delete_entry", {}, "shared"),
					deleteActionCallback: () => this.sharedWrapperService.deleteBucketFileParent(imageId),
					successMsg: this.translocoService.translate("deleted_entry_success_msg", {}, "shared")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
          this.bedDetails.images = null as any;
				}
			});
	}

	public openPreviewImage() {
		const dialogRef = this.matDialog.open(PdfFileViewerComponent, {
			width: MODAL_WIDTH_SM,
			hasBackdrop: true,
			data: {
        title: this.translocoService.translate("booked_bed_file_preview", {}, "admissionCenter"),
				fileSource: this.bedImageSrc
			}
		});

		dialogRef.afterClosed().subscribe(result => {});
	}

  public openPrintModal(datas: any) {
		const dialogRef = this.matDialog.open(LanguagePrintModelComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this.printPatientAppointmentReport,
				filters: {
					id: datas.id
				},
        defaultLanguage: LanguageValueEnum.ENGLISH
			}   
		});
	}

  public printPatientAppointmentReport = (filters: { id: number; language: number }) => {
		return this.admitRequestWrapperService.getAdmitBarCode(filters);
	};

  public openBookedBedModal(data:any) {
		const dialogRef = this.matDialog.open(LanguagePrintModelComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this.printBookedBed,
        title: "Print Room booking form",
				filters: {
					id: data.id,
				},
        defaultLanguage: LanguageValueEnum.ENGLISH
			}
		});
	}

  private getEnumData() {
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.LANGUAGE_TEMPLATE })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.languageOptions = res;
				}
			});
	}

  public printBookedBed = (filters: { id: number, language: number }) => {
    return this.admitRequestWrapperService.printBookedBed(filters);
  };
 
  public downloadPdf() {
    if (!this.bedImageSrc) return;
  
    this.sharedWrapperService
      .downloadBucketFile("application/pdf", `patient_order/patient_bucket/${this.bedDetails.images.id}/download`)
      .subscribe({
        next: res => {
          const blob = new Blob([res], { type: 'application/pdf' });
          saveAs(blob, this.bedDetails.images.file_name);
        }
      });
  }

  public printPdf() { 
    const dialogRef = this.matDialog.open(PrintModalComponent, {
      autoFocus: false,
      width: MODAL_WIDTH_SM,
      data: {
        fetchApi: this.printCurrentBook,
        filters: {
          id: this.bedDetails.images.id
        },
        isFromDownload: true
      }
    })

    dialogRef
			.afterOpened()
			.pipe()
			.subscribe(res => dialogRef.componentInstance.previewSelectedPDF());
  }

public printCurrentBook = (filters: any) => {
  return this.sharedWrapperService.getDocuments("application/pdf", `patient_order/patient_bucket/${filters.id}/download`)
};


  
}
