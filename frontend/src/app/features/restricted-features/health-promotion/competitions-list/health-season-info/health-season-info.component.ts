import { finalize } from "rxjs";
import { AfterViewInit, Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { HealthSeasonTabEnum } from "@shared/enums/health-season-tab.enum";
import { SeasonTypeEnum } from "@shared/enums/season-type.enum";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ISeasonType } from "../../core/interfaces/http/ISeasonType";
import { IStatus } from "../../core/interfaces/http/IStatus";
import {
	AddHealthSeasonTabForm,
	AddHealthSeasonTabFormModel
} from "../../core/models/forms/add-health-season-tab.form";
import { AddHealthSeasonPayload } from "../../core/models/payloads/add-health-season.payload";
import { HealthCareService } from "../../core/services/base/health-care.service";
import { HealthCareWrapperService } from "../../core/services/wrapper/health-care-wrapper.service";

import { convertBuddhistDateTimeToUTCFormat, getUTCSecondsMillisecondsFormat } from "@shared/functions";

@Component({
	selector: "app-health-season-info",
	templateUrl: "./health-season-info.component.html",
	styleUrls: ["./health-season-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class HealthSeasonInfoComponent extends BaseComponent implements OnInit, AfterViewInit {
	listTab: any[] = [];

	activeTab: HealthSeasonTabEnum = HealthSeasonTabEnum.INFO;
	healthSeasonTabEnum = HealthSeasonTabEnum;
	statusOptions: AutoCompleteOption<IStatus>[] = [];
	seasonTypeOptions: AutoCompleteOption<ISeasonType>[] = [];
	missionList: any = [];
	rewardList: any = [];
	userDevisionList: any = [];
	// form control
	formGroupHealthDetail: FormGroup<AddHealthSeasonTabForm>;
	isProcessing: boolean = false;
	isViewMode: boolean = false;
	isEditMode: boolean = false;

	seasonId: string | null = null;
	seasonTypeValue = SeasonTypeEnum.Single;
	seasonTypeId: number | null = null;
	seasonTypeIdGetDetail: any = null;

	imageId: string | number | null = null;
	imageUrl: string | number;
	deletePictureValue: boolean = false;

	isFileUploadDisplay: boolean = false;

	constructor(
		private fb: FormBuilder,
		private router: Router,
		private healthCareService: HealthCareService,
		private healthCareWrapperService: HealthCareWrapperService,
		private utilityService: UtilityService,
		private route: ActivatedRoute
	) {
		super();
	}
	ngOnInit() {
		this.formGroupHealthDetail = this.fb.group<AddHealthSeasonTabForm>(new AddHealthSeasonTabForm());
		// get detail data
		this.handleParams();
		this.handleRouteData();
		this.getSeasonDetail();
		// get apu for options
		this.getStatusList();
		this.getSeasonTypeList();
	}

	ngAfterViewInit() {
		const tabs = [
			{
				key: HealthSeasonTabEnum.INFO,
				name: "Detail"
			},
			{
				key: HealthSeasonTabEnum.HEALTH_MISSIONS,
				name: "Health Missions"
			},
			{
				key: HealthSeasonTabEnum.REWARD,
				name: "Rewards"
			},
			{
				key: HealthSeasonTabEnum.ACTIVITY_HISTORY,
				name: "Activity Participation History"
			}
		];

		if (!this.isViewMode || this.isEditMode) {
			tabs.splice(tabs.length - 1, 1);
		}
		this.listTab = tabs;
	}

	handleRouteData() {
		this.isViewMode = this.route.snapshot.data["isViewMode"];
		this.isEditMode = this.route.snapshot.data["isEditMode"];
	}

	handleParams() {
		this.seasonId = this.route.snapshot.paramMap.get("seasonId") || null;
	}

	getSeasonDetail() {
		if (this.seasonId && (this.isViewMode || this.isEditMode)) {
			this.healthCareWrapperService
				.getSeasonDetail(this.seasonId)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						const { season, join_season, join_reward } = response;
						this.formGroupHealthDetail.patchValue(AddHealthSeasonTabFormModel.mapFromViewModel(season as any));
						this.seasonTypeValue = season.season_type.id;
						this.missionList = join_season.map((e, index) => ({
							...e,
							...e.mission,
							mission_id: e.mission.id,
							id: e.id,
							index: index + 1,
							member_level: e.member_level.map(data => data.id),
							member_level_name: e.member_level.map(data => data.level),
							special_officer: e.special_officer.map(data => data.id)
						}));
						this.rewardList = join_reward.map((e: any, index) => ({
							...e,
							...e.reward,
							index: index + 1,
							reward_condition_id: e.reward_condition.id,
							reward_id: e.reward.id,
							id: e.id,
							reward_status: e.reward.status,
							reward_winning_rank: `
              ${
								e?.reward_condition.id === 1
									? e?.unique_index
									: e?.reward_condition.id === 2
									? `อันดับ ${e?.start_index} - ${e?.end_index}`
									: e?.reward_condition.id === 3
									? `อันดับ ${e?.reward_index} หรือต่ำกว่า`
									: e?.reward_condition.id === 4
									? `ช่วง Healthy Score ${e?.healthy_score_start} - ${e?.healthy_score_end}`
									: "-"
							}
              `
						}));
						this.imageUrl = season?.picture;
						this.userDevisionList = season.divisionList;
						this.isFileUploadDisplay = true;
						this.seasonTypeIdGetDetail = season.season_type.id;
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		}
	}

	getStatusList() {
		this.healthCareWrapperService
			.getStatusList()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.statusOptions = response;
				}
			});
	}

	getSeasonTypeList() {
		this.healthCareWrapperService
			.getSeasonTypeList()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.seasonTypeOptions = response;
				}
			});
	}

	handleClickTab(key: HealthSeasonTabEnum) {
		this.activeTab = key;
	}

	handleClickBack() {
		this.router.navigate(["/health-promotion/competitions/health-season"]);
	}

	onSetMissionList(event: { data: any; index: number }) {
		let newMissionList = [...this.missionList];
		if (event.index != -1) {
			newMissionList[event.index] = { ...event.data };
		} else {
			newMissionList.push({ ...event.data });
		}
		this.missionList = newMissionList.map((e, i) => ({ ...e, index: i + 1 }));
	}

	onSetRewardList(event: { data: any; index: number }) {
		let newRewardList = [...this.rewardList];
		if (event.index != -1) {
			newRewardList[event.index] = { ...event.data };
		} else {
			newRewardList.push({ ...event.data });
		}
		this.rewardList = newRewardList.map((e, i) => ({ ...e, index: i + 1 }));
	}

	handleDeleteMission(index: number) {
		let newMissionList = [...this.missionList];
		newMissionList.splice(index, 1);
		this.missionList = newMissionList.map((e, i) => ({ ...e, index: i + 1 }));
	}

	handleDeleteReward(index: number) {
		let newRewardList = [...this.rewardList];
		newRewardList.splice(index, 1);
		this.rewardList = newRewardList.map((e, i) => ({ ...e, index: i + 1 }));
	}

	handleClickSaveHealthSeason() {
		this.formGroupHealthDetail.markAllAsTouched();

		if (this.formGroupHealthDetail.invalid) {
			this.utilityService.displayErrorSnackbarWithMessage("กรุณากรอกข้อมูลให้ครบถ้วน");
			return;
		}

		if (this.missionList.length <= 0) {
			this.utilityService.displayErrorSnackbarWithMessage("กรุณากรอกข้อมูลของภารกิจสุขภาพ");
			return;
		}

		// if (this.rewardList.length <= 0) {
		// 	this.utilityService.displayErrorSnackbarWithMessage("กรุณากรอกข้อมูลของรางวัล");
		// 	return;
		// }

		let payload: any = AddHealthSeasonPayload.buildPayload();
		payload.mapSeasonData(this.formGroupHealthDetail.getRawValue() as AddHealthSeasonTabFormModel);
		payload.mapHealthMissionData(this.missionList);
		payload.mapHealthRewardData(this.rewardList);
		payload.isChangePicture();
		payload = {
			...payload,
			season: {
				...payload.season,
				is_edit_picture: this.imageId && this.isEditMode ? true : false,
				picture: this.imageId ? this.imageId : 0,
				delete_picture: this.deletePictureValue,
				total_person_team:
					this.formGroupHealthDetail.value.season_type_id !== 1
						? this.formGroupHealthDetail.value.total_person_team
						: 0,
				average_of_missions:
					this.formGroupHealthDetail.value.season_type_id !== 3
						? 0
						: this.formGroupHealthDetail.value.average_of_missions,
				leader_joins:
					this.formGroupHealthDetail.value.season_type_id === 3 && this.formGroupHealthDetail.value.leader_joins
						? 1
						: 2,
				join: this.formGroupHealthDetail.value.season_type_id === 3 && this.formGroupHealthDetail.value.join ? 1 : 2,
				divisionList:
					this.formGroupHealthDetail.value.season_type_id === 3 && this.formGroupHealthDetail.value.join
						? []
						: this.formGroupHealthDetail.value.divisionList_id,
				start_date: convertBuddhistDateTimeToUTCFormat(this.formGroupHealthDetail.value.start_date),
				end_date: convertBuddhistDateTimeToUTCFormat(this.formGroupHealthDetail.value.end_date),
				start_publish_time: `${convertBuddhistDateTimeToUTCFormat(
					this.formGroupHealthDetail.value.start_date
				)} ${getUTCSecondsMillisecondsFormat(this.formGroupHealthDetail.value.start_publish_time)}`,
				end_publish_time: `${convertBuddhistDateTimeToUTCFormat(
					this.formGroupHealthDetail.value.end_date
				)} ${getUTCSecondsMillisecondsFormat(this.formGroupHealthDetail.value.end_publish_time)}`
			}
		};

		this.isProcessing = true;

		if (this.isEditMode && this.seasonId) {
			this.healthCareWrapperService
				.updateSeason(payload, this.seasonId)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => {
						this.healthCareService.imageUrlAddMode.next("");
						this.isProcessing = false;
					})
				)
				.subscribe({
					next: () => {
						this.utilityService.showSnackBarCloseLabel("Season updated successfully");
						this.handleClickBack();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		} else {
			this.healthCareWrapperService
				.saveSeason(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => {
						this.healthCareService.imageUrlAddMode.next("");
						this.isProcessing = false;
					})
				)
				.subscribe({
					next: () => {
						this.utilityService.showSnackBarCloseLabel("Season added successfully");
						this.handleClickBack();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		}
	}

	handleImageId(item: any) {
		this.imageId = item?.picture;
		this.deletePictureValue = item?.delete_picture;
	}

	fileRemoveHandler(item: any) {
		this.imageId = item?.picture;
		this.deletePictureValue = item?.delete_picture;
	}

	emitSeasonTypeId(seasonTypeId: any) {
		this.seasonTypeId = seasonTypeId;
	}
}
