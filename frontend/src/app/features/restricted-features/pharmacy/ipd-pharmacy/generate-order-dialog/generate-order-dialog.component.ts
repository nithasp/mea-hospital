import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslocoService } from '@jsverse/transloco';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { IPDPharmacyWrapperService } from '@shared/services/local-services/wrapper/ipd-pharmacy-wrapper.service';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-generate-order-dialog',
  templateUrl: './generate-order-dialog.component.html',
  styleUrls: ['./generate-order-dialog.component.scss']
})
export class GenerateOrderDialogComponent {
  currentWardName: any;
  currentWardId:any;
  Loading: boolean=false;
  
  constructor(
  @Inject(MAT_DIALOG_DATA) public data: any,
  private translocoService: TranslocoService,
  private utilityService: UtilityService,
  private ipdPharmacyWrapperService: IPDPharmacyWrapperService,
  private matDialogRef: MatDialogRef<GenerateOrderDialogComponent>,
) {
  this.currentWardName = this.data.currentWard;
  this.currentWardId=this.data.ward_id;
  }
  ngOnInit(){

  }

generateOrder(){
  let payload: any = {
    ward_id: this.currentWardId,
  };
  this.ipdPharmacyWrapperService
		.generateNewOrder(payload)
		.pipe(
			finalize(() => (this.Loading = false))
		)
		.subscribe({
			next: res => {
       const msg = this.translocoService.translate("order_generated_successfully", {}, "pharmacy");
				this.utilityService.showSnackBarCloseLabel(msg);
				this.closeDialog(true);
			},
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
		});
	}
  closeDialog(isGeneratedOrder: boolean = false) {
		this.matDialogRef.close(isGeneratedOrder);
	}
}

