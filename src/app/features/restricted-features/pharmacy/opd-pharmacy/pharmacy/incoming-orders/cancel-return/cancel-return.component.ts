import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { OpdPharmacyWrapperService } from '@shared/services/local-services/wrapper/opd-pharmacy-wrapper.service';

@Component({
  selector: 'app-cancel-return',
  templateUrl: './cancel-return.component.html',
  styleUrls: ['./cancel-return.component.scss']
})
export class CancelReturnComponent extends BaseComponent {

  constructor(
    private matDialogRef: MatDialogRef<CancelReturnComponent>,
    private opdPharmacyWrapperService: OpdPharmacyWrapperService,
    @Inject(MAT_DIALOG_DATA)
    public data: {category: string, statusId: string, rowData: any },
    private translocoService: TranslocoService,
    private utilityService: UtilityService,
  ) {
    super()
  }

  public onClose() {
    this.matDialogRef.close(false);
  }

  public onCancelReturn(){
   const  payload = {
        id: this.data.rowData.order_item_id,
        type: this.data.category
    }
    this.opdPharmacyWrapperService.pharmacyReturnCancel(payload).pipe(this.pickFirstOrUntil()).subscribe({
      next: (res) =>{
        let successMessage = this.translocoService.translate("order_cancel_successfully", {}, "pharmacy");
        this.utilityService.showSnackBarCloseLabel(successMessage);
        this.matDialogRef.close(true);     
      },
      error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)  
    })
    this.matDialogRef.close(true);
  }
}
