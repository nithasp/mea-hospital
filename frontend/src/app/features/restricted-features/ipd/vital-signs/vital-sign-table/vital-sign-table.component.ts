import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { NGX_MASK_CUSTOM_PATTERN } from '@shared/constants/ngx-mask-custom-pattern';
import { VitalSignIpdForm, VitalSignIpdFormattedFormArray } from '@shared/models/forms/vital-sign.form';
import moment from 'moment';

@Component({
  selector: 'app-vital-sign-table',
  templateUrl: './vital-sign-table.component.html',
  styleUrls: ['./vital-sign-table.component.scss']
})
export class VitalSignTableComponent  {

  @Input()  vitalSignIpdFormArray: FormGroup<VitalSignIpdFormattedFormArray>;
  
  
  constructor(
    private fb: FormBuilder
    ){
      
    }
    
  public maskPattern = NGX_MASK_CUSTOM_PATTERN.ALL_CHARACTERS;
  public _dummyFormControl = new FormControl(134);
  public _dummyFormControl2 = new FormControl(135);
  public currentSelectedId: string;

  public isEdit(selectedId: string = ''){
    if(selectedId && this.currentSelectedId){
      if(this.currentSelectedId === selectedId){
        return true; 
      }else {
        return false;
      }
    }else {
      return false;
    }

  }

  public onEditClicked(selectedId: string = '', isDisabled:boolean | null){
    if(isDisabled){
      return
    }
    this.currentSelectedId = selectedId
      this.isEdit(selectedId)
  }

  public onBlurEdit(isValid:boolean){
    if(!isValid){
      this.currentSelectedId = '';
      this.isEdit();
    }
  }
}
