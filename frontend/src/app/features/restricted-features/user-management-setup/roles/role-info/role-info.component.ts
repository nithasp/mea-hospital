import { finalize } from "rxjs/operators";

import { Component, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { RoleFormModel } from "@shared/models/forms/role.form";
import { RolePayload } from "@shared/models/payload/role.payload";
import { RoleViewModel } from "@shared/models/view/role.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { RoleWrapperService } from "@shared/services/local-services/wrapper/role-wrapper.service";

import { RoleAccessMapperComponent } from "./role-access-mapper/role-access-mapper.component";
import { RoleDetailsComponent } from "./role-details/role-details.component";

@Component({
	selector: "app-role-info",
	templateUrl: "./role-info.component.html",
	styleUrls: ["./role-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "userManagementSetup" }]
})
export class RoleInfoComponent extends BaseComponent implements OnInit {
	@ViewChild(RoleDetailsComponent) roleDetailsComponent: RoleDetailsComponent;
	@ViewChild(RoleAccessMapperComponent) roleTableComponent: RoleAccessMapperComponent;

	isSubmitting: boolean = false;
	roleId: string | null;
	isEditMode: boolean = false;
	isLoading = true;
	roleDetails: RoleViewModel;

	constructor(
		private router: Router,
		private route: ActivatedRoute,
		private roleWrapperService: RoleWrapperService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private formService: FormService
	) {
		super();
	}

	ngOnInit(): void {
		this.handleParams();
		if (this.roleId) {
			this.loadData();
		} else {
			this.isLoading = false;
		}
	}

	handleParams() {
		this.roleId = this.route.snapshot.paramMap.get("roleId") || null;
		if (this.roleId) {
			this.isEditMode = !!this.route.snapshot.data["isEditMode"];
		}
	}

	loadData() {
		this.isLoading = true;
		this.roleWrapperService
			.getRole(this.roleId as string)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: roleInfo => {
					this.roleDetails = roleInfo;
					this.isLoading = false;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	back() {
		this.navigateToListingWithPageState(this.router, this.isEditMode ? ["../.."] : [".."], {
			relativeTo: this.route
		});
	}

	saveRole() {
		this.roleDetailsComponent?.roleFormGroup.markAllAsTouched();
		if (!this.roleDetailsComponent || !this.roleTableComponent || this.roleDetailsComponent?.roleFormGroup.invalid) {
			return;
		}
		this.isSubmitting = true;
		const formData = this.roleDetailsComponent.roleFormGroup.value as RoleFormModel;
		const rolePayload = RolePayload.mapFromFormModel(formData);
		rolePayload.mapTeams(this.formService.getInitialFormValue() as RoleFormModel, formData);
		rolePayload.mapOperationalAreaAccess(this.roleTableComponent.oaList);

		this.roleWrapperService
			.addRole(rolePayload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isSubmitting = false;
				})
			)
			.subscribe({
				next: () => {
					const message = this.isEditMode
						? this.translocoService.translate("Role updated successfully", {}, "userManagementSetup")
						: this.translocoService.translate("Role added successfully", {}, "userManagementSetup");
					this.utilityService.showSnackBarCloseLabel(message);
					this.back();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
