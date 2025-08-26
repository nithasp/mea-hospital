import { Component, Inject, OnInit } from "@angular/core";
import { BaseComponent } from "@shared/components/base/base.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { HealthCareWrapperService } from "../../core/services/wrapper/health-care-wrapper.service";
import { FormBuilder, FormGroup } from "@angular/forms";
import { AddMemberLevelForm, AddMemberLevelFormModel } from "../../core/models/forms/member-level.form";
import { AddMemberLevelPayload } from "../../core/models/payloads/setting.payload";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ICondition } from "../../core/interfaces/http/ICondition";
import { IAverageType } from "../../core/interfaces/http/IAverageType";

@Component({
	selector: "app-add-member-level-modal",
	templateUrl: "./add-member-level-modal.component.html",
	styleUrls: ["./add-member-level-modal.component.scss"]
})
export class AddMemberLevelModalComponent extends BaseComponent implements OnInit {
	formGroupAddMemberLevel: FormGroup<AddMemberLevelForm>;
	unitSuffix: string;
	missionConditionOptions: AutoCompleteOption<ICondition>[] = [];
	averageType: any = [
		{ value: "เฉลี่ยต่อวัน", name: "day" },
		{ value: "เฉลี่ยต่อสัปดาห์", name: "week" },
		{ value: "เฉลี่ยต่อเดือน", name: "month" }
	];

	constructor(
		private fb: FormBuilder,
		private healthCareWrapperService: HealthCareWrapperService,
    private utilityService: UtilityService,
    private matDialogRef: MatDialogRef<AddMemberLevelModalComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			memberLevelId: string | number;
		}
	) {
		super();
	}

	ngOnInit() {
		this.formGroupAddMemberLevel = this.fb.group<AddMemberLevelForm>(new AddMemberLevelForm());
    this.formGroupAddMemberLevel.controls.member_level_id.setValue(
     Number(this.data.memberLevelId) 
    );
    this.averageType = this.averageType.map((i: IAverageType) => {
      return {
        data: i,
        id: i.name,
        value: i.value,
        thaiValue: i.value
      }
    })

		this.onChangeMissionCondition();
		this.getConditionList();
	}

	getConditionList() {
		this.healthCareWrapperService.getConditionList().pipe(this.pickFirstOrUntil()).subscribe({
			next: response => {
				this.missionConditionOptions = response;
			},
      error: err => this.utilityService.displayErrorSnackbar(err)
		});
	}

	onChangeMissionCondition() {
		this.formGroupAddMemberLevel.controls.condition_id.valueChanges.pipe(this.pickUntil()).subscribe(value => {
			if (value) {
				const findMissionConditionData = this.missionConditionOptions.find(data => data.id === value);
				if (findMissionConditionData) {
					this.unitSuffix = findMissionConditionData.data.counting_unit;
				}
			} else {
				this.unitSuffix = "";
			}
		});
	}

	addMission() {
    this.formGroupAddMemberLevel.markAllAsTouched();
		if (this.formGroupAddMemberLevel.invalid) {
			this.utilityService.displayErrorSnackbarWithMessage("กรุณากรอกข้อมูลให้ครบถ้วน");
			return;
		}
		
		let payload = AddMemberLevelPayload.mapFromFormModel(
			this.formGroupAddMemberLevel.getRawValue() as AddMemberLevelFormModel
		);

		this.healthCareWrapperService.addMemberLevelMission(payload).pipe(this.pickFirstOrUntil()).subscribe({
			next: response => {
				this.missionConditionOptions = response;
        this.utilityService.showSnackBarCloseLabel("Mission added successfully");
        this.matDialogRef.close();
			},
      error: err => this.utilityService.displayErrorSnackbar(err)
		});
	}
}
