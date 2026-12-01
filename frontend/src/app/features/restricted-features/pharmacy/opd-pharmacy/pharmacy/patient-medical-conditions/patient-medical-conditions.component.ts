import { AfterViewInit, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BaseComponent } from '@shared/components/base/base.component';
import { OPD_PHARMACY_CONFIG } from '@shared/constants/opd-pharmacy-config';
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { OPDPharmacyStateService } from '@shared/services/local-services/state/opd-pharmacy-state.service';
import { Observable, finalize, merge } from 'rxjs';
import { PatientOrderViewModel } from '@shared/models/view/patient-order.view';
import { IPatientOrderOutlet } from '@shared/models/interfaces/http/IPatientOrderOutlet';
import { MatDialog } from '@angular/material/dialog';
import { PrintModalComponent } from "@shared/components/feature/print-modal/print-modal.component";
import { OpdPharmacyWrapperService } from '@shared/services/local-services/wrapper/opd-pharmacy-wrapper.service';
import { MODAL_WIDTH_SM } from '@shared/constants/utility';
import { NurseStationJavaViewModel } from '@shared/models/view/nurse-station.view';

@Component({
  selector: 'app-patient-medical-conditions',
  templateUrl: './patient-medical-conditions.component.html',
  styleUrls: ['./patient-medical-conditions.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "pharmacy" }]
})
export class PatientMedicalConditionsComponent extends BaseComponent implements OnInit, AfterViewInit{

	public listingTabs: { tabName: string; icon: string; path: string; key: string  }[] = [];
	public activeTab: string = "allergy";
  public visitOutletObservable$: Observable<PatientOrderViewModel | NurseStationJavaViewModel | null>;
  public visitUUID: string;
  public patientUUID: string;
  public isLoading: boolean = false;

  constructor(
		private router: Router,
		private route: ActivatedRoute,
    private matDialog: MatDialog,
		private translocoService: TranslocoService,
		private opdWrapperService: OpdWrapperService,
		private utilityService: UtilityService,
    private opdPharmacyStateService: OPDPharmacyStateService,
    private opdPharmacyWrapperService: OpdPharmacyWrapperService
	) {
		super();
	}

  ngOnInit(): void {
    this.visitOutletObservable$ = merge(
      this.opdPharmacyStateService._currentOPDVisit$,
      this.opdPharmacyStateService._currentOutletInfo$
    );
    this.visitOutletListener();
	}

  ngAfterViewInit() {
		setTimeout(() => {
			this.listingTabs = [
				{
					tabName: "allergy",
          icon: "allergy",
					path: "allergy",
					key: OPD_PHARMACY_CONFIG.ALLERGY.key
				},
				{
					tabName: "vital-sign",
          icon: "vital-sign",
					path: "vital-sign",
					key: OPD_PHARMACY_CONFIG.VITALSIGN.key
				},
				{
					tabName: "diagnosis",
          icon: "diagnosis",
					path: "diagnosis",
					key: OPD_PHARMACY_CONFIG.DIAGNOSIS.key
				}
			];
		}, 500);
	}

  private visitOutletListener(){
    this.visitOutletObservable$.pipe(this.pickUntil()).subscribe((res:any) => {
      if (res) {
        if(res?.visit_id){
          this.visitUUID = res?.visit_uuid;
          this.patientUUID = res?.patient_uuid;
        }
        this.getVitalSignList();
      }
    })
  }

  public changeTab(event: string) {
		this.activeTab = event;
	}

  public getVitalSignList(){
    this.isLoading = true;

    this.opdWrapperService
			.getExaminationNote(this.visitUUID)
			.pipe(
				this.pickFirstOrUntil(),
        finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {

		      this.opdPharmacyStateService.setExaminationNoteData(response);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
  }

  public triggerAllergyView(){
    this.opdPharmacyStateService.triggerAllergyView('toggleView');
  }

  public printAllergyInfo(){
    const dialogRef = this.matDialog.open(PrintModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this.printVisitAlergyInfoApi,
				showPrintLang: true,
				filters: {
					visit_uuid: this.visitUUID,
          patient_uuid: this.patientUUID
				}
			}
		});
  }

  public printVisitAlergyInfoApi = (filters: { visit_uuid: string, patient_uuid: string  }) => {
    return this.opdPharmacyWrapperService.getAlergyInfoPdf(filters);
  };

}
