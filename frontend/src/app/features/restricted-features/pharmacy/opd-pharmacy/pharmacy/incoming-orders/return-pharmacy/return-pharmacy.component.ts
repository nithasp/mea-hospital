import { Component, Inject, OnInit } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { OPDPharmacyCategoryEnum } from '@shared/enums/phamracy-opd.enum';
import { sumBy } from 'lodash';

@Component({
  selector: 'app-return-pharmacy',
  templateUrl: './return-pharmacy.component.html',
  styleUrls: ['./return-pharmacy.component.scss']
})
export class ReturnPharmacyComponent {

  public returnMessage = new FormControl('');
  public returnQuantity = new FormControl('', [Validators.required]);

  constructor(
    private matDialogRef: MatDialogRef<ReturnPharmacyComponent>,
    @Inject(MAT_DIALOG_DATA)
    public data: { category: string, data: any }
  ) {

  }


  public onReturnMedication() {
    if(this.returnQuantity.invalid){
      return
    }
    const payload = {
      id:this.data.data.order_item_id,
      type: this.data.category,
      return_message:this.returnMessage.getRawValue(),
      return_quantity:this.returnQuantity.getRawValue(),
      total_quantity: this.data.category === OPDPharmacyCategoryEnum.SUPPLY ? this.data.data.supply_quantity : this.data.data.medication_item_quantity
    }
    this.matDialogRef.close(payload);
  }


  get medicationQuantity(){
    const totalQty = sumBy(this.data.data.prescription_item, (item:any) => Number(item.medication_item_quantity ?? 0));
    return totalQty
  } 
    
    

  public onClose() {
    this.matDialogRef.close(false);
  }
}
