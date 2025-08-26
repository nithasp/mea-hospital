import { Component, OnDestroy, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { IPDDoctorPatientListViewModel } from "@shared/models/view/ipd-doctor-patient-list.view";
import { ORReviewsViewModel } from "@shared/models/view/or-reviews.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { ORRequestStateService } from "@shared/services/local-services/state/or-request-state.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";


@Component({
	selector: "app-or-request-layout",
	templateUrl: "./or-request-layout.component.html",
	styleUrls: ["./or-request-layout.component.scss"]
})
export class OrRequestLayoutComponent extends BaseComponent implements OnInit, OnDestroy {
	public orReviewsViewModel: ORReviewsViewModel | null;
	public isLoading: boolean = false;

	constructor(
		private oRRequestStateService: ORRequestStateService,
		private opdRequestStateService: OPDRequestStateService,
		private iPDRequestStateService: IPDRequestStateService,
		private router: Router
	) {
		super();
	}

	ngOnInit(): void {
		this.isLoading = true;
		this.oRRequestStateService._currentORrequest$.pipe(this.pickUntil()).subscribe(res => {
			this.isLoading = false;
			this.orReviewsViewModel = res;
		});
	}

	onEditPatient() {
		if (this.orReviewsViewModel?.patient_uuid)
			this.router.navigate([`registration/patient-list/${this.orReviewsViewModel.patient_uuid}/edit`]).then();
	}

	public visitChanged(visitData: VisitViewModel) {
		let routeUrl;
		if (visitData?.admissionNo) {
			routeUrl = `/${MAIN_MENU_ROUTES.ipdNurse}/${SUB_MENU_ROUTES.ipdNursePatientList}/${visitData.patientIdUlid}/${visitData.admissionNo}/admission-note`;
		} else if (visitData.visitIdUlid) {
			routeUrl = `/${MAIN_MENU_ROUTES.nurseOpd}/patient-data/${visitData.patientIdUlid}/summary`;
		}

		this.router.navigate([routeUrl], {
			queryParams: {
				visitId: visitData.visitIdUlid
			}
		});
	}

	override ngOnDestroy(): void {
		this.oRRequestStateService.setCurrentORrequest(null);
	}

	setVisitResponse(visit: VisitViewModel) {
		this.opdRequestStateService.setCurrentOPDVisit(visit);
	}

	setIpdVisitResponse(visit: IPDDoctorPatientListViewModel) {
		this.iPDRequestStateService.setCurrentIPDAdmission(visit);
	}
}
