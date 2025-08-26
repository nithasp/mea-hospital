import { AfterViewInit, Component, OnInit } from '@angular/core';
import { BaseComponent } from '@shared/components/base/base.component';
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { finalize, merge, Observable } from 'rxjs';
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { DiagnosisViewModel } from '@shared/models/view/examination-note.view';
import { OPDPharmacyStateService } from '@shared/services/local-services/state/opd-pharmacy-state.service';
import { DiagnosisTypeEnum } from "@shared/enums/diagnosis-type.enum";
import { IPDPharmacyWrapperService } from '@shared/services/local-services/wrapper/ipd-pharmacy-wrapper.service';
import { IPDPharmacyStateService } from '@shared/services/local-services/state/ipd-pharmacy-state.service';
import { IPDPharmacyPatientOrderViewModel } from '@shared/models/view/ipd.pharmacy.orderlist.view';
import { IPatientOrderOutlet } from '@shared/models/interfaces/http/IPatientOrderOutlet';
import { NurseStationJavaViewModel } from '@shared/models/view/nurse-station.view';

@Component({
  selector: 'app-diagnosis',
  templateUrl: './diagnosis.component.html',
  styleUrls: ['./diagnosis.component.scss']
})
export class DiagnosisComponent extends BaseComponent implements OnInit {
  
	patientDiagnosisList: DiagnosisViewModel[] = [];
  public visitOutletObservable$: Observable<IPDPharmacyPatientOrderViewModel | NurseStationJavaViewModel | null>;
  principalDiagnosisList: any = {parentItem: "", childItems: []};
  preAdmissionComorbidityList: any = {parentItem: "", childItems: []};
  otherDiagnosisList: any = {parentItem: "", childItems: []};
  isLoading:boolean = false;
  diagnosisData:any
  patientId: string;
  visitId: string;
  admission_number: any;
  filters:any;
  constructor(
		private opdPharmacyStateService: OPDPharmacyStateService,
    private ipdPharmacyWrapperService: IPDPharmacyWrapperService,
    private ipdPharmacyStateService: IPDPharmacyStateService,
	) {
		super();
	}

  ngOnInit() {
    this.visitOutletObservable$ = merge(
      this.ipdPharmacyStateService._currentIPDVisit$,
      this.ipdPharmacyStateService._currentOutletInfo$
    );
    this.visitOutletListener();
    this.getDiagnosisData();
  }
public getDiagnosisData(): void {
     this.isLoading = true;
     this.filters={
      admission_number:this.admission_number,
     }
     this.ipdPharmacyWrapperService.getDiagnosis(this.filters)
       .pipe(
         finalize(() => this.isLoading = false) 
       )
       .subscribe({
        next: (res: any) => {
          if (res.length > 0) {
            this.chipDataConvertion(res);
          }
        },
        error: (err: any) => {
          console.error('Error fetching data:', err);
        }
      });
  }
 private visitOutletListener() {
  this.visitOutletObservable$.pipe(this.pickUntil()).subscribe((res: any) => {
    if (res) {
      if (res?.visit_id) {
        this.visitId = res?.visit_uuid;
        this.admission_number=res?.admission_number;
        this.getDiagnosisData();
      }
    }
  })
 }
 private chipDataConvertion(responseArray: any[]): void {

  this.patientDiagnosisList = [];
  this.principalDiagnosisList.childItems = [];
  this.preAdmissionComorbidityList.childItems = [];
  this.otherDiagnosisList.childItems = [];

  responseArray.forEach(item => {
    const diagnosisArray = item.diagnosis || [];

    if (diagnosisArray.length > 0) {
      this.patientDiagnosisList.push(...diagnosisArray);

      diagnosisArray.forEach((diagnosisItem: { diagnosis_type_name: any; medical_parent_code_name: any; }) => {
        switch (diagnosisItem.diagnosis_type_name) {
          case DiagnosisTypeEnum.PRINCIPAL_DIAGNOSIS:
            this.principalDiagnosisList.parentItem = diagnosisItem.medical_parent_code_name;
            this.principalDiagnosisList.childItems.push(diagnosisItem);
            break;

          case DiagnosisTypeEnum.PRE_ADMISSION_DIAGNOSIS_V2:
            this.preAdmissionComorbidityList.parentItem = diagnosisItem.medical_parent_code_name;
            this.preAdmissionComorbidityList.childItems.push(diagnosisItem);
            break;

          case DiagnosisTypeEnum.OTHER_DIAGNOSIS_V2:
            this.otherDiagnosisList.parentItem = diagnosisItem.medical_parent_code_name;
            this.otherDiagnosisList.childItems.push(diagnosisItem);
            break;
        }
      });
    }
  });
 }

}
