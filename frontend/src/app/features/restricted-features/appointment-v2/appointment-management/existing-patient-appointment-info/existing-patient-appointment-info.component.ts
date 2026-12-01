import { Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AppointmentManagementWrapperService } from "@shared/services/local-services/wrapper/appointment-management-wrapper.service";
import { finalize } from "rxjs";

@Component({
	selector: "app-existing-patient-appointment-info",
	templateUrl: "./existing-patient-appointment-info.component.html",
	styleUrls: ["./existing-patient-appointment-info.component.scss"]
})
export class ExistingPatientAppointmentInfoComponent extends BaseComponent implements OnInit {
	patientId: string;
	// visitId: string;
	// currentVisitDetail: VisitViewModel;
	isLoading: boolean;
  patientData: PatientViewModel;

	constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private appointmentManagementWrapperService: AppointmentManagementWrapperService,
		private _utilityService: UtilityService
	) {
		super();
		// this.visitId = this.activatedRoute.snapshot.params["id"];
	}

	ngOnInit() {
		this.patientId = this.activatedRoute.snapshot.params["id"];

    this._getPatientData();
	}

	setCurrentPatient(visitDetail: VisitViewModel) {}

	onEditPatient() {
		this.router.navigate([`../../registration/patient-list/${this.patientId}/edit`]).then();
	}

	private _getPatientData(): void {
		this.isLoading = true;

		this.appointmentManagementWrapperService
			.getPatientData(this.patientId)
			.pipe(
				this.pickUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					this.appointmentManagementWrapperService.currentSelectedExistingPatientData = response;
          this.patientData = response
				},
				error: err => {
					this._utilityService.displayErrorSnackbar(err);
				}
			});
	}
}
