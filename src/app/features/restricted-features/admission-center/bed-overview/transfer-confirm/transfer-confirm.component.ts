import { Component, EventEmitter, Inject, Input, OnInit, Output } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BedOccupancyEnum } from "@shared/enums/admit-request.enum";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { finalize } from "rxjs/operators";

@Component({
  selector: 'app-transfer-confirm',
  templateUrl: './transfer-confirm.component.html',
  styleUrls: ['./transfer-confirm.component.scss']
})
export class TransferConfirmComponent extends BaseComponent implements OnInit {
  public currentBedDetail: any; //WardSetupBedViewModel
  public newBedDetail: any;
  public bedStatusEnum = BedOccupancyEnum;
  public statusEnum = StatusEnum;
  inputWithValue = new FormControl("");
  public showActiveItems = new FormControl<boolean>(false);
  public bookedBedDetail: any;
  public admitDetail: any;
  public isLoading: boolean = false;

  constructor(
    private activatedRoute: ActivatedRoute,
    private translocoService: TranslocoService,
    private matDialogRef: MatDialogRef<TransferConfirmComponent>,
    private utilityService: UtilityService,
    private sharedWrapperService: SharedWrapperService,
    private wardSetupServices: WardSetupWrapperService,
    private router: Router,
    @Inject(MAT_DIALOG_DATA)
    public data: {
      hasHoldBed: boolean;
      currentBed: any;
      newBed: any;
      patientDetails: any;
      admitBedDetails: any;
    }
  ) {
    super();
  }

  ngOnInit(): void {
    console.log(this.data, "data");

    //Set current bed 
    this.data.currentBed.booked_beds.forEach((ele: any, index: number) => {
      if (ele.bed_info.bed_status.name === this.bedStatusEnum.OCCUPIED) {
        this.currentBedDetail = this.data.currentBed.booked_beds[index].bed_info;
        this.bookedBedDetail = this.data.currentBed.booked_beds[index]
      }
    });

    this.newBedDetail = this.data.newBed;
    this.admitDetail = this.data.admitBedDetails.id

  }

  showActiveItemToggle() {
    console.log(this.showActiveItems.value);

  }

  onClose() {
    this.matDialogRef.close()
  }

  onTransfer() {
    this.isLoading = true;    
    let payload = {
      bed_id: this.newBedDetail.bed_id,
      note: this.inputWithValue.value,
      current_bed_id: this.bookedBedDetail.id,
      is_hold: this.showActiveItems.value ? 1 : 0
    }
    console.log(payload);
    if (payload) {
      console.log(payload, "2mkrnfjk");
      delete payload.current_bed_id;
      const successMsg = this.translocoService.translate("Bed_Transfer_Completed", {}, "admissionCenter")
      this.wardSetupServices.transferToBed(this.admitDetail, payload).pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			).subscribe({
        next: result => {
          this.utilityService.showSnackBarCloseLabel(successMsg);
          this.matDialogRef.close();
          this.router.navigateByUrl(`admission-center/bed-overview/bed-list`);
        },
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
      });
    }
  }
}
