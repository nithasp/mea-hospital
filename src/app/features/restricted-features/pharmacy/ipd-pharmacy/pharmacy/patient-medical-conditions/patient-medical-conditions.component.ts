import { AfterViewInit, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BaseComponent } from '@shared/components/base/base.component';
import { OPD_PHARMACY_CONFIG } from '@shared/constants/opd-pharmacy-config';
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { Observable, finalize, merge } from 'rxjs';
import { IPatientOrderOutlet } from '@shared/models/interfaces/http/IPatientOrderOutlet';
import { IpdWrapperService } from '@shared/services/local-services/wrapper/ipd-wrapper.service.';
import { IPDPharmacyStateService } from '@shared/services/local-services/state/ipd-pharmacy-state.service';
import { IPDPharmacyPatientOrderViewModel } from '@shared/models/view/ipd.pharmacy.orderlist.view';
import { MatDialog } from '@angular/material/dialog';
import { PrintModalComponent } from "@shared/components/feature/print-modal/print-modal.component";
import { IPDPharmacyWrapperService } from '@shared/services/local-services/wrapper/ipd-pharmacy-wrapper.service';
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
  public visitOutletObservable$: Observable<IPDPharmacyPatientOrderViewModel | NurseStationJavaViewModel | null>;
  public visitUUID: string;
  public patientUUID: string;
  public isLoading: boolean = false;

  constructor(
		private router: Router,
		private route: ActivatedRoute,
		private translocoService: TranslocoService,
		private ipdWrapperService: IpdWrapperService,
		private utilityService: UtilityService,
    private ipdPharmacyStateService: IPDPharmacyStateService,
    private ipdPharmacyWrapperService: IPDPharmacyWrapperService,
    private matDialog: MatDialog,
	) {
		super();
	}

  ngOnInit(): void {
    this.visitOutletObservable$ = merge(
      this.ipdPharmacyStateService._currentIPDVisit$,
      this.ipdPharmacyStateService._currentOutletInfo$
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

    this.ipdWrapperService
			.getExaminationNote(this.visitUUID)
			.pipe(
				this.pickFirstOrUntil(),
        finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {

		      this.ipdPharmacyStateService.setExaminationNoteData(response);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
  }

  public triggerAllergyView(){
    this.ipdPharmacyStateService.triggerAllergyView('toggleView');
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
    return this.ipdPharmacyWrapperService.getAlergyInfoPdf(filters);
  };

}
