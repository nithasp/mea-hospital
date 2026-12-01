
import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { DeleteDialogWrapperComponent } from '@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component';
import { PdfFileViewerComponent } from '@shared/components/wrapper/pdf-file-viewer/pdf-file-viewer.component';
import { DIALOG_WIDTH,  MODAL_HEIGHT_SM, MODAL_WIDTH, MODAL_WIDTH_SM, TEXT_AREA_MAX_CHARS } from '@shared/constants/utility';
import { createImageSrc } from '@shared/functions';
import { AdmitRequestViewModel, BookedBedViewModel } from '@shared/models/view/admit-request.view';
import { WardSetupBedViewModel } from '@shared/models/view/ward-setup-bed.view';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { BedOccupancyEnum } from "@shared/enums/admit-request.enum";
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';
import { TransferBedListComponent } from '../transfer-bed-list/transfer-bed-list.component';
import { WardSetupWrapperService } from '@shared/services/local-services/wrapper/ward-setup-wrapper.service';
import { ReleaseBedDialogComponent } from '../../release-bed-dialog/release-bed-dialog.component';
import { TransferConfirmComponent } from '../../transfer-confirm/transfer-confirm.component';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { Router } from '@angular/router';
import { LanguagePrintModelComponent } from '@shared/components/feature/language-print-model/language-print-model.component';
import { AdmitRequestWrapperService } from '@shared/services/local-services/wrapper/admit-request-wrapper.service';

@Component({
  selector: 'app-current-bed-detail',
  templateUrl: './current-bed-detail.component.html',
  styleUrls: ['./current-bed-detail.component.scss']
})
export class CurrentBedDetailComponent extends BaseComponent implements OnChanges, OnInit {

  @Input() isEdit: boolean;
  @Input() admitRequestDetails: AdmitRequestViewModel;
  @Input() currentBedDetail: WardSetupBedViewModel;

  public descMaxChar = TEXT_AREA_MAX_CHARS;
  public bedImageSrc: any;
  public bedDetails: BookedBedViewModel = {} as any;
  public bedStatusEnum = BedOccupancyEnum;
  public statusEnum = StatusEnum;
  public admissionHasHoldBed: boolean = false;

  constructor(
    private sharedWrapperService: SharedWrapperService,
    private matDialog: MatDialog,
    private translocoService: TranslocoService,
    private utilityService: UtilityService,
    private wardSetupWrapperService: WardSetupWrapperService,
    private router: Router,
		private admitRequestWrapperService: AdmitRequestWrapperService,
  ) {
    super()
  }

  ngOnChanges(changes: SimpleChanges): void {
    if(changes['admitRequestDetails']?.previousValue !== changes['admitRequestDetails']?.currentValue) {
      this.bedDetails = this.admitRequestDetails?.booked_beds?.[0] ?? {} as any;
      this.setUploadedImageSrc();
    }
  }

  ngOnInit(): void {
  }

  checkAdmissionHasHoldBed(){
    if(this.admitRequestDetails && this.admitRequestDetails.id)
    this.wardSetupWrapperService.bedHoldCheck(this.admitRequestDetails.id)
      .pipe(this.pickFirstOrUntil())
      .subscribe((res) => {
        this.admissionHasHoldBed = res;
      });
  }

  private setUploadedImageSrc() {
    const bucketId = this.bedDetails?.images?.id;
    if (!bucketId) return;

    this.sharedWrapperService
      .downloadBucketFile("application/pdf", `patient_order/patient_bucket/${bucketId}/download`)
      .pipe(this.pickFirstOrUntil())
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
          this.bedDetails = {} as any;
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

		dialogRef.afterClosed().pipe(this.pickFirstOrUntil()).subscribe(result => {});
	}

  public transferBed(admitBedDetails:AdmitRequestViewModel){

    this.checkAdmissionHasHoldBed();
    let roomTypeIds:any = []
    let wardIds:any = []
    admitBedDetails.room_types.forEach(element => {
      roomTypeIds.push(element?.id)
    });

    admitBedDetails.ward_infos.forEach(element => {
      wardIds.push(element.ward.id)
    });

    this.matDialog.open(TransferBedListComponent, {
      autoFocus: false,
      width: MODAL_WIDTH,
      height: MODAL_HEIGHT_SM,
      panelClass: "transfer-bed",
      data: {
        selectedWardIds: wardIds,
        selectedRoomIds: roomTypeIds,
        currentBedDetails: admitBedDetails
      }
    })
    .afterClosed()
    .pipe(this.pickFirstOrUntil())
    .subscribe((res) => {
      if(res) {
        this.matDialog.open(TransferConfirmComponent, {
          autoFocus: false,
          width: MODAL_WIDTH,
          panelClass: "transfer-confirm",
          data: {
            hasHoldBed : this.admissionHasHoldBed,
            currentBed: res.currentBed,
            newBed: res.newBed,
            patientDetails: this.currentBedDetail.admission_info,
            admitBedDetails: admitBedDetails
          }
        })
          // .afterClosed()
          // .pipe(this.pickFirstOrUntil())
          // .subscribe((response) => {
          //   console.log(response, "1");

          //   if (response) {
          //     console.log(response, "2");

          //     delete response.current_bed_id;
          //     const successMsg =  this.translocoService.translate("Bed_Transfer_Completed", {}, "admissionCenter")
          //     this.wardSetupWrapperService.transferToBed(admitBedDetails.id, response).subscribe(result => {
          //       this.utilityService.showSnackBarCloseLabel(successMsg);
          //       this.router.navigateByUrl(`admission-center/bed-overview/bed-list`);
          //     });
          //   }
          // });
      }

    });
  }

  public releaseBed(data: any) {
    const releaseBed = data?.booked_beds.find((element:any) => element.bed_info?.bed_status.name === this.bedStatusEnum.HOLD);
		this.matDialog
			.open(ReleaseBedDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate("are_you_sure_release_bed", {}, "admissionCenter"),
					title: this.translocoService.selectTranslate("release_bed", {}, "admissionCenter"),
          icon:'warning-rounded',
					deleteActionCallback: () => this.wardSetupWrapperService.releaseFromBed(releaseBed.id,{}),
          confirmText: 'Release',
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: any) => {
          if(response){
          const successMsg =  this.translocoService.translate("Bed_Released_Successfully", {}, "admissionCenter")
          this.utilityService.showSnackBarCloseLabel(successMsg);
          this.router.navigateByUrl(`admission-center/bed-overview/bed-list`);
				}
      }
			});
	}

	public printPatientAppointmentReport = (filters: { id: number; language: number }) => {
		return this.admitRequestWrapperService.getAdmitBarCode(filters);
	};

	public openPrintModal() {
		const dialogRef = this.matDialog.open(LanguagePrintModelComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this.printPatientAppointmentReport,
				filters: {
					id: this.admitRequestDetails.id
				}
			}
		});
	}
}
