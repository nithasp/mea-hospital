import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, } from '@angular/material/dialog';
import { AddEventIpdsForm, AddEventIpdsFormModal } from '@shared/models/forms/vital-sign.form';
import { IEnumData } from '@shared/models/interfaces/http/IEnumData';
import { AddEventIpdsViewModal } from '@shared/models/view/vital-sign.view';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';

@Component({
  selector: 'app-add-edit-event-modal',
  templateUrl: './add-edit-event-modal.component.html',
  styleUrls: ['./add-edit-event-modal.component.scss']
})
export class AddEditEventModalComponent implements OnInit {

  public isLoading: boolean;
  public vitalSingEventFormGroup: FormGroup<AddEventIpdsForm>;
  public eventNoteLabel:string;
  public selectedEventName: string;
  public eventOption: Array<AutoCompleteOption<IEnumData>>

  constructor(
    private dialogRef: MatDialogRef<AddEditEventModalComponent>,
    private fb: FormBuilder,
    @Inject(MAT_DIALOG_DATA)
		public data: {
			isEditMode: boolean;
			id: number;
      eventIpdFormValue: AddEventIpdsFormModal,
      eventOption: Array<AutoCompleteOption<IEnumData>>
		}
  ){

  }

  ngOnInit(): void {
      this.initializeForm();
      this.eventOption = this.data.eventOption;
      this.selectedEventName = 'Input ' + this.data.eventIpdFormValue.event_id_name?.toString();
  }

  private initializeForm() {
      this.vitalSingEventFormGroup = this.fb.group<AddEventIpdsForm>(new AddEventIpdsForm());
      this.vitalSingEventFormGroup.patchValue(this.data.eventIpdFormValue);
  }

  public eventTypeChanges(data:AutoCompleteOption<any>){
    this.vitalSingEventFormGroup.controls.event_id_name.setValue(data.value.toString());
    if(data.value === 'no event'){
      this.vitalSingEventFormGroup.controls.note.setValue(null);
    }else {
      this.selectedEventName = 'Input ' + data.value.toString();
      this.vitalSingEventFormGroup.controls.event_id_name.setValue(data.value.toString());
    }
  }

  addVitalEvent(){
    if(this.vitalSingEventFormGroup.invalid){
      return; 
    }
    if(this.vitalSingEventFormGroup.controls.event_id_name.value === 'no event'){
      return;
    }
    this.dialogRef.close(this.vitalSingEventFormGroup.value);
  }

  deleteEvent(){
    this.dialogRef.close({isDelete: true});
  }
}
