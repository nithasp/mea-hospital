import { Component, Input, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { checkupProjectSetupForm, MedicalPackageItemForm } from '@shared/models/forms/checkup-project-setup.form';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { CorpMedicalPackageItemWrapperService } from '@shared/services/local-services/wrapper/corp-medical-package-catalog-wrapper.service';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from '@shared/constants/menu-routes';
import { Router } from '@angular/router';


@Component({
	selector: "app-project-medical-package",
	templateUrl: "./project-medical-package.component.html",
	styleUrl: "./project-medical-package.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "checkupProjectSetup" }]
})
export class ProjectMedicalPackageComponent extends BaseComponent implements OnInit {
	constructor(
		private translocoService: TranslocoService,
		private corpMedicalPackageService: CorpMedicalPackageItemWrapperService,
		private fb: FormBuilder,
		private router: Router
	) {
		super();
	}

	@ViewChild("medicalPackageTemplate") medicalPackageTemplate!: TemplateRef<any>;
	@ViewChild("addEmployeeTemplate") addEmployeeTemplate!: TemplateRef<any>;

	@Input() projectSetupForm: FormGroup<checkupProjectSetupForm>;
	@Input() isEditMode: boolean;

	public columns: any[] = [];
	public excludedItems: Array<number> = [];

	public medicalPackageInfoFilter: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
		sort_as: "desc",
		sort_on: "updated_at",
		search_in: "item_id,item_name"
	};

	get rowsData(): FormArray {
		return this.projectSetupForm.get("project_medical_packages") as FormArray;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	ngOnInit(): void {
		if (!this.isEditMode) {
			this.addRow();
		}
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	public addRow() {
		this.rowsData.markAllAsTouched();
		this.rowsData.push(this.fb.group<MedicalPackageItemForm>(new MedicalPackageItemForm()));
	}

	public removeRow(index: number) {
		this.rowsData.removeAt(index);
	}

	public addEmployee(medicalPackageId: number) {
		this.router.navigate([
			`${MAIN_MENU_ROUTES.checkUp}/${SUB_MENU_ROUTES.projectSetup}/add-employee/project/${this.projectSetupForm.value.id}/package/${medicalPackageId}`
		]);
	}

	public medicalPackageSelected(data: AutoCompleteOption<any>, index: number) {
		if (data?.id) {
			this.rowsData.at(index).get("medical_package_name")?.setValue(data?.value);
      this.rowsData.at(index).get("medical_package_itemId")?.setValue(data?.data?.item_id);
		} else {
			this.rowsData.at(index).get("medical_package_name")?.setValue(null);
      this.rowsData.at(index).get("medical_package_itemId")?.setValue(null);

		}

		const isDuplicate = this.rowsData.controls.some((row, i) => {
			return i !== index && row.get("medical_package_id")?.value === data?.id;
		});

		if (isDuplicate) {
			this.rowsData.at(index).get("medical_package_id")?.setErrors({ custom: true });
		} else {
			this.rowsData.at(index).get("medical_package_id")?.setErrors({ custom: false });
			this.rowsData.at(index).get("medical_package_id")?.updateValueAndValidity();
		}
	}

	public medicalPackageInfoApi = (filters: ICommonFiltersV2) => {
		filters.is_active = 1;
		return this.corpMedicalPackageService.getMedicalPackageListAutoComplete(filters);
	};

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("medical_package_name", {}, "checkupProjectSetup"),
				valueFieldPath: null,
				fieldId: "medical_package",
				width: "90%",
				cellTemplate: this.medicalPackageTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("employee", {}, "checkupProjectSetup"),
				valueFieldPath: null,
				fieldId: "add_employee",
				width: "10%",
				cellTemplate: this.addEmployeeTemplate
			}
		];
	}
}
