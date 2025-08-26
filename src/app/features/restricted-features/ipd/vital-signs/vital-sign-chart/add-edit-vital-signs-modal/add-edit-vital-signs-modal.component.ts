import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NGX_MASK_CUSTOM_PATTERN } from '@shared/constants/ngx-mask-custom-pattern';
import { VitalSignIpdForm, VitalSignIpdFormModal } from '@shared/models/forms/vital-sign.form';

@Component({
  selector: 'app-add-edit-vital-signs-modal',
  templateUrl: './add-edit-vital-signs-modal.component.html',
  styleUrls: ['./add-edit-vital-signs-modal.component.scss']
})
export class AddEditVitalSignsModalComponent implements OnInit {

  public isLoading:boolean;
  public vitalSingsFormGroup: FormGroup<VitalSignIpdForm>;
  public isEdit: boolean;

	public maskPattern = NGX_MASK_CUSTOM_PATTERN.ALL_CHARACTERS;

  constructor( 
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<AddEditVitalSignsModalComponent>,
    @Inject(MAT_DIALOG_DATA)
		public data: {
      vitalSignFormValue:VitalSignIpdFormModal
      isEditMode: boolean,
      id: number
		}){
      
    }

    ngOnInit(): void {
        this.vitalSingsFormGroup = this.fb.group<VitalSignIpdForm>(new VitalSignIpdForm())
        this.vitalSingsFormGroup.patchValue(this.data.vitalSignFormValue);
        this.setIsEdit();
      }
      public addVitalSigns(){
        if(this.vitalSingsFormGroup.invalid){
          return
        }
        this.dialogRef.close(this.vitalSingsFormGroup.value);
  }

  deleteVitalSign(){
    this.dialogRef.close({isDelete: true});
  }

  private setIsEdit() {
    const vitalSignsValue = this.data.vitalSignFormValue;
    const {
      pain_scale,
      pr,
      rr,
      sp_o2,
      systolic,
      diastolic,
      temp
    } = vitalSignsValue;
  
    this.isEdit = !!pain_scale || !!pr || !!rr || !!sp_o2 || !!systolic || !!diastolic || !!temp;
  }
}
