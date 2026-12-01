import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { BaseComponent } from '@shared/components/base/base.component';

@Component({
  selector: 'app-quantity-confirm-dialog',
  templateUrl: './quantity-confirm-dialog.component.html',
  styleUrls: ['./quantity-confirm-dialog.component.scss']
})
export class QuantityConfirmDialogComponent extends BaseComponent{


  constructor(
		@Inject(MAT_DIALOG_DATA)
		public data: {
			maximumQuantity: number;
		}
	) {
		super();
	}
}
