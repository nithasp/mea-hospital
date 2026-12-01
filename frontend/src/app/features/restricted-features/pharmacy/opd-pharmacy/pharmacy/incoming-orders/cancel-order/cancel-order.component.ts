import { Component, Inject } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { OPDPharmacyCategoryEnum } from '@shared/enums/phamracy-opd.enum';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { OpdPharmacyWrapperService } from '@shared/services/local-services/wrapper/opd-pharmacy-wrapper.service';

@Component({
  selector: 'app-cancel-order',
  templateUrl: './cancel-order.component.html',
  styleUrls: ['./cancel-order.component.scss']
})
export class CancelOrderComponent extends BaseComponent {
  
  public cancelMessage = new FormControl('', Validators.required);

  constructor(
    private matDialogRef: MatDialogRef<CancelOrderComponent>,
    @Inject(MAT_DIALOG_DATA)
    public data: { category: string,  rowData: any ,isAll: boolean },
    private opdPharmacyWrapperService: OpdPharmacyWrapperService,
    private translocoService: TranslocoService,
    private utilityService: UtilityService,
  ) {
    super()
  }


  onCancel(){
    this.cancelMessage.markAsTouched();
    if (this.cancelMessage.invalid) {
      const msg=this.translocoService.translate("please_provide_reason",{}, "pharmacy")
      this.utilityService.displayErrorSnackbarWithMessage(msg);
      return; 
    }
    if(!this.data.isAll){
      if(this.data.category === 'Supply'){
        const payload = {
            supply_ids: [this.data.rowData.order_item_id],
            medication_ids: [],
            cancel_reason: this.cancelMessage.getRawValue() ?? ''
        }
        this.onCancelPharmacyOrder(payload)
      }
      if(this.data.category === 'Medication'){
        const payload = {
            supply_ids: [],
            medication_ids: [this.data.rowData.order_item_id],
            cancel_reason: this.cancelMessage.getRawValue() ?? ''
        }
        this.onCancelPharmacyOrder(payload)
      }
   
    }
    else {
      const payload = {
        supply_ids: [0],
        medication_ids: [0],
        cancel_reason: this.cancelMessage.getRawValue() ?? ''
    } 
      payload.medication_ids = [];
      payload.supply_ids = [];
      this.data.rowData.map((item:any) => {
          if(item.type === 'medication'){
            payload.medication_ids.push(item.order_item_id)
          }else if(item.type === 'supply'){
            payload.supply_ids.push(item.order_item_id)
          }
      })
      this.onCancelPharmacyOrder(payload)
    }
  }

 private onCancelPharmacyOrder(payload: {medication_ids:number[] , supply_ids:number[], cancel_reason:string}){
    this.opdPharmacyWrapperService.pharmacyOrderCancel(payload).pipe(this.pickFirstOrUntil()).subscribe({
      next: (res) =>{
        let successMessage = this.translocoService.translate("order_cancel_successfully", {}, "pharmacy");
        if(!this.data.isAll){
           successMessage = this.translocoService.translate("order_cancel_successfully", {}, "pharmacy");
        }
        this.utilityService.displayErrorSnackbarWithMessage(successMessage)
        this.matDialogRef.close(true);     
      },
      error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
    })
  }

  onClose(){
    this.matDialogRef.close(false)
  }
}
