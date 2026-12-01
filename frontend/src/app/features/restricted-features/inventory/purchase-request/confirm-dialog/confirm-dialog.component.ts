import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.component.html',
  styleUrl: './confirm-dialog.component.scss',
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryPurchaseRequest" }]
})
export class ConfirmDialogComponent {
  public status = StatusEnum;
  constructor(
    private matDialogRef: MatDialogRef<ConfirmDialogComponent>,
  ){}

  onConfirmClicked(){
    this.matDialogRef.close(true);
  }

  onCloseClicked(){
    this.matDialogRef.close(false);
  }
}
