import { AfterViewInit, Component, OnInit } from '@angular/core';
import { BaseComponent } from '@shared/components/base/base.component';
import { AllergyViewModel } from '@shared/models/view/patient-health-status.view';
import { ITableColumn } from '@ui/tables/generic-table/model/generic-table.model';
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { MODAL_WIDTH, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { PatientHealthStatusWrapperService } from '@shared/services/local-services/wrapper/patient-health-status-wrapper.service';
import { Observable, finalize, merge } from 'rxjs';
import { PatientOrderViewModel } from '@shared/models/view/patient-order.view';
import { IPatientOrderOutlet } from '@shared/models/interfaces/http/IPatientOrderOutlet';
import { OPDPharmacyStateService } from '@shared/services/local-services/state/opd-pharmacy-state.service';
import { PatientMedicalDetailsDialogComponent } from 'src/app/features/restricted-features/opd/opd-patient/opd-patient-list/patient-medical-details-dialog/patient-medical-details-dialog.component';
import { PatientDetailDrawerEnum } from '@shared/enums/patient-detail-drawer.enum';
import { MatDialog } from '@angular/material/dialog';
import { IPDPharmacyWrapperService } from '@shared/services/local-services/wrapper/ipd-pharmacy-wrapper.service';
import { IPDPharmacyStateService } from '@shared/services/local-services/state/ipd-pharmacy-state.service';
import { IPDPharmacyPatientOrderViewModel } from '@shared/models/view/ipd.pharmacy.orderlist.view';
import { OpdPharmacyWrapperService } from '@shared/services/local-services/wrapper/opd-pharmacy-wrapper.service';
import { NurseStationJavaViewModel } from '@shared/models/view/nurse-station.view';


@Component({
  selector: 'app-allergy',
  templateUrl: './allergy.component.html',
  styleUrls: ['./allergy.component.scss']
})
export class AllergyComponent extends BaseComponent implements OnInit, AfterViewInit {

  public columns: any[] = [];
  public patientAllergyList: AllergyViewModel[] = []
  public isLoading: boolean = false;
  public totalItems: number = 0;
  public pageNumber: number = 1;
  public visitOutletObservable$: Observable<IPDPharmacyPatientOrderViewModel | NurseStationJavaViewModel | null>;
  public visitUUID: string;
  public patientUUID: string;
  public patientDetailDrawerEnum = PatientDetailDrawerEnum;
  public iconForPriority: Map<string, string> = new Map(
    Object.entries({
      Mild: "priority-normal",
      Normal: "priority-normal",
      Moderate: "priority-urgent",
      Urgent: "priority-urgent",
      Fatal: "priority-emergency",
      Emergency: "priority-emergency",
      Urgency : "priority-emergency",
      Severe: "priority-emergency"
    })
  );

  public iconForStatus: Map<string, string> = new Map(
    Object.entries({
      Confirmed: "check-guard"
    })
  );

  public statusForPriority: Map<string, string> = new Map(

    Object.entries({
      Normal: 'accent',
      Urgency: 'yellow',
      Emergency: 'error',
      Mild: 'primary',
      Moderate: 'yellow',
      Severe: 'severe',
      Fatal: 'error'
    })
  );

  constructor(
    private translocoService: TranslocoService,
    private utilityService: UtilityService,
    private ipdPharmacyStateService: IPDPharmacyStateService,
    private matDialog: MatDialog,
    private ipdPharmacyWrapperService: IPDPharmacyWrapperService,
  ) {
    super();
  }

  ngOnInit() {
    this.visitOutletObservable$ = merge(
      this.ipdPharmacyStateService._currentIPDVisit$,
      this.ipdPharmacyStateService._currentOutletInfo$
    );
    this.visitOutletListener();
    this.allergyViewInfoListener();
  }

  ngAfterViewInit() {
    setTimeout(() => {
      this.setTableConfig();
      this.getPatientAllergy();
    }, TABLE_LOAD_DELAY);
  }

  private visitOutletListener() {
    this.visitOutletObservable$.pipe(this.pickUntil()).subscribe((res: any) => {
      if (res) {
        if (res?.visit_id) {
          this.visitUUID = res?.visit_uuid;
          this.patientUUID = res?.patient_uuid;
          this.getPatientAllergy()       ;
        }
      }
    })
  }

  private allergyViewInfoListener() {
    this.ipdPharmacyStateService._toggleAllergyView
      .pipe(this.pickUntil()).subscribe((res) => {
        if (res === 'toggleView')
          this.patientMedicalDetailModal();
      })
  }

  private setTableConfig() {
    this.columns = [
        {
          columnLabel: this.translocoService.selectTranslate("generic_name", {}, "pharmacy"),
          valueFieldPath: ["masGenericName","generic_name"],
          fieldId: "drugname",
          width: "15%",
        },
      {
        columnLabel: this.translocoService.selectTranslate("symptoms", {}, "pharmacy"),
        valueFieldPath: ["symptoms"],
        fieldId: "symptoms",
        width: "20%"
      },
      {
        columnLabel: this.translocoService.selectTranslate("severity", {}, "pharmacy"),
        valueFieldPath: ["orderSeverity", "severity_type"],
        fieldId: "severity",
        width: "20%"
      },
      {
        columnLabel: this.translocoService.selectTranslate("allergy_status", {}, "pharmacy"),
        valueFieldPath: ["displayAllergyStatus"],
        fieldId: "displayAllergyStatus",
        width: "20%"
      },
      {
        columnLabel: this.translocoService.selectTranslate("by", {}, "pharmacy"),
        valueFieldPath: ["updatedByPerson"],
        fieldId: "updatedByName",
        width: "10%"
      }
    ];
  }


  getPatientAllergy() {
    this.isLoading = true;

    this.ipdPharmacyWrapperService
      .getPatientAllergy(this.patientUUID)
      .pipe(
        this.pickFirstOrUntil(),
        finalize(() => {
          this.isLoading = false;
        })
      )
      .subscribe({
        next: response => {
          this.patientAllergyList = response.items ?? [];
        },
        error: err => this.utilityService.displayErrorSnackbar(err)
      });
  }


  public patientMedicalDetailModal() {
    if (!this.patientUUID) {
      return;
    }
    this.ipdPharmacyStateService.triggerAllergyView(null);
    this.matDialog
      .open(PatientMedicalDetailsDialogComponent, {
        autoFocus: false,
        width: MODAL_WIDTH,
        data: {
          patientId: this.patientUUID,
          tabIndex: 0,
          tabName: this.patientDetailDrawerEnum.ALLERGY
        }
      }).afterClosed().pipe(this.pickFirstOrUntil()).subscribe(res =>{
        this.getPatientAllergy();
      })

  }
}
