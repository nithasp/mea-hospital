import { Component, Inject, Input, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-note-view',
  templateUrl: './note-view.component.html',
  styleUrls: ['./note-view.component.scss']
})
export class NoteViewComponent  {
  

  constructor(
    private matDialogRef: MatDialogRef<NoteViewComponent>,
    @Inject(MAT_DIALOG_DATA)
    public data: {note: string, }
  ) {
  }

  public onClose() {
    this.matDialogRef.close(false);
  }

}
