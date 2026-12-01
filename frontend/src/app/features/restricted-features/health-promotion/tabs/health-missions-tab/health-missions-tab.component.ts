import { of } from "rxjs";

import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MODAL_WIDTH } from "@shared/constants/utility";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { SelectHealthMissionModalForm } from "../../core/models/forms/select-health-mission-modal.form";
import { HealthCareWrapperService } from "../../core/services/wrapper/health-care-wrapper.service";
import { HealthMissionListViewModel } from "../../core/views/healthMissionList.view";
import { SelectHealthMissionModalComponent } from "../../modals/select-health-mission-modal/select-health-mission-modal.component";

@Component({
	selector: "app-health-missions-tab",
	templateUrl: "./health-missions-tab.component.html",
	styleUrls: ["./health-missions-tab.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class HealthMissionsTabComponent extends BaseComponent implements OnInit {
	@Input() formGroup: FormGroup<SelectHealthMissionModalForm> | FormGroup<SelectHealthMissionModalForm>;
	@Input() missionList: any;
	@Input() isViewMode: boolean = false;
	@Input() isEditMode: boolean = false;
	@Input() seasonId: any;
	@Input() seasonTypeId: number | null = null;
	@Input() seasonTypeIdGetDetail: number | null = null;
	@Output() setIndexDeleteMission = new EventEmitter<number>();
	@Output() setMissionList: EventEmitter<{
		index: number;
		data: any;
	}> = new EventEmitter<{ index: number; data: any }>();
	@ViewChild("action") action: TemplateRef<any>;
	isLoading = false;
	columns: any = [];
	missionOptions: AutoCompleteOption<HealthMissionListViewModel>[];

	constructor(
		private translocoService: TranslocoService,
		private matDialog: MatDialog,
		private healthCareWrapperService: HealthCareWrapperService,
		private utilityService: UtilityService
	) {
		super();
	}
	ngOnInit() {
		this.setTableConfig();
		this.fetchSearchMission();
	}

	fetchSearchMission() {
		this.healthCareWrapperService
			.searchMission()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.missionOptions = response.items.map(data =>
						AutoCompleteOption.mapData<HealthMissionListViewModel>(data, ["id"], ["title"])
					);
				}
			});
	}

	handleDeleteMission(index: number, item: any) {
		if (this.isEditMode) {
			this.healthCareWrapperService
				.deleteJoinSeasonItem(item?.id)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						this.setIndexDeleteMission.emit(index);
						this.utilityService.showSnackBarCloseLabel("Mission deleted successfully");
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		} else {
			this.setIndexDeleteMission.emit(index);
		}
	}

	openSelectHealthMission(index: number = -1, row: any = {}) {
		const dialogRef = this.matDialog.open(SelectHealthMissionModalComponent, {
			width: MODAL_WIDTH,
			autoFocus: false,
			data: {
				missionOptions: this.missionOptions,
				isEditMode: index !== -1,
				missionDetail: row,
				seasonTypeId: this.seasonTypeId,
				seasonTypeIdGetDetail: this.seasonTypeIdGetDetail
			}
		});
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const { data, isEditMode } = response;
					console.log("data==>", data);

					const payload = {
						id: data?.id,
						season_id: parseInt(this.seasonId),
						mission_id: data?.mission_id,
						member_level: data?.member_level,
						special_officer: data?.special_officer,
						average_mission: data?.average_mission
					};
					if (data) {
						this.setMissionList.emit({ data: data, index });
					}
				}
			});
	}

	renderMemberLevel(member_level: number[]) {
		// console.log("this.missionOptions==>", this.missionOptions);
	}

	private setTableConfig() {
		const columnTable = [
			{
				columnLabel: this.translocoService.selectTranslate("Number", {}, "healthPromotion"),
				valueFieldPath: ["index"],
				fieldId: "index"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Mission Name", {}, "healthPromotion"),
				valueFieldPath: ["title"],
				fieldId: "title"
				// cellTemplate: this.nameTemplate,
			},
			{
				columnLabel: this.translocoService.selectTranslate("Mission", {}, "healthPromotion"),
				valueFieldPath: ["detail"],
				fieldId: "detail"
				// cellTemplate: this.nameTemplate,
			},
			{
				columnLabel: this.translocoService.selectTranslate("Reward To Be Received", {}, "healthPromotion"),
				valueFieldPath: ["amount_coin"],
				fieldId: "amount_coin"
				// cellTemplate: this.nameTemplate,
			},
			{
				columnLabel: this.translocoService.selectTranslate("Levels That Can Participate", {}, "healthPromotion"),
				valueFieldPath: ["member_level_name"],
				fieldId: "member_level_name"
				// cellTemplate: this.nameTemplate,
			},
			{
				columnLabel: of("Plus"),
				valueFieldPath: null,
				fieldId: "action",
				width: "50px",
				cellTemplate: this.action
			}
		];

		if (this.isViewMode) {
			columnTable.splice(columnTable.length - 1, 1);
		}
		this.columns = columnTable;
	}
}
