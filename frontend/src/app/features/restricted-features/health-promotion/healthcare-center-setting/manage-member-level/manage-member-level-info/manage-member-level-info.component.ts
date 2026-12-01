import { of } from "rxjs";
import { Component, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { HealthCareWrapperService } from "../../../core/services/wrapper/health-care-wrapper.service";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { DIALOG_WIDTH, MODAL_WIDTH } from "@shared/constants/utility";
import { AddMemberLevelModalComponent } from "../../../modals/add-member-level-modal/add-member-level-modal.component";

@Component({
	selector: "app-manage-member-level-info",
	templateUrl: "./manage-member-level-info.component.html",
	styleUrls: ["./manage-member-level-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class ManageMemberLevelInfoComponent extends BaseComponent implements OnInit {
	memberInfo: any;
	isLoading = false;

	columns: any;

	memberLevel: string;
	memberLevelId: string | null = null;

	constructor(
		private translocoService: TranslocoService,
		private router: Router,
		private route: ActivatedRoute,
		private matDialog: MatDialog,
		private utilityService: UtilityService,
		private healthCareWrapperService: HealthCareWrapperService
	) {
		super();
	}
	ngOnInit() {
		this.handleParams();
		this.setTableConfig();
		this.getSettingMemberLevelDetail();
	}

	getSettingMemberLevelDetail() {
		if (this.memberLevelId) {
			this.healthCareWrapperService
				.getSettingMemberLevelDetail(this.memberLevelId)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						this.memberLevel = response?.name;
						const newMemberInfo = response.conditions.map((i: any) => {
							return {
								...i,
								mission: i.condition?.name,
								mission_info: `${i.condition?.name} ${i.amount} ${i.condition.unit_th}`,
								unit_en: i.condition?.unit_en,
								unit_th: i.condition?.unit_th
							};
						});
						this.memberInfo = newMemberInfo;
					}
				});
		}
	}

	handleParams() {
		this.memberLevelId = this.route.snapshot.paramMap.get("memberLevelId") || null;
	}

	handleClickBack() {
		this.router.navigate(["/health-promotion/healthcare-center-setting/manage-member-level"]);
	}

	openSelectHealthMission() {
		const dialogRef = this.matDialog.open(AddMemberLevelModalComponent, {
			width: MODAL_WIDTH,
			autoFocus: false,
			data: {
				memberLevelId: this.memberLevelId
			}
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(() => this.getSettingMemberLevelDetail());
	}

	openConfirmDeleteDialog(row: any) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate("Comfirm Deletion Of Mission", {}, "healthPromotion"),
					title: this.translocoService.selectTranslate("Confirm Deletion of Mission", {}, "healthPromotion"),
					deleteActionCallback: () => this.healthCareWrapperService.deleteMemberLevelMission(row.id),
					successMsg: this.translocoService.translate("Mission deleted successfully", {}, "healthPromotion")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.getSettingMemberLevelDetail();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
				}
			});
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("Number", {}, "healthPromotion"),
				valueFieldPath: null,
				fieldId: "index",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Mission", {}, "healthPromotion"),
				valueFieldPath: ["mission"],
				fieldId: "mission"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Detail", {}, "healthPromotion"),
				valueFieldPath: ["mission_info"],
				fieldId: "mission_info"
			},
			{
				columnLabel: this.translocoService.selectTranslate("average", {}, "healthPromotion"),
				valueFieldPath: ["average_type_text"],
				fieldId: "average_type_text"
			},
			{
				columnLabel: of(" "),
				valueFieldPath: null,
				fieldId: "action"
			}
		];
	}
}
