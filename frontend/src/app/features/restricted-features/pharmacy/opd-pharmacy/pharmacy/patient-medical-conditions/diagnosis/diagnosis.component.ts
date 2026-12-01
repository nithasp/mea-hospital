import { AfterViewInit, Component, OnInit } from '@angular/core';
import { BaseComponent } from '@shared/components/base/base.component';
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { finalize } from 'rxjs';
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { DiagnosisViewModel } from '@shared/models/view/examination-note.view';
import { OPDPharmacyStateService } from '@shared/services/local-services/state/opd-pharmacy-state.service';
import { DiagnosisTypeEnum } from "@shared/enums/diagnosis-type.enum";

@Component({
  selector: 'app-diagnosis',
  templateUrl: './diagnosis.component.html',
  styleUrls: ['./diagnosis.component.scss']
})
export class DiagnosisComponent extends BaseComponent implements OnInit {
  
	patientDiagnosisList: DiagnosisViewModel[] = [];
  principalDiagnosisList: any = {parentItem: "", childItems: []};
  preAdmissionComorbidityList: any = {parentItem: "", childItems: []};
  otherDiagnosisList: any = {parentItem: "", childItems: []};

  constructor(
		private opdPharmacyStateService: OPDPharmacyStateService
	) {
		super();
	}

  ngOnInit() {
    this.getDiagnosisData();
  }

  getDiagnosisData() {
    let response = this.opdPharmacyStateService.examinationNoteData;
    this.patientDiagnosisList = response?.diagnosis || [];

    if(response){

      this.patientDiagnosisList.forEach((item: any) => {
        if (item.diagnosis_type_name === DiagnosisTypeEnum.PRINCIPAL_DIAGNOSIS) {
          this.principalDiagnosisList.parentItem = item.medical_parent_code_name;
          this.principalDiagnosisList.childItems.push(item);
        }

        if (item.diagnosis_type_name === DiagnosisTypeEnum.PRE_ADMISSION_DIAGNOSIS_V2) {
          this.preAdmissionComorbidityList.parentItem = item.medical_parent_code_name;
          this.preAdmissionComorbidityList.childItems.push(item);
        }

        if (item.diagnosis_type_name === DiagnosisTypeEnum.OTHER_DIAGNOSIS_V2) {
          this.otherDiagnosisList.parentItem = item.medical_parent_code_name;
          this.otherDiagnosisList.childItems.push(item);
        }
      });
      console.log(  this.principalDiagnosisList ,this.preAdmissionComorbidityList , this.otherDiagnosisList)
    }
	}
}
