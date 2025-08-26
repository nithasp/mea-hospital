import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IMemberLevel } from "../../core/interfaces/http/IMemberLevel";
import { ISpecialOfficer } from "../../core/interfaces/http/ISpecialOfficer";
import {
	SelectHealthMissionModalForm,
	SelectHealthMissionModalFormModel
} from "../../core/models/forms/select-health-mission-modal.form";
import { HealthCareWrapperService } from "../../core/services/wrapper/health-care-wrapper.service";
import { HealthMissionListViewModel } from "../../core/views/healthMissionList.view";

@Component({
	selector: "app-select-health-mission-modal",
	templateUrl: "./select-health-mission-modal.component.html",
	styleUrls: ["./select-health-mission-modal.component.scss"]
})
export class SelectHealthMissionModalComponent extends BaseComponent implements OnInit {
	formGroupSelectMission: FormGroup<SelectHealthMissionModalForm>;
	memberLevelOptions: AutoCompleteOption<IMemberLevel>[] = [];
	specialOfficerOptions: AutoCompleteOption<ISpecialOfficer>[] = [];
	missionOptions: AutoCompleteOption<HealthMissionListViewModel>[] = this.data.missionOptions;
	pictureMission: string = "";

	isAverageNumberOfMissionsDisabled: boolean = true;

	constructor(
		private fb: FormBuilder,
		private healthCareWrapperService: HealthCareWrapperService,
		private matDialogRef: MatDialogRef<SelectHealthMissionModalComponent>,
		private utilityService: UtilityService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			missionOptions: AutoCompleteOption<HealthMissionListViewModel>[];
			isEditMode: boolean;
			missionDetail: any;
			seasonTypeId: number | null;
			seasonTypeIdGetDetail: number | null;
		}
	) {
		super();
	}

	ngOnInit() {
		this.formGroupSelectMission = this.fb.group<SelectHealthMissionModalForm>(new SelectHealthMissionModalForm());
		this.getMemberLevelList();
		this.getSpecialOfficerList();
		this.setMissionDetail();
		this.onChangeSelectedMemberLevel();
		this.checkAverageMission();
	}

	checkAverageMission() {
		if (this.data.missionDetail?.average_mission) {
			this.isAverageNumberOfMissionsDisabled = false;
		} else {
			this.isAverageNumberOfMissionsDisabled = true;
		}
	}

	onChangeSelectedMemberLevel() {
		this.formGroupSelectMission.controls.member_level.valueChanges.pipe(this.pickUntil()).subscribe(memberLevelIds => {
			if (memberLevelIds) {
				const memberLevelName: any = [];
				memberLevelIds.forEach((id: number) => {
					const findData = this.memberLevelOptions.find(e2 => e2.id === id);
					if (findData) {
						memberLevelName.push(findData.value);
					}
				});
				this.formGroupSelectMission.controls.member_level_name.patchValue(memberLevelName);
			}
		});
	}

	setMissionDetail() {
		if (this.data.isEditMode) {
			this.pictureMission = this.data.missionDetail.picture;
			this.formGroupSelectMission.patchValue(
				SelectHealthMissionModalFormModel.mapFromViewModel(this.data.missionDetail as any)
			);
		}
	}

	onChangeSelectedMission(value: any) {
		console.log("value select mission==>", value.data);
		if (value) {
			this.pictureMission = value.data.picture;
			this.formGroupSelectMission.patchValue(SelectHealthMissionModalFormModel.mapFromViewModel(value.data as any));
			this.formGroupSelectMission.controls.id.patchValue(this.data.missionDetail.id);
			this.formGroupSelectMission.controls.mission_id.patchValue(value.data.id);
			if (!this.data.isEditMode) {
				this.formGroupSelectMission.controls.id.patchValue(null);
			}
		} else {
			this.formGroupSelectMission.reset();
		}
	}

	getMemberLevelList() {
		this.healthCareWrapperService
			.getMemberLevelList()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.memberLevelOptions = response;
				}
			});
	}

	getSpecialOfficerList() {
		this.healthCareWrapperService
			.getSpecialOfficerList()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.specialOfficerOptions = response;
				}
			});
	}

	handleAddHealthMission() {
		this.formGroupSelectMission.markAllAsTouched();
		if (this.formGroupSelectMission.invalid) {
			this.utilityService.displayErrorSnackbarWithMessage("กรุณากรอกข้อมูลให้ครบถ้วน");
			return;
		}

		const payload = this.formGroupSelectMission.getRawValue();
		this.matDialogRef.close({ data: payload });
	}

	handleSpecialOfficerChanged(specialOfficer: any) {
		if (specialOfficer.length === 0) {
			this.isAverageNumberOfMissionsDisabled = true;
			this.formGroupSelectMission.controls.average_mission.setValue(null);
		} else {
			this.isAverageNumberOfMissionsDisabled = false;
		}
	}
}
