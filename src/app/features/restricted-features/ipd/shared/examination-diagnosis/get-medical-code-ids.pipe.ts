import { Pipe, PipeTransform } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { DiagnosisForm } from '@shared/models/forms/examination-note.form';

@Pipe({
  name: 'getMedicalCodeIds',
  standalone: true
})
export class GetMedicalCodeIdsPipe implements PipeTransform {

  transform(value: FormArray<FormGroup<DiagnosisForm>>['value'] = []): any {
    return value.length ? value.map((diagnosis) => diagnosis.medical_code_id) : [];
  }

}
