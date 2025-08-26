import { EMPTY, finalize, tap } from "rxjs";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { AnnouncementForm, AnnouncementFormModel } from "@shared/models/forms/announcement.form";
import { IDeletableEntity } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IAnnouncementDepartment, IAnnouncementRole } from "@shared/models/interfaces/http/IAnnouncement";
import { IClinic } from "@shared/models/interfaces/http/IClinic";
import { IDepartment } from "@shared/models/interfaces/http/IDepartment";
import { IRole } from "@shared/models/interfaces/http/IRole";
import { AnnouncementPayload } from "@shared/models/payload/announcement.payload";
import { AnnouncementViewModel } from "@shared/models/view/announcement.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { GeneralAdminWrapperService } from "@shared/services/local-services/wrapper/general-admin-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { RoleWrapperService } from "@shared/services/local-services/wrapper/role-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-announcement-dialog",
	templateUrl: "./announcement-dialog.component.html"
	// styleUrls: ["./announcement-dialog.component.scss"]
})
export class AnnouncementDialogComponent extends BaseComponent implements OnInit {
	announcementForm: FormGroup<AnnouncementForm>;
	isResetDepartment = false;
	isChipDataToggleIns = false;
	isChipDataToggleDept = false;
	isChipDataToggleStation = false;
	isResetInstitution = false;
	isResetRole = false;
	isEdit = false;
	isEditDept = false;
	isEditRole = false;
	departmentFlag = false;

	httpInstitutionId: string[] = [];
	httpDeptId: string[] = [];
	httpRoleId: string[] = [];

	institutePayload: IDeletableEntity<string, string> = { items: [], deletedItems: [] };
	deptPayload: IDeletableEntity<IAnnouncementDepartment, string> = { items: [], deletedItems: [] };
	rolePayload: IDeletableEntity<string, string> = { items: [], deletedItems: [] };

	allInstitution: Array<AutoCompleteOption<IClinic>> = [];
	allDepartment: Array<AutoCompleteOption<IDepartment>> = [];
	allRole: Array<AutoCompleteOption<IRole>> = [];

	isSaving = false;

	announceDateType: IRadio[] = [
		{
			value: false,
			label$: this.transloco.selectTranslate("Now"),
			checked: false
		},
		{
			value: true,
			label$: this.transloco.selectTranslate("Scheduled For"),
			checked: false
		}
	];

	institution = (pageConfig: ICommonFilters, search: string) => {
		console.log("institution -> pageConfig", pageConfig);
		const instituteId = this.announcementForm.controls.institution.value;
		pageConfig.q.selectedIdOnTop = instituteId ? instituteId : [];
		return this.companyWrapperService.getAllInstitutionForAutoComplete(pageConfig).pipe(
			tap(response => {
				this.allInstitution = response;
				if (!!this.announcementForm.controls.sendToAllInstitutions.value) {
					this.announcementForm.controls.institution.patchValue(this.allInstitution.map(item => item.id));
					this.editDepartmentFlag();
				}
			})
		);
	};

	departments = (pageConfig: ICommonFilters, search: string) => {
		console.log("departments -> pageConfig", pageConfig);
		return this.departmentWrapperService.getDepartmentForAutoComplete(pageConfig).pipe(
			tap(response => {
				this.allDepartment = response;
				if (!!this.announcementForm.controls.sendToAllDepartments.value) {
					this.announcementForm.controls.department.patchValue(this.allDepartment.map(item => item.id));
					this.editRoleFlag();
				}
			})
		);
	};
	roles = (pageConfig: ICommonFilters, search: string) => {
		console.log("roles -> pageConfig", pageConfig);
		return this.roleWrapperService.getRolesAutoCompleteList(pageConfig).pipe(
			tap(response => {
				this.allRole = response;
				if (!!this.announcementForm.controls.sendToAllRoles.value) {
					this.announcementForm.controls.role.patchValue(this.allRole.map(item => item.id));
				}
			})
		);
	};

