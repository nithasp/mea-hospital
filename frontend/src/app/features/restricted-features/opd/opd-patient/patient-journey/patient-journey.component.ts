import { finalize } from "rxjs/operators";

import { Component, Input, OnInit } from "@angular/core";
import { BaseComponent } from "@shared/components/base/base.component";
import { ScrollTypeEnum } from "@shared/enums/scroll-type.enum";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { PatientJourneyView } from "@shared/models/view/appointment.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";

@Component({
	selector: "app-patient-journey",
	templateUrl: "./patient-journey.component.html",
	styleUrls: ["./patient-journey.component.scss"]
})
export class PatientJourneyComponent extends BaseComponent implements OnInit {
	@Input() visitId: string;
	scrollEnum = ScrollTypeEnum;
	isPatientJourneyLoading = true;

	patientJourneyPageConfig: ICommonFilters = {
		q: {
			pageSize: 15
		},
		page: 1
	};
	isNextPageExist = false;
	totalPatientJourneyCount = 0;

	patientJourney: PatientJourneyView[] = [];

	constructor(private opdWrapperService: OpdWrapperService, private utilityService: UtilityService) {
		super();
	}

	ngOnInit() {
		this.scrollListener(ScrollTypeEnum.PATIENT_JOURNEY, this.totalPatientJourneyCount, 15, () =>
			this.getPatientJourneyData(true)
		);
		this.getPatientJourneyData();
	}

	getPatientJourneyData(isScrolled = false) {
		if (isScrolled && !this.isNextPageExist) return;
		this.isPatientJourneyLoading = !isScrolled;
		if (this.isNextPageExist) (this.patientJourneyPageConfig.page as number) += 1;
		this.opdWrapperService
			.getPatientJourney(this.visitId, this.patientJourneyPageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isPatientJourneyLoading = false;
				})
			)
			.subscribe({
				next: response => {
					this.isNextPageExist = response.items.length >= (this.patientJourneyPageConfig?.q?.pageSize as number);
					this.patientJourney = isScrolled ? this.patientJourney.concat(response?.items) : [...response.items];
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
