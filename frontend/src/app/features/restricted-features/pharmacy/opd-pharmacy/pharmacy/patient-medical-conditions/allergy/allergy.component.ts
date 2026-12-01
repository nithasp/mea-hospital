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
  public visitOutletObservable$: Observable<PatientOrderViewModel | NurseStationJavaViewModel | null>;
  public visitUUID: string;
  public patientUUID: string;
  public patientDetailDrawerEnum = PatientDetailDrawerEnum;
  public iconForPriority: Map<string, string> = new Map(
    Object.entries({
      Normal: "priority-normal",
      Urgent: "priority-emergency",
      Emergency: "priority-emergency"
    })
  );

  public iconForStatus: Map<string, string> = new Map(
    Object.entries({
      Confirmed: "check-guard"
    })
  );

  public statusForPriority: Map<string, string> = new Map(
    Object.entries({
      Normal: "cyan",
      Urgent: "yellow",
      Emergency: "error",
      Moderate: "yellow",
      Severe: "error",
      Fatal: "error"
    })
  );

  constructor(
    private translocoService: TranslocoService,
    private utilityService: UtilityService,
    private patientHealthStatusWrapperService: PatientHealthStatusWrapperService,
    private opdPharmacyStateService: OPDPharmacyStateService,
    private matDialog: MatDialog,
  ) {
    super();
  }

  ngOnInit() {
    this.visitOutletObservable$ = merge(
      this.opdPharmacyStateService._currentOPDVisit$,
      this.opdPharmacyStateService._currentOutletInfo$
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
        }
      }
    })
  }

  private allergyViewInfoListener() {
    this.opdPharmacyStateService._toggleAllergyView
      .pipe(this.pickUntil()).subscribe((res) => {
        console.log(res)
        if (res === 'toggleView')
          this.patientMedicalDetailModal();
      })
  }

  private setTableConfig() {
    this.columns = [
      {
        columnLabel: this.translocoService.selectTranslate("generic_name", {}, "pharmacy"),
        valueFieldPath: ["masGenericName", "generic_name"],
        fieldId: "generic_name",
        width: "15%",
        sortable: true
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
        width: "10%",
      }
    ];
  }


  getPatientAllergy() {
    this.isLoading = true;

    this.patientHealthStatusWrapperService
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
    this.opdPharmacyStateService.triggerAllergyView(null);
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
