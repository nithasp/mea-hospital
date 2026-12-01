import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

import {
	AddHealthMissionTabForm,
	AddHealthMissionTabFormModel
} from "../../core/models/forms/add-health-mission-tab.form";
import { HealthCareWrapperService } from "../../core/services/wrapper/health-care-wrapper.service";

@Component({
	selector: "app-health-mission-info-view",
	templateUrl: "./health-mission-info-view.component.html",
	styleUrls: ["./health-mission-info-view.component.scss"]
})
export class HealthMissionInfoViewComponent extends BaseComponent implements OnInit {
	formGroupAddHealthMission: FormGroup<AddHealthMissionTabForm>;
	missionId: string | null = null;
  unitSuffix: string;
  imageUrl: any;

	constructor(
		private fb: FormBuilder,
		private router: Router,
		private route: ActivatedRoute,
		private healthCareWrapperService: HealthCareWrapperService,
		private utilityService: UtilityService
	) {
		super();
	}

	ngOnInit() {
		this.formGroupAddHealthMission = this.fb.group<AddHealthMissionTabForm>(new AddHealthMissionTabForm());
		this.handleParams();
		this.getMissionDetail();
    this.getMissionConditionList();
	}

	getMissionDetail() {
		if (this.missionId) {
			this.healthCareWrapperService
				.getMissionDetail(this.missionId)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						this.formGroupAddHealthMission.patchValue(AddHealthMissionTabFormModel.mapFromViewModel(response as any));
            this.imageUrl = response?.picture;
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		}
	}

  getMissionConditionList() {
		this.healthCareWrapperService.getMissionConditionList().pipe(this.pickFirstOrUntil()).subscribe({
			next: response => {
        const findMissionConditionData = response.find(data => data.id === this.formGroupAddHealthMission.controls.mission_condition_id.value);
        if (findMissionConditionData) {
          this.unitSuffix = findMissionConditionData.data.unit;
        }

			}
		});
	}

	handleParams() {
		this.missionId = this.route.snapshot.paramMap.get("missionId") || null;
	}

	handleClickBack() {
		this.router.navigate(["/health-promotion/competitions/health-mission"]);
	}
}
