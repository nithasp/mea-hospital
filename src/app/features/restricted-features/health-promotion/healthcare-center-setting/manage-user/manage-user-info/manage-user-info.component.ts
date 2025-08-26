import { finalize, of } from "rxjs";
import { Component, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { HealthCareWrapperService } from "../../../core/services/wrapper/health-care-wrapper.service";
import { MODAL_WIDTH } from "@shared/constants/utility";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IStatus } from "../../../core/interfaces/http/IStatus";
import { IRewardCounty } from "../../../core/interfaces/http/IRewardCounty";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ManageUserForm, ManageUserFormModel } from "../../../core/models/forms/manage-user.form";
import { IManageUserInfo, IManageUserInfoUser } from "../../../core/interfaces/http/ISetting";
import { EmployeeReportSearchModalComponent } from "../../../modals/employee-report-search-modal/employee-report-search-modal.component";

@Component({
	selector: "app-manage-user-info",
	templateUrl: "./manage-user-info.component.html",
	styleUrls: ["./manage-user-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})

export class ManageUserInfoComponent extends BaseComponent implements OnInit {
	formGroupManageUser: FormGroup<ManageUserForm>;
	manageUserInfo: IManageUserInfoUser[];
	isLoading: boolean = false;
	isEditMode: boolean = false;

	columns: any;

	memberLevel: string;
	manageUserId: string | null = null;

	statusOptions: AutoCompleteOption<IStatus>[] = [];
	rewardCountyOptions: AutoCompleteOption<IRewardCounty>[] = [];

	constructor(
		private translocoService: TranslocoService,
		private router: Router,
		private route: ActivatedRoute,
		private matDialog: MatDialog,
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
            const newResponse = {
              ...response,
              status_id: response?.status_id === 0 ? 1 : response?.status_id
            }
						this.formGroupManageUser.patchValue(ManageUserFormModel.mapFromViewModel(newResponse as IManageUserInfo));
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
		this.isEditMode = this.route.snapshot.data["isEditMode"];
	}

	handleClickBack() {
		this.router.navigate(["/health-promotion/healthcare-center-setting/manage-user"]);
	}

	openEmployeeSearchModal() {
		const dialogRef = this.matDialog.open(EmployeeReportSearchModalComponent, {
			width: MODAL_WIDTH,
			autoFocus: false,
			data: {
				manageUserInfo: this.manageUserInfo
			}
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response) {
						if (response.newEmployee) {
							const newEmployee = response.newEmployee.map((i: IManageUserInfoUser) => {
								return {
									employee_code: i.employee_code,
									employee_id: i.id,
									employee_name: i.employee_name,
									id: i.id
								};
							});
							this.manageUserInfo.push(...newEmployee);
							this.manageUserInfo = [...this.manageUserInfo];
						}
					}
				}
			});
	}

	openConfirmDeleteDialog(row: IManageUserInfoUser) {
		this.manageUserInfo = this.manageUserInfo.filter((i: IManageUserInfoUser) => i.employee_id !== row.employee_id);
		this.formGroupManageUser.controls.users.setValue(this.manageUserInfo);
	}

	handleCountyId(event: AutoCompleteOption<IRewardCounty>) {
		this.manageUserId = event?.id;
		this.getManageUsersDetail();
	}

	handleClickSave() {
		this.formGroupManageUser.markAllAsTouched();

		if (this.formGroupManageUser.invalid) {
      const message = this.translocoService.translate("fill_details_completely", {}, "healthPromotion");
      this.utilityService.displayErrorSnackbarWithMessage(message);
			return;
		}

		let payload: any = {
			county_id: this.formGroupManageUser.value?.county_id,
			status_id: this.formGroupManageUser.value?.status_id,
			users: this.formGroupManageUser.value.users!.map(i => {
				return { id: i.employee_id };
			})
		};

		this.healthCareWrapperService
			.updateManageUsers(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: () => {
          const message = this.translocoService.translate("user_updated_successfully", {}, "healthPromotion");
          this.utilityService.showSnackBarCloseLabel(message);
					this.handleClickBack();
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
