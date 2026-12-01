import { EMPTY, switchMap, tap } from "rxjs";
import { finalize } from "rxjs/operators";

import { Component, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MODAL_WIDTH } from "@shared/constants/utility";
import {
	AssignTeamsFormModel,
	UserLoginDetailsFormModel,
	UserStaffDetailsForm
} from "@shared/models/forms/app-user.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { UserAccountPayload } from "@shared/models/payload/app-user.payload";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { StaffAssignViewModel, StaffBasicInfoViewModel, StaffListViewModel } from "@shared/models/view/staff.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AppUserWrapperService } from "@shared/services/local-services/wrapper/app-user-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IStepperStep } from "@ui/stepper/stepper.interfaces";

import { UserLoginFormComponent } from "./user-login-form/user-login-form.component";
import { UserLoginModalComponent } from "./user-login-modal/user-login-modal.component";
import { UserTeamsFormComponent } from "./user-teams-form/user-teams-form.component";
import { UserTeamsModalComponent } from "./user-teams-modal/user-teams-modal.component";

@Component({
	selector: "app-user-details",
	templateUrl: "./user-details.component.html",
	styleUrls: ["./user-details.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "userManagementSetup" }]
})
export class UserDetailsComponent extends BaseComponent implements OnInit {
	@ViewChild(UserLoginFormComponent) appUserLoginFormComponent: UserLoginFormComponent;
	@ViewChild(UserTeamsFormComponent) userTeamsFormComponent: UserTeamsFormComponent;

	isLoading = false;
	isSubmitting = false;
	userIdUlid: string | null;
	staffIdUlid: string | null;
	stepperSteps: IStepperStep[] = [
		{
			step: 1,
			stepLabel$: this.translocoService.selectTranslate("User Account Details", {}, "userManagementSetup"),
			isActive: true
		},
		{ step: 2, stepLabel$: this.translocoService.selectTranslate("View Access For User", {}, "userManagementSetup") }
	];

	/* Staff / Account Details */
	companyDetails?: CompanyViewModel;
	staffDetails: StaffBasicInfoViewModel = {} as StaffBasicInfoViewModel;
	staffAssignDetails: StaffAssignViewModel[] = [];
	staffFormGroup: FormGroup<UserStaffDetailsForm>;

	/* User / Login Details */
	userDetails?: AppUserViewModel;
	validatingStaff = false;
	locallyAssignedTeams: AssignTeamsFormModel[] = [];
  userAlreadyExistsError: boolean=false;

	constructor(
		private activatedRoute: ActivatedRoute,
		private router: Router,
		private fb: FormBuilder,
		private companyWrapperService: CompanyWrapperService,
		private staffWrapperService: StaffWrapperService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private matDialog: MatDialog,
		private appUserWrapperService: AppUserWrapperService
	) {
		super();
	}

	ngOnInit(): void {
		this.handleParams();
		this.initializeForm();
		this.loadData();
	}

	handleParams() {
		this.userIdUlid = this.activatedRoute.snapshot.paramMap.get("userId") || null;
		this.staffIdUlid = this.activatedRoute.snapshot.queryParams["staffId"] || null;
	}

	initializeForm() {
		this.staffFormGroup = this.fb.group(<UserStaffDetailsForm>new UserStaffDetailsForm());
	}

	loadData() {
		this.isLoading = true;
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(
				switchMap(response => {
					this.companyDetails = response;
					if (!this.userIdUlid && !this.staffIdUlid) {
						this.isLoading = false;
						return EMPTY;
					}

					if (this.staffIdUlid) {
						this.isLoading = false;
						this.staffFormGroup.controls.staffIdUlid.patchValue(this.staffIdUlid);
						this.setStaffDetails(this.staffIdUlid);
						return EMPTY;
					}
					return this.appUserWrapperService.getUser(this.userIdUlid as string);
				}),
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: response => {
					this.userDetails = response;
					if (this.userIdUlid) {
						this.setStaffDetails(this.userDetails.staffIdUlid);
						this.locallyAssignedTeams = response.teamsIds.map(value => AssignTeamsFormModel.mapFromViewModel(value));
					}
					this.isLoading = false;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	back() {
		this.navigateToListingWithPageState(this.router, this.userIdUlid ? ["../.."] : [".."], {
			relativeTo: this.activatedRoute
		});
	}

	getStaffName = (pageConfig: ICommonFilters, search: string) => {
		if (search.length) {
			pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		} else {
			pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: "" };
		}

		if(pageConfig.q.selectedIdOnTop && !Array.isArray(pageConfig.q.selectedIdOnTop)) {
			pageConfig.q.selectedIdOnTop = [pageConfig.q.selectedIdOnTop];
		}
		if(!pageConfig.q.selectedIdOnTop) pageConfig.q.selectedIdOnTop = [];
		return this.staffWrapperService.getAllStaffAutoComplete(this.companyDetails?.idUlid as string, pageConfig);
	};

	staffSelectionChange(selectedStaff: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
    this.appUserLoginFormComponent?.loginDetailsFormGroup.reset();
		if (Array.isArray(selectedStaff)) {
			return;
		}
		this.setStaffDetails(selectedStaff.id as string);
		this.validateStaffUser((selectedStaff.data as StaffListViewModel).personDetailIdUlid);
	}

	setStaffDetails(staffId: string | null) {
		this.staffIdUlid = staffId || this.staffFormGroup.controls.staffIdUlid.value;
		this.appUserLoginFormComponent?.loginDetailsFormGroup.controls.username.reset();
		this.appUserLoginFormComponent?.loginDetailsFormGroup.controls.usernameType.reset();
		this.staffWrapperService
			.getStaff(this.companyDetails?.idUlid as string, this.staffIdUlid as string)
			.pipe(
				this.pickFirstOrUntil(),
				switchMap(response => {
					this.staffDetails = response;
					return this.staffWrapperService.getStaffAssignDetailsInfo(
						this.companyDetails?.idUlid as string,
						this.staffIdUlid as string
					);
				})
			)
			.subscribe({
				next: response => {
					this.staffAssignDetails = response.length ? response : ([] as StaffAssignViewModel[]);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	addUser() {
		this.appUserLoginFormComponent.loginDetailsFormGroup.markAllAsTouched();
		this.staffFormGroup.controls.staffIdUlid.markAllAsTouched();
		if (this.appUserLoginFormComponent.loginDetailsFormGroup.invalid || !this.staffIdUlid) {
			this.utilityService.scrollToError();
			return;
		}
		this.saveData();
	}

	gotoMapAccess() {
		this.router.navigate(["..", "map-user-access"], { relativeTo: this.activatedRoute });
	}

	openEmploymentDetailsModal() {
		const dialogRef = this.matDialog.open(UserTeamsModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH,
			data: {
				userDetails: this.userDetails,
				locallyAssignedTeams: JSON.parse(JSON.stringify(this.locallyAssignedTeams))
			}
		});
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (data: AppUserViewModel) => {
					if (data) {
						this.userDetails = data;
						this.locallyAssignedTeams = data.teamsIds.map(value => AssignTeamsFormModel.mapFromViewModel(value));
					}
				}
			});
	}

	openLoginDetailsModal() {
		const dialogRef = this.matDialog.open(UserLoginModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH,
			data: {
				userDetails: this.userDetails
			}
		});
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (data: AppUserViewModel) => {
					if (data) {
						this.userDetails = data;
					}
				}
			});
	}

	private saveData() {
		this.isSubmitting = true;
		const payload = new UserAccountPayload();
		payload.personDetailIdUlid = this.staffDetails.personDetailIdUlid;
		payload.mapUserLoginDetails(
			this.appUserLoginFormComponent?.loginDetailsFormGroup.value as UserLoginDetailsFormModel
		);
		payload.mapTeams(this.userTeamsFormComponent.locallyAssignedTeams.map(value => value.teamId as string));
		this.appUserWrapperService
			.addUser(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: response => {
					const message = this.translocoService.translate("App User added successfully", {}, "userManagementSetup");
					this.utilityService.showSnackBarCloseLabel(message);
					this.router.navigate([`../${response.idUlid}/user-map-access`], { relativeTo: this.activatedRoute });
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	private validateStaffUser(personDetailIdUlid: string) {
		this.staffFormGroup.controls.staffIdUlid.updateValueAndValidity();
		const filters: ICommonFilters = { q: { filters: { personDetailIdUlid } } };
		this.appUserWrapperService
			.getAllUsersCount(filters)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.validatingStaff = true),
					finalize: () => (this.validatingStaff = false)
				})
			)
			.subscribe({
        next: count => {
            if (count > 0) {
                this.staffFormGroup.controls.staffIdUlid.setErrors({ custom: true });
                this.userAlreadyExistsError = true;
            } else {
                this.userAlreadyExistsError = false; 
            }
        },
        error: err => {
        }
    });
	}
}
