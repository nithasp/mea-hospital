import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-revert-to-open',
  templateUrl: './revert-to-open.component.html',
  styleUrls: ['./revert-to-open.component.scss']
})
export class RevertToOpenComponent {
  
  
  constructor(
    private matDialogRef: MatDialogRef<RevertToOpenComponent>,
    @Inject(MAT_DIALOG_DATA)
    public data: {category: string, statusId: string, rowData: any }
  ) {
  }

  public onClose() {
    this.matDialogRef.close(false);
  }

  public onRevertToOpen(){
    this.matDialogRef.close(true);
  }
}
