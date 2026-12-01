import { Observable } from "rxjs";
import { finalize } from "rxjs/operators";

import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DepartmentSpecialityFormComponent } from "@shared/components/feature/department-speciality-block/department-speciality-form/department-speciality-form.component";
import { DepartmentSpecialityFormModalComponent } from "@shared/components/feature/department-speciality-block/department-speciality-form-modal/department-speciality-form-modal.component";
import { MODAL_WIDTH } from "@shared/constants/utility";
import { ConcurrencyScopeEnum } from "@shared/enums/concurrency-scope.enum";
import { DepartmentSpecialityEntityEnum } from "@shared/enums/department-speciality-entity-enum";
import { SpecialityFormModel } from "@shared/models/forms/department.form";
import { SpecialtyStatusPayload } from "@shared/models/payload/department.payload";
import { ClinicViewModel } from "@shared/models/view/clinic.view";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { SpecialityViewModel } from "@shared/models/view/department.view";
import { HospitalViewModel } from "@shared/models/view/hospital.view";
import { ConcurrencyService } from "@shared/services/global-services/base/concurrency.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { DepartmentSpecialityWrapperService } from "@shared/services/local-services/wrapper/department-speciality-wrapper.service";

@Component({
	selector: "app-department-speciality-block",
	templateUrl: "./department-speciality-block.component.html",
	styleUrls: ["./department-speciality-block.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class DepartmentSpecialityBlockComponent extends BaseComponent implements OnInit {
	@Input() isEditMode = false;
	@Input() id: string | null = null;
	@Input() departmentSpecialityEntity: DepartmentSpecialityEntityEnum;
	@Input() isLoading = false;
	@Input() savedSpecialities: SpecialityViewModel[] = [];
	@Input() saveSpecialityFn: (
		specialityFormData: SpecialityFormModel
	) => Observable<HospitalViewModel | ClinicViewModel | CompanyViewModel>;

	@Output() dataUpdated = new EventEmitter<HospitalViewModel | ClinicViewModel | CompanyViewModel>();
	@Output() deleteSpeciality = new EventEmitter<string>();

	@ViewChild(DepartmentSpecialityFormComponent)
	departmentSpecialityFormComponent: DepartmentSpecialityFormComponent;

	constructor(
		private matDialog: MatDialog,
		private departmentSpecialityWrapperService: DepartmentSpecialityWrapperService,
		private concurrencyService: ConcurrencyService,
		private changeDetectorRef: ChangeDetectorRef,
		private utilityService: UtilityService,
		private translocoService: TranslocoService
	) {
		super();
	}

	ngOnInit() {
		if (!this.isEditMode) {
			this.isLoading = false;
		} else {
			this.loadData();
		}
		this.handleConcurrency();
	}

	handleConcurrency() {
		this.concurrencyService.handler(
			[
				{
					scope: ConcurrencyScopeEnum.UPDATE_HOSPITAL_SPECIALITY,
					refreshDataHandler: this.loadData.bind(this)
				},
				{
					scope: ConcurrencyScopeEnum.UPDATE_CLINIC_SPECIALITY,
					refreshDataHandler: this.loadData.bind(this)
				},
				{
					scope: ConcurrencyScopeEnum.UPDATE_HOSPITAL_SPECIALTY_STATUS,
					refreshDataHandler: this.loadData.bind(this)
				},
				{
					scope: ConcurrencyScopeEnum.UPDATE_CLINIC_SPECIALTY_STATUS,
					refreshDataHandler: this.loadData.bind(this)
				}
			],
			this.unsubscribe$
		);
	}

	loadData() {
		/*this.isLoading = true;
		this.departmentSpecialityWrapperService
			.getSpecialities(this.departmentSpecialityEntity, this.id as string)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.savedSpecialities = response;
					this.emitLatestUpdatedAtInfo();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});*/
	}

	editClickHandler(data: { index: number | null; speciality: SpecialityViewModel | SpecialityFormModel | null }) {
		this.openSpecialityModal(true, data.index, data.speciality as SpecialityViewModel);
	}

	deleteClickHandler(data: { index: number | null; speciality: SpecialityViewModel | SpecialityFormModel | null }) {
		this.deleteSpeciality.emit((data.speciality as SpecialityViewModel).idUlid);
	}

	openSpecialityModal(isEditMode: boolean, index: number | null = null, speciality: SpecialityViewModel | null = null) {
		this.matDialog
			.open(DepartmentSpecialityFormModalComponent, {
				width: MODAL_WIDTH,
				autoFocus: false,
				data: {
					isEditMode,
					id: this.id,
					departmentSpecialityEntity: this.departmentSpecialityEntity,
					selectedSpeciality: speciality,
					savedSpecialities: this.savedSpecialities,
					saveSpecialityFn: this.saveSpecialityFn
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (data: CompanyViewModel | HospitalViewModel | ClinicViewModel) => {
					if (data) {
						this.dataUpdated.emit(data);
					}
				}
			});
	}

	updateSpecialtyStatus(updateRecord: { specialty: SpecialityViewModel; index: number; isActive: boolean }) {
		updateRecord.specialty.isUpdatingStatus = true;
		const payload = SpecialtyStatusPayload.mapFromFormModel(updateRecord.specialty, updateRecord.isActive);
		this.departmentSpecialityWrapperService
			.updateSpecialtyStatus(
				this.departmentSpecialityEntity,
				updateRecord.specialty.msoIdUlid,
				updateRecord.specialty.idUlid,
				payload
			)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					updateRecord.specialty.isUpdatingStatus = false;
					this.changeDetectorRef.detectChanges();
				})
			)
			.subscribe({
				next: response => {
					updateRecord.specialty.isActive = response.isActive;
					updateRecord.specialty.recordVersion = response.recordVersion;
					this.utilityService.showSnackBarCloseLabel(
						this.translocoService.translate("Status updated successfully", {}, "shared")
					);
				},
				error: err => {
					updateRecord.specialty.isUpdatingStatus = false;
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}
}
