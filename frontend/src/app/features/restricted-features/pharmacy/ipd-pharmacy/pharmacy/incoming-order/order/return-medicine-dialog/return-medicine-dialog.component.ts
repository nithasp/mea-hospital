import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormBuilder, FormControl, Validators } from '@angular/forms';
import { TranslocoService } from '@jsverse/transloco';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { IPDPharmacyWrapperService } from '@shared/services/local-services/wrapper/ipd-pharmacy-wrapper.service';
import { BaseComponent } from '@shared/components/base/base.component';

@Component({
  selector: 'app-return-medicine-dialog',
  templateUrl: './return-medicine-dialog.component.html',
  styleUrls: ['./return-medicine-dialog.component.scss']
})
export class ReturnMedicineDialogComponent  extends BaseComponent implements OnInit {
  returnedQuantityControl: FormControl;
  returnNoteControl: FormControl ;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private translocoService: TranslocoService,
    private utilityService: UtilityService,
    private ipdPharmacyWrapperService: IPDPharmacyWrapperService,
    private matDialogRef: MatDialogRef<ReturnMedicineDialogComponent>,
    private fb: FormBuilder
  ) {
    super()
    this.returnedQuantityControl = new FormControl('', [Validators.required, Validators.min(0)]);
    this.returnNoteControl = new FormControl('', [Validators.maxLength(300)]);
  }

  ngOnInit() {
    console.log(this.data);
    console.log({
      returnedQuantity: this.returnedQuantityControl.value,
      returnNote: this.returnNoteControl.value
    });
  }

  returnMedicine() {
    if (this.returnedQuantityControl.invalid || this.returnNoteControl.invalid) {
      return; 
    }

    let payload = {
      type:"medication",
      id:this.data.medicationId,
      return_quantity: this.returnedQuantityControl.value,
      return_message: this.returnNoteControl.value
    };

    this.ipdPharmacyWrapperService.returnMedicion(payload).pipe(this.pickFirstOrUntil()).subscribe((response: any) => {
      const msg= this.translocoService.translate("Order_cancelled_successfully", {}, "ipd");
      this.utilityService.showSnackBarCloseLabel(msg);
      this.closeDialog();
    });
  }

  closeDialog() {
    this.matDialogRef.close();
  }
}