	constructor(
		private fb: FormBuilder,
		private transloco: TranslocoService,
		private hospitalWrapperService: HospitalWrapperService,
		private departmentWrapperService: DepartmentWrapperService,
		private roleWrapperService: RoleWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private generalAdminWrapper: GeneralAdminWrapperService,
		private matDialogRef: MatDialogRef<AnnouncementDialogComponent>,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			data: AnnouncementViewModel;
			organizationID: string;
		}
	) {
		super();
	}

	ngOnInit() {
		this.initComponent();
	}

	get isInvalidForm() {
		return this.announcementForm?.invalid;
	}

	initComponent() {
		this.announcementForm = this.fb.group<AnnouncementForm>(new AnnouncementForm());
		if (this.data?.data) {
			const formData = AnnouncementFormModel.mapFromView(this.data.data);
			this.announcementForm.patchValue(formData);
			this.editInstitutionFlag();
		}
	}

	announcementTypeChange(value: boolean) {
		if (value) {
			this.announcementForm.controls.startDate.addValidators(Validators.required);
			this.announcementForm.controls.endDate.addValidators(Validators.required);
		} else {
			this.announcementForm.controls.startDate.removeValidators(Validators.required);
			this.announcementForm.controls.endDate.removeValidators(Validators.required);
		}
	}

	setInstitution(data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		if (Array.isArray(data) && data.length) {
			this.announcementForm.controls.institutionName.patchValue(data.map(i => i.value) as string[]);
			data.map(item1 => {
				const instituteDeleteId = this.httpInstitutionId.filter(item => item !== item1.id);
				this.announcementForm.controls.institutionDeletedId.patchValue(instituteDeleteId);
			});
			this.getPayload(this.institutePayload, data, this.httpInstitutionId, "institution");
		} else {
			this.institutePayload.items = [];
			this.institutePayload.deletedItems = this.httpInstitutionId;
			this.deptPayload.items = [];
			this.deptPayload.deletedItems = this.httpDeptId;
		}
		this.isResetDepartment = !this.isResetDepartment;
		this.isResetRole = !this.isResetRole;
		this.isChipDataToggleStation = !this.isChipDataToggleStation;
		this.isEditDept = !this.isEditDept;
	}

	setAllSelected(isAll: boolean, key: string) {
		if (key === "institution") {
			this.announcementForm.controls.sendToAllInstitutions.setValue(isAll);
		}
		if (key === "department") {
			this.announcementForm.controls.sendToAllDepartments.setValue(isAll);
		}
		if (key === "role") {
			this.announcementForm.controls.sendToAllRoles.setValue(isAll);
		}
	}

	setDepartmentName(data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		if (Array.isArray(data) && data.length) {
			this.announcementForm.controls.departmentName.patchValue(data.map(i => i.value) as string[]);
			this.getPayload(this.deptPayload, data, this.httpDeptId, "department");
			this.announcementForm.controls.departmentPayloadObj.setValue(this.deptPayload.items);

			data.map(item1 => {
				const departmentDeletedId = this.httpDeptId.filter(item => item !== item1.id);
				this.announcementForm.controls.departmentDeletedId.patchValue(departmentDeletedId);
			});
		} else {
			this.deptPayload.items = [];
			this.deptPayload.deletedItems = this.httpDeptId;
		}
		this.rolePayload.items = [];
		this.rolePayload.deletedItems = this.httpRoleId;
		this.isChipDataToggleStation = !this.isChipDataToggleStation;
		this.isResetRole = !this.isResetRole;
		this.isEditRole = !this.isEditRole;
	}

	onRoleChange(data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		if (Array.isArray(data) && data.length) {
			this.announcementForm.controls.roleName.patchValue(data.map(i => i.value) as string[]);
			this.getPayload(this.rolePayload, data, this.httpRoleId, "role");
			this.announcementForm.controls.rolePayloadObj.setValue(this.rolePayload.items);
			data.map(item1 => {
				const noteNurseStationDeletedId = this.httpRoleId.filter(item => item !== item1.id);
				this.announcementForm.controls.roleDeletedId.patchValue(noteNurseStationDeletedId);
			});
		} else {
			this.rolePayload.items = [];
			this.rolePayload.deletedItems = this.httpRoleId;
		}
	}

	getPayload(
		arr: IDeletableEntity<string | IAnnouncementDepartment | IAnnouncementRole, string>,
		data: Array<AutoCompleteOption<any>>,
		existingValues: string[] = [],
		type: string
	) {
		arr.items = [];
		arr.deletedItems = [];
		data.forEach(item => {
			if (!existingValues || !existingValues.length || !existingValues.includes(item.id as string)) {
				if (type === "institution") {
					arr.items.push(item.id as string);
				} else if (type === "department") {
					arr.items.push({
						institutionIdUlid: (item.data as IDepartment).parentMsoIdUlid as string,
						departmentIdUlid: (item.data as IDepartment).idUlid as string
					});
				} else if (type === "role") {
					arr.items.push(item.id as string);
				}
			}
		});
		arr.deletedItems = existingValues.filter(j => !data.map(i => i.id).includes(j));
	}

	onAnnounce() {
		const formData = this.announcementForm.value as AnnouncementFormModel;
		const payload = AnnouncementPayload.mapFromFormData(formData);
		payload.organizationIdUlid = this.data.organizationID;
		this.isSaving = true;
		this.generalAdminWrapper
			.addAnnouncement(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSaving = false))
			)
			.subscribe({
				next: response => {
					if (!response) return;
					const message = !!this.data.data
						? this.translocoService.translate("Announcement have been updated successfully", {}, "registration")
						: this.translocoService.translate("Announcement have been added successfully", {}, "registration");
					this.utilityService.showSnackBarCloseLabel(message);
					this.matDialogRef.close(response);
				},
				error: err => {
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	onClose() {
		this.matDialogRef.close(false);
	}

	onPopUpAsAnnouncemntChange(checked: boolean) {
		this.announcementForm.controls.isAnnouncementAsPop.setValue(!!checked);
	}

	editInstitutionFlag() {
		this.isEdit = !this.isEdit;
		this.editDepartmentFlag();
	}

	editDepartmentFlag() {
		this.isEditDept = !this.isEditDept;
		this.editRoleFlag();
	}
	editRoleFlag() {
		this.isEditRole = !this.isEditRole;
	}
}
