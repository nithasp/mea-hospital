import { Pipe, PipeTransform } from '@angular/core';
import { IDiagnosis } from '@shared/models/interfaces/http/IAdmitRequest';

@Pipe({
  name: 'diagnosisFormat',
  standalone: true
})
export class DiagnosisFormatPipe implements PipeTransform {

  transform(value: IDiagnosis[] | null) {
    if (!value) return [];

    return value?.map(element => {
      const disease: string = `${element.mas_medical_code_parent_code_id ?? ""} : ${element.mas_medical_code_child_code_id ?? ""} - ${
        element.mas_medical_code_child_regional_name ?? ""
      }`;

      return {
        id: disease,
        value: disease
      };
    }) ?? [];;
  }

}
