import { Location } from "@angular/common";
import { AfterViewInit, Component, OnDestroy, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { LabAllHttpService } from "@shared/services/local-services/http/lab-all-http.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";

@Component({
	selector: "app-report-history",
	templateUrl: "./report-history.component.html",
	styleUrls: ["./report-history.component.scss"]
})
export class ReportHistoryComponent extends BaseComponent implements OnInit, AfterViewInit, OnDestroy {
	visitId: any;
	patientId: any;
	currentPatientDetail: PatientViewModel;

	constructor(
		private activatedRoute: ActivatedRoute,
		public dialog: MatDialog,
		private labService: LabAllHttpService,
		private opdWrapperService: OpdWrapperService,
		private location: Location,
		private router: Router,
		private _opdRequestStateService: OPDRequestStateService
	) {
		super();
	}

	ngAfterViewInit(): void {
		throw new Error("Method not implemented.");
	}

	ngOnInit(): void {
		throw new Error("Method not implemented.");
	}

	setCurrentPatient(patientDetail: PatientViewModel) {
		this.currentPatientDetail = patientDetail;
		this.opdWrapperService.setCurrentPatient(patientDetail);
	}

	goBack(): void {
		this.location.back();
	}

	setCurrentVisit(visit: VisitViewModel) {
		this._opdRequestStateService.setCurrentOPDVisit(visit);
	}
}
