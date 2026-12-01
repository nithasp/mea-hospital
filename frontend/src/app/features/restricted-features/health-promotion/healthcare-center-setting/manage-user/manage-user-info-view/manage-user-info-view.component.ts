import { of } from "rxjs";
import { Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { HealthCareWrapperService } from "../../../core/services/wrapper/health-care-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IStatus } from "../../../core/interfaces/http/IStatus";
import { IRewardCounty } from "../../../core/interfaces/http/IRewardCounty";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ManageUserForm, ManageUserFormModel } from "../../../core/models/forms/manage-user.form";
import { IManageUserInfo, IManageUserInfoUser } from "../../../core/interfaces/http/ISetting";

@Component({
	selector: "app-manage-user-info-view",
	templateUrl: "./manage-user-info-view.component.html",
	styleUrls: ["./manage-user-info-view.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class ManageUserInfoViewComponent extends BaseComponent implements OnInit {
	formGroupManageUser: FormGroup<ManageUserForm>;
	manageUserInfo: IManageUserInfoUser[];
	isLoading: boolean = false;

	columns: any;

	memberLevel: string;
	manageUserId: string | null = null;

	statusOptions: AutoCompleteOption<IStatus>[] = [];
	rewardCountyOptions: AutoCompleteOption<IRewardCounty>[] = [];

	constructor(
		private translocoService: TranslocoService,
		private router: Router,
		private route: ActivatedRoute,
		private utilityService: UtilityService,
		private healthCareWrapperService: HealthCareWrapperService,
		private fb: FormBuilder
	) {
		super();
	}
	ngOnInit() {
		this.formGroupManageUser = this.fb.group<ManageUserForm>(new ManageUserForm());
		this.handleParams();
		this.setTableConfig();
		this.getManageUsersDetail();
		this.getStatusList();
		this.getRewardCountyList();
	}

	getStatusList() {
		this.healthCareWrapperService
			.getStatusList()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.statusOptions = response;
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
				}
			});
	}

	getRewardCountyList() {
		this.healthCareWrapperService
			.getRewardCountyList()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.rewardCountyOptions = response;
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
				}
			});
	}

	getManageUsersDetail() {
		if (this.manageUserId) {
			this.healthCareWrapperService
				.getManageUsersDetail(this.manageUserId)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						this.formGroupManageUser.patchValue(ManageUserFormModel.mapFromViewModel(response as IManageUserInfo));
						this.manageUserInfo = response?.users;
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		}
	}

	handleParams() {
		this.manageUserId = this.route.snapshot.paramMap.get("manageUserId") || null;
	}

	handleClickBack() {
		this.router.navigate(["/health-promotion/healthcare-center-setting/manage-user"]);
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
				columnLabel: this.translocoService.selectTranslate("Employee Code", {}, "healthPromotion"),
				valueFieldPath: ["employee_code"],
				fieldId: "employee_code"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Name", {}, "healthPromotion"),
				valueFieldPath: ["employee_name"],
				fieldId: "employee_name"
			},
			{
				columnLabel: of(" "),
				valueFieldPath: null,
				fieldId: "action"
			}
		];
	}
}
