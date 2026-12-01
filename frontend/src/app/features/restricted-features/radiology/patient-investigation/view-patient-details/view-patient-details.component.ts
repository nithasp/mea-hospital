import { Component, OnDestroy, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { IPDDoctorPatientListViewModel } from "@shared/models/view/ipd-doctor-patient-list.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { RadiologyAllHttpService } from "@shared/services/local-services/http/radiology-all-http.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { of, switchMap } from "rxjs";

@Component({
	selector: "app-view-patient-details",
	templateUrl: "./view-patient-details.component.html",
	styleUrls: ["./view-patient-details.component.scss"]
})
export class ViewPatientDetailsComponent extends BaseComponent implements OnInit, OnDestroy {
	examinationId: string;
	patientUUID: string;
	visitUUID: string;
	admissionId: number | null;
	isLoading = false;
	menus: any = [];

	constructor(
		private activatedRoute: ActivatedRoute,
		public dialog: MatDialog,
		private radiologyService: RadiologyAllHttpService,
		private _opdRequestStateService: OPDRequestStateService,
		private _ipdRequestStateService: IPDRequestStateService,
		private _appointmentWrapperService: AppointmentWrapperService,
	) {
		super();
	}

	private setMenus(): void {
		this.menus = [
			{
				name: "Visit Summary",
				link: "/radiology/patient-investigation/detail/" + this.examinationId + "/visit-summary"
			},
			{
				name: "Imaging Request",
				link: "/radiology/patient-investigation/detail/" + this.examinationId
			},
			{
				name: "Imaging Report",
				link: "/radiology/report-entry/detail/" + this.examinationId
			},
			{
				name: "Patient Order",
				link: "/radiology/patient-investigation/detail/" + this.examinationId + "/patient-order"
			},
			{
				name: "Report",
				link: "/radiology/patient-investigation/detail/" + this.examinationId + "/report/" + this.patientUUID
			}
		];
	}

	ngOnInit() {
		this.activatedRoute.paramMap.pipe(this.pickUntil()).subscribe(params => {
			const id = params.get("id");
			this.examinationId = id as string;
			if (id) {
				this.fetchOrder();
			}
		});
	}

	setCurrentVisit(visit: VisitViewModel) {
		this._opdRequestStateService.setCurrentOPDVisit(visit);
	}

	setCurrentAdmissionDetails(admissionDetail: IPDDoctorPatientListViewModel) {
    this._ipdRequestStateService.setCurrentIPDAdmission(admissionDetail);
  }

	fetchOrder() {
		this.isLoading = true;

		this.radiologyService
			.getOrderDetail(this.examinationId, {})
			.pipe(
				switchMap(res => {
					this.patientUUID = res.data.patient_uuid;
					this.visitUUID = res.data.visit_uuid;
					if(res.data.visit_type === "IPD") {
						return this._appointmentWrapperService.getVisitById(this.visitUUID);
					} else {
						return of({} as VisitViewModel);
					}
				}),
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: response => {
					this.admissionId = response?.admitRequestId ?? null;
					this.setMenus();
					this.isLoading = false;
				},
				error: error => {
					console.error("An error occurred while fetching order:", error);
					this.isLoading = false;
				}
			});
	}
}
